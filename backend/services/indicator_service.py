"""
Rule-based suspicious-indicator detection.

IMPORTANT:
- These are SIGNALS, not proof. Rules never replace the ML prediction;
  the ML output and the rule-based indicators are returned separately.
- URLs are analyzed as TEXT ONLY. Nothing is ever fetched or opened.
- Rules are deliberately conservative: a single matched word does not
  make a message malicious — the risk level combines model output with
  the number of independent indicator categories matched.
"""

import re

# --- URL analysis (text only, never visited) --------------------------------

_URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>\"'\)\]\}]+"
    r"|[a-z0-9][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)+"
    r"(?:/[^\s<>\"'\)\]\}]*)?",
    re.IGNORECASE,
)

_SHORTENER_DOMAINS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "ow.ly",
    "rb.gy", "shorturl.at", "tiny.cc", "buff.ly", "lnkd.in", "rebrand.ly",
    "urlhaus", "bl.ink",
}

_IP_URL_RE = re.compile(r"^https?://(\d{1,3}\.){3}\d{1,3}", re.IGNORECASE)
_SCHEME_ONLY_URL_RE = re.compile(r"^http://", re.IGNORECASE)


def _host_of(url: str) -> str:
    """Extract the host portion of a URL-like string (no DNS, no requests)."""
    m = re.match(r"^(?:https?://|www\.)([^/:?#\s]+)", url, re.IGNORECASE)
    if m:
        return m.group(1).lower()
    m = re.match(r"^([a-z0-9.-]+)", url, re.IGNORECASE)
    return (m.group(1).lower() if m else url.lower())


def _url_traits(text: str) -> list[str]:
    """Return descriptions of suspicious URL traits found in the text."""
    traits: list[str] = []
    for url in set(_URL_RE.findall(text)):
        url = url.rstrip(".,;:!")
        host = _host_of(url)

        if _IP_URL_RE.match(url):
            traits.append(f"URL uses a raw IP address instead of a domain ({url[:60]})")
        elif _SCHEME_ONLY_URL_RE.match(url):
            traits.append(f"Non-HTTPS URL ({url[:60]})")

        bare = host[4:] if host.startswith("www.") else host
        if bare in _SHORTENER_DOMAINS or any(
            bare.endswith("." + s) for s in _SHORTENER_DOMAINS
        ):
            traits.append(f"URL shortener domain used ({bare})")

        if "xn--" in host:
            traits.append(f"URL host uses punycode/IDN encoding ({host[:60]})")

        if re.match(r"^https?://[^/]*@", url, re.IGNORECASE):
            traits.append(f"URL embeds credentials before the host ({url[:60]})")

        if host.count(".") >= 4 and not _IP_URL_RE.match(url):
            traits.append(f"URL host has an unusual number of subdomains ({host[:60]})")

    return traits


# --- Rule definitions --------------------------------------------------------
# Each rule: (category, human label, [(compiled regex, detail), ...])

