import type { ReactNode } from 'react'
import { Box, Card, CardContent, Stack, Typography } from '@mui/material'

export type ProductIconName =
  | 'accuracy'
  | 'activity'
  | 'arrow'
  | 'book'
  | 'calendar'
  | 'chart'
  | 'check'
  | 'clock'
  | 'database'
  | 'eye'
  | 'eyeOff'
  | 'filter'
  | 'grid'
  | 'history'
  | 'image'
  | 'info'
  | 'layers'
  | 'lock'
  | 'logout'
  | 'mail'
  | 'menu'
  | 'model'
  | 'network'
  | 'scan'
  | 'search'
  | 'shield'
  | 'sign'
  | 'spark'
  | 'steering'
  | 'target'
  | 'training'
  | 'trash'
  | 'upload'
  | 'user'

const iconPaths: Record<ProductIconName, ReactNode> = {
  accuracy: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12 19 5m-4 0h4v4" /></>,
  activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 0 4 23V5.5Zm16 0A2.5 2.5 0 0 0 17.5 3H12v18h5.5A2.5 2.5 0 0 1 20 23V5.5Z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  chart: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 5-6" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5m-16 7v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  eyeOff: <><path d="m3 3 18 18M10.6 6.1A11 11 0 0 1 12 6c6.5 0 10 6 10 6a16 16 0 0 1-3.1 3.7M6.2 6.9C3.5 8.6 2 12 2 12s3.5 6 10 6c1 0 1.9-.2 2.8-.5" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  filter: <path d="M4 5h16l-6.2 7.1V19l-3.6-2v-4.9L4 5Z" />,
  grid: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>,
  history: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5m4-1v5l3 2" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5m-18 5 9 5 9-5" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" /></>,
  logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  model: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 10h6v4H9zM9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m12 0h4M2 15h4m12 0h4" /></>,
  network: <><circle cx="12" cy="5" r="2" /><circle cx="5" cy="18" r="2" /><circle cx="19" cy="18" r="2" /><path d="m11 7-5 9m7-9 5 9M7 18h10" /></>,
  scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3" /><path d="M7 12h10" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  shield: <><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  sign: <><path d="M7 3h10l4 4v10l-4 4H7l-4-4V7l4-4Z" /><path d="M12 7v6m0 4h.01" /></>,
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
  steering: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="m5.5 8.5 3.8 2.2m9.2-2.2-3.8 2.2M12 13v6" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  training: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" /><path d="M8 8h8m-8 4h8m-8 4h5" /></>,
  trash: <><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 15v5h16v-5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
}

export function ProductIcon({
  name,
  size = 20,
  color = 'currentColor',
}: {
  name: ProductIconName
  size?: number
  color?: string
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  )
}

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: { xs: 3, md: 4 }, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="overline"
          sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.12em' }}
        >
          {eyebrow}
        </Typography>
        <Typography
          component="h1"
          variant="h2"
          sx={{
            mt: 0.5,
            fontSize: { xs: 'clamp(1.9rem, 7vw, 2.5rem)', md: '3rem' },
            lineHeight: 1.12,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            overflowWrap: 'anywhere',
          }}
        >
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 760, lineHeight: 1.65 }}>
          {description}
        </Typography>
      </Box>
      {action}
    </Stack>
  )
}

export function MetricCard({
  label,
  value,
  helper,
  icon,
  accent = 'secondary',
}: {
  label: string
  value: string
  helper: string
  icon: ProductIconName
  accent?: 'primary' | 'secondary'
}) {
  return (
    <Card
      variant="outlined"
      sx={{
        minWidth: 0,
        height: '100%',
        background: 'var(--ds-card-gradient)',
        transition: 'border-color 160ms ease, transform 160ms ease',
        '&:hover': { borderColor: 'secondary.main', transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ p: { xs: 1.75, sm: 2.5 }, height: '100%' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 1.5 }} sx={{ alignItems: { xs: 'flex-start', sm: 'flex-start' }, minWidth: 0 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: `${accent}.main`,
              bgcolor: accent === 'primary' ? 'var(--ds-primary-soft)' : 'var(--ds-accent-soft)',
            }}
          >
            <ProductIcon name={icon} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere', lineHeight: 1.4 }}>{label}</Typography>
            <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '1.45rem', sm: '1.8rem' }, lineHeight: 1.15, overflowWrap: 'anywhere' }}>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, overflowWrap: 'anywhere', lineHeight: 1.45 }}>
              {helper}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export function EmptyState({
  icon = 'image',
  title,
  description,
  action,
}: {
  icon?: ProductIconName
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <Box
      sx={{
        p: { xs: 3, sm: 4 },
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 3,
        bgcolor: 'background.default',
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          width: 52,
          height: 52,
          mx: 'auto',
          mb: 1.5,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2.5,
          color: 'secondary.main',
          bgcolor: 'var(--ds-accent-soft)',
        }}
      >
        <ProductIcon name={icon} size={24} />
      </Box>
      <Typography variant="h6" sx={{ mb: 0.75 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', lineHeight: 1.6 }}>
        {description}
      </Typography>
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  )
}
