import { setTheme, useTheme } from '../theme.js'
import { Icon } from './ui.jsx'

export function ThemeButton() {
  const { shown } = useTheme()
  const next = shown === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="round" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={() => setTheme(next)}>
      <Icon name={shown === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}

export function ThemePicker() {
  const { choice } = useTheme()
  return (
    <div className="segments" role="group" aria-label="Appearance">
      {[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Automatic']].map(([id, text]) => (
        <button key={id} type="button" aria-pressed={choice === id} onClick={() => setTheme(id)}>{text}</button>
      ))}
    </div>
  )
}
