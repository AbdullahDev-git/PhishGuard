import { Link } from 'react-router-dom'

/* Custom PhishGuard shield mark. */
export function ShieldMark({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shield-mark"
    >
      <path
        d="M16 2.5 4.5 6.8v8.9C4.5 22.7 9.6 27.9 16 29.5c6.4-1.6 11.5-6.8 11.5-13.8V6.8L16 2.5Z"
        fill="rgba(200,241,105,0.08)"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 16.2 14.4 20.4 22 12.4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Logo({ size = 26, to = '/', compact = false }) {
  return (
    <Link to={to} className="logo" aria-label="PhishGuard home">
      <span className="logo-mark">
        <ShieldMark size={size} />
      </span>
      {!compact && (
        <span className="logo-word">
          Phish<span className="logo-word-thin">Guard</span>
        </span>
      )}
    </Link>
  )
}
