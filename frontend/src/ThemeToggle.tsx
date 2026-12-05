import { IconButton, Tooltip } from '@mui/material'
import type { PaletteMode } from '@mui/material'

export function ThemeToggle({
  mode,
  onToggle,
}: {
  mode: PaletteMode
  onToggle: () => void
}) {
  return (
    <Tooltip title={mode === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}>
      <IconButton
        aria-label={mode === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
        onClick={onToggle}
        size="small"
        sx={{ border: '1px solid', borderColor: 'divider', width: 36, height: 36 }}
      >
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          {mode === 'dark' ? (
            <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>
          ) : (
            <><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z" /></>
          )}
        </svg>
      </IconButton>
    </Tooltip>
  )
}
