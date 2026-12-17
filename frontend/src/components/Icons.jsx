/* Custom stroke icon set — consistent 24px grid, 1.6 stroke. */

const PATHS = {
  overview: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="4.5" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="11" width="7" height="9.5" rx="1.6" />
    </>
  ),
  scanner: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3" />
      <path d="M3.5 4v4.5H8" />
      <path d="M12 8v4.4l3 1.8" />
    </>
  ),
  cpu: (
    <>
      <rect x="5.5" y="5.5" width="13" height="13" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9.5 2.5v3M14.5 2.5v3M9.5 18.5v3M14.5 18.5v3M2.5 9.5h3M2.5 14.5h3M18.5 9.5h3M18.5 14.5h3" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11.2v5" />
      <circle cx="12" cy="7.8" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.8 7.2 8.2 5.6 8.2-5.6" />
    </>
  ),
  message: <path d="M21 14.2a2 2 0 0 1-2 2H8.5L4 20.2V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2Z" />,
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  alert: (
    <>
      <path d="M10.3 3.9 2.5 17.5a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.2v4.6" />
      <circle cx="12" cy="16.7" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  link: (
    <>
      <path d="M10.2 13.8a4.4 4.4 0 0 0 6.4.5l2.4-2.4a4.4 4.4 0 0 0-6.2-6.2l-1.4 1.4" />
      <path d="M13.8 10.2a4.4 4.4 0 0 0-6.4-.5l-2.4 2.4a4.4 4.4 0 0 0 6.2 6.2l1.4-1.4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5.2A1.7 1.7 0 0 1 10.7 3.5h2.6A1.7 1.7 0 0 1 15 5.2V7" />
      <path d="M6.6 7 7.5 19.1A1.7 1.7 0 0 0 9.2 20.6h5.6a1.7 1.7 0 0 0 1.7-1.5L17.4 7" />
      <path d="M10.4 11v5.6M13.6 11v5.6" />
    </>
  ),
  shield: <path d="M12 2.8 4.8 5.7v5.6c0 4.2 3 7.5 7.2 8.8 4.2-1.3 7.2-4.6 7.2-8.8V5.7Z" />,
  zap: <path d="M13 2.5 5 13.8h6l-1 7.7 8-11.3h-6Z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.5a3.2 3.2 0 0 1 0 5" />
      <path d="M17.4 14.7a5.5 5.5 0 0 1 3.1 4.8" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3.6 13.2 8.4 4.6 8.4-4.6" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5.8" rx="7.5" ry="3" />
      <path d="M4.5 5.8v12.4c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V5.8" />
      <path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7.5 9.5 3 2.5-3 2.5" />
      <path d="M13 15h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.6 4.6" />
    </>
  ),
  x: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  chevronRight: <path d="m9.5 5.5 7 6.5-7 6.5" />,
  filter: <path d="M4 6.5h16M7 12h10M10 17.5h4" />,
  bars: (
    <>
      <path d="M3.5 20.5h17" />
      <path d="M6.5 20.5v-5.5M11 20.5V9M15.5 20.5v-8M20 20.5V4.5" />
    </>
  ),
  crosshair: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" />
    </>
  ),
  moon: <path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.7 8.7 0 1 0 10.8 10.8Z" />,
}

export default function Icon({ name, size = 18, className = '', ...rest }) {
  const path = PATHS[name]
  if (!path) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {path}
    </svg>
  )
}
