import Icon from './Icons'
import { useTheme } from '../lib/hooks'

/* Dark / light switch used in the landing nav and the app sidebar. */
export default function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme()
  const next = theme === 'light' ? 'dark' : 'light'

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <Icon name={theme === 'light' ? 'sun' : 'moon'} size={14} />
      <span>{theme === 'light' ? 'LIGHT' : 'DARK'}</span>
    </button>
  )
}
