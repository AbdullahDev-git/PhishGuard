export function BrandMark({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} style={{width:24,height:24}} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 2L4 6.5V13.5C4 19.8 8.3 25.4 14 27C19.7 25.4 24 19.8 24 13.5V6.5L14 2Z" stroke="#E9E8E2" strokeWidth="1.5" />
      <path d="M14 6.5L8 9.2V13.6C8 17.5 10.6 21 14 22.1C17.4 21 20 17.5 20 13.6V9.2L14 6.5Z" fill="#C8F169" fillOpacity="0.16" stroke="#C8F169" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="2" fill="#C8F169" />
    </svg>
  )
}

export function Icon({ name, size = 18, className = '' }) {
  return <span className={`material-symbols-outlined ${className}`} style={{fontSize:size}} aria-hidden="true">{name}</span>
}