_RULE_DEFS: list[tuple[str, str, list[tuple[str, str]]]] = [
    (
        "urgency",
        "Urgent or time-pressure language",
        [
            (r"\burgent(ly)?\b", "word 'urgent'"),
            (r"\bimmediately\b|\bimmediate(ly)?\b", "word 'immediate(ly)'"),
            (r"\bact now\b", "phrase 'act now'"),
            (r"within\s+\d+\s+(hours|days)|\bin\s+\d+\s+hours\b", "explicit deadline"),
            (r"\bexpires?\s+(today|soon|in\s+\d)", "expiry pressure"),
            (r"\bfinal notice\b", "phrase 'final notice'"),
            (r"\bdo not (delay|wait)\b", "phrase 'do not delay/wait'"),
            (r"\btime[- ]sensitive\b", "phrase 'time-sensitive'"),
        ],
    ),
    (
        "credential_request",
        "Request for passwords or sensitive information",
        [
            (r"\bpassw(or)?ds?\b", "asks about passwords"),
            (r"\bverify your (account|identity|email|information)\b", "verification request"),
            (r"\blogin credentials?\b", "asks for login credentials"),
            (r"\bcredit card (number|details)\b|\bcvv\b", "asks for card details"),
            (r"\bsocial security (number|code)\b|\bssn\b", "asks for national ID"),
            (r"\bbank (account|details|number)\b", "asks for bank details"),
            (r"\b(pin|pinc)( code| number)?\b", "asks for a PIN"),
            (r"\bsend (me )?(your|the) (password|credentials|documents)\b", "direct credential request"),
        ],
    ),
    (
        "financial_request",
        "Suspicious financial request",
        [
            (r"\bwire transfer\b|\bwestern union\b", "wire transfer request"),
            (r"\btransfer (funds|money)\b", "fund transfer request"),
            (r"\bsend money\b|\bpay (now|immediately)\b", "money payment demand"),
            (r"\bgift card\b|\bitunes card\b|\bgoogle play card\b", "gift card payment"),
            (r"\bbitcoin\b|\bbtc\b|\bcrypto( currency)?\b", "crypto payment request"),
            (r"\bpaypal\b.*\b(send|transfer|payment)\b", "PayPal payment request"),
            (r"\bfee of\b|\bprocessing fee\b|\btax payment\b", "unexpected fee"),
        ],
    ),
    (
        "prize_or_reward",
        "Prize, lottery or reward claim",
        [
            (r"\byou have won\b|\bwin(ned|ner)?\b.*\b(prize|lottery)\b", "prize win claim"),
            (r"\bcongratulations\b", "word 'congratulations'"),
            (r"\blottery\b|\braffle\b", "lottery/raffle mention"),
            (r"\bclaim your (prize|reward|gift)\b", "prize claim instruction"),
            (r"\bfree gift\b|\bfree (iphone|ipad|voucher)\b", "free gift offer"),
            (r"\byou'?ve been selected\b|\bselected (winner|recipient)\b", "selected-as-winner claim"),
        ],
    ),
    (
        "account_verification",
        "Unusual account verification or suspension threat",
        [
            (r"\baccount (will be|is|has been) (suspended|closed|locked|deactivated)\b",
             "account suspension threat"),
            (r"\bunusual (activity|sign[- ]in) detected\b", "unusual activity claim"),
            (r"\bconfirm your account\b", "account confirmation request"),
            (r"\bre-?verify\b", "re-verification request"),
            (r"\bupdate your (account|details|information|password)\b",
             "account update request"),
            (r"\bverify your (identity|email) (address|now)\b", "identity verification now"),
        ],
    ),
    (
        "threatening_language",
        "Threatening or pressure-based language",
        [
            (r"\blegal action\b|\blawsuit\b|\blegally binding\b", "legal threat"),
            (r"\baccount will be (closed|terminated)\b", "termination threat"),
            (r"\bfailure to (comply|respond|pay)\b", "failure-to-comply warning"),
            (r"\bwarrant (has been )?issued\b|\barrest warrant\b", "warrant/arrest claim"),
            (r"\bimmediate (action|attention) required\b", "immediate action demand"),
            (r"\byour account (is|will be) (frozen|restricted)\b", "account freeze claim"),
        ],
    ),
    (
        "unexpected_attachment",
        "Unexpected attachment or document reference",
        [
            (r"\bsee attached\b|\battachment(s)? (is|are) included\b", "attachment reference"),
            (r"\bopen the attached\b|\battached (file|document|invoice)\b", "attached file request"),
            (r"\benabled macros\b|\benable content\b", "macro/enable-content instruction"),
        ],
    ),
]

_COMPILED_RULES = [
    (category, label, [(re.compile(p, re.IGNORECASE), detail) for p, detail in patterns])
    for category, label, patterns in _RULE_DEFS
]

_CAPS_RE = re.compile(r"[A-Z]")


def analyze(text: str, message_type: str) -> list[dict]:
    """Return the list of matched indicators for a message.

    Indicators are signals only; they do not by themselves classify a
    message as malicious.
    """
    if not text:
        return []

    indicators: list[dict] = []

    # Rule-based categories ---------------------------------------------------
    for category, label, patterns in _COMPILED_RULES:
        matched_details = []
        matched_texts = []
        for regex, detail in patterns:
            m = regex.search(text)
            if m:
                matched_details.append(detail)
                matched_texts.append(m.group(0))
            if len(matched_texts) >= 3:
                break
        if matched_details:
            indicators.append(
                {
                    "category": category,
                    "label": label,
                    "detail": "Matched: " + "; ".join(matched_details),
                    "matched": matched_texts[:3],
                }
            )

    # URL traits (text analysis only — URLs are never visited) ----------------
    traits = _url_traits(text)
    if traits:
        found_urls = list(dict.fromkeys(
            u.rstrip(".,;:!") for u in _URL_RE.findall(text)
        ))
        indicators.append(
            {
                "category": "suspicious_url",
                "label": "Suspicious URL pattern(s) in text",
                "detail": "Matched: " + "; ".join(traits[:3]) + " (URL not visited)",
                "matched": found_urls[:3],
            }
        )

    # Excessive capitalization (strong emphasis can indicate scam style) ------
    letters = _CAPS_RE.findall(text)
    if len(text) >= 50 and len(letters) / len(text) > 0.4 and len(letters) >= 20:
        indicators.append(
            {
                "category": "excessive_capitalization",
                "label": "Excessive use of capital letters",
                "detail": f"Matched: {len(letters)} uppercase letters in a {len(text)}-character message",
                "matched": [],
            }
        )

    # message_type is accepted for future modality-specific rules and to
    # keep the API contract explicit; no modality-specific rules yet.
    _ = message_type
    return indicators
