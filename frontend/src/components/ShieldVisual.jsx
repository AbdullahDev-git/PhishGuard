/* Custom geometric shield with scanning beam — the PhishGuard signature
   visual. Used on the landing hero and beside the message scanner.

   state: 'idle' | 'scanning' | 'done'
*/

export default function ShieldVisual({ state = 'idle', readout = 'STANDBY' }) {
  return (
    <div className={`shield-visual state-${state}`}>
      <div className="sv-grid" />
      <div className="sv-glow" />

      <svg className="sv-svg" viewBox="0 0 400 440" fill="none" aria-hidden="true">
        {/* Corner brackets — precision instrument framing */}
        <path className="sv-bracket" d="M18 56V22h34" />
        <path className="sv-bracket" d="M348 22h34v34" />
        <path className="sv-bracket" d="M382 384v34h-34" />
        <path className="sv-bracket" d="M52 418H18v-34" />

        {/* Outer shield */}
        <path
          className="sv-shield-outer"
          d="M200 48 68 94v96c0 70 52 126 132 150 80-24 132-80 132-150V94Z"
        />
        {/* Inner shield */}
        <path
          className="sv-shield-inner"
          d="M200 80 96 116v74c0 56 42 100 104 120 62-20 104-64 104-120v-74Z"
        />

        {/* Abstract threat signals */}
        <g className="sv-signal sv-signal-danger">
          <circle cx="326" cy="138" r="4" />
          <path d="M326 146v10" />
          <text x="326" y="170" textAnchor="middle">URL</text>
        </g>
        <g className="sv-signal sv-signal-warn">
          <circle cx="74" cy="252" r="4" />
          <path d="M74 260v10" />
          <text x="74" y="284" textAnchor="middle">URGENT</text>
        </g>
        <g className="sv-signal sv-signal-lime">
          <circle cx="318" cy="330" r="4" />
          <path d="M318 338v10" />
          <text x="318" y="362" textAnchor="middle">CLEAN</text>
        </g>

        {/* Core */}
        {state === 'done' ? (
          <path className="sv-check" d="m174 220 20 20 42-46" />
        ) : (
          <g className="sv-core">
            <circle className="sv-ring" cx="200" cy="218" r="46" />
            <circle className="sv-core-dot" cx="200" cy="218" r="5" />
            <path className="sv-tick" d="M200 158v14M200 264v14M140 218h14M246 218h14" />
          </g>
        )}
      </svg>

      {/* Scanning beam */}
      <div className="sv-beam" />

      {/* Instrument captions */}
      <span className="sv-caption sv-caption-tl">PHISHGUARD · SEC-SCAN</span>
      <span className="sv-caption sv-caption-br">TF-IDF // LINEAR SVM</span>
      <span className="sv-readout">{readout}</span>
    </div>
  )
}
