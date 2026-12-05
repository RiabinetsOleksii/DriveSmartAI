import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  FormControl,
  InputLabel,
  Link as MuiLink,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material'
import { CATALOG_ROUTE, TRAINING_ROUTE } from './featureRoutes'
import { SignImage } from './SignImage'
import { filterSigns, signCatalog, signCategories, type SignCategory } from './signCatalog'
import { EmptyState, PageIntro, ProductIcon } from './DesignSystem'

export function CatalogPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SignCategory | 'Усі категорії'>('Усі категорії')
  const [sort, setSort] = useState<'id' | 'name'>('id')
  const signs = useMemo(
    () => filterSigns(signCatalog, { query, category, sort }),
    [category, query, sort],
  )

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="ДОВІДНИК GTSRB"
        title="Каталог дорожніх знаків"
        description="43 класи з назвами та короткими поясненнями. Описи передають зміст міток GTSRB і не замінюють офіційні правила дорожнього руху."
      />

      <Card variant="outlined" sx={{ mb: 2.5, background: 'var(--ds-card-gradient)' }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2, alignItems: { md: 'center' } }}>
            <TextField
              fullWidth
              label="Пошук за назвою або ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              slotProps={{
                htmlInput: { 'aria-label': 'Пошук дорожніх знаків' },
                input: { startAdornment: <InputAdornment position="start"><ProductIcon name="search" /></InputAdornment> },
              }}
            />
            <FormControl sx={{ minWidth: { md: 190 }, flexShrink: 0 }}>
              <InputLabel id="catalog-sort-label">Сортування</InputLabel>
              <Select<'id' | 'name'>
                labelId="catalog-sort-label"
                value={sort}
                label="Сортування"
                onChange={(event) => setSort(event.target.value)}
              >
                <MenuItem value="id">За ID</MenuItem>
                <MenuItem value="name">За назвою</MenuItem>
              </Select>
            </FormControl>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }} aria-label="Фільтр за категорією">
            {(['Усі категорії', ...signCategories] as const).map((item) => (
              <Chip
                key={item}
                label={item}
                size="small"
                clickable
                color={category === item ? 'secondary' : 'default'}
                variant={category === item ? 'filled' : 'outlined'}
                onClick={() => setCategory(item)}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>
      <Stack direction="row" sx={{ mb: 2.5, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography role="status" color="text.secondary">
          Знайдено знаків: <strong>{signs.length}</strong> із {signCatalog.length}
        </Typography>
        {(query || category !== 'Усі категорії') && (
          <Button size="small" onClick={() => { setQuery(''); setCategory('Усі категорії') }}>Скинути фільтри</Button>
        )}
      </Stack>

      {signs.length === 0 ? (
        <EmptyState
          icon="search"
          title="Нічого не знайдено"
          description="Змініть запит або категорію, щоб побачити відповідні знаки."
          action={<Button variant="outlined" onClick={() => { setQuery(''); setCategory('Усі категорії') }}>Очистити фільтри</Button>}
        />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 224px), 1fr))', gap: { xs: 1.5, md: 2 } }}>
          {signs.map((sign) => (
            <Card key={sign.classId} variant="outlined" sx={{
              height: '100%',
              overflow: 'hidden',
              background: 'var(--ds-card-gradient)',
              transition: 'transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease',
              '&:hover': { transform: 'translateY(-3px)', borderColor: 'var(--ds-accent-border)', boxShadow: 'var(--ds-shadow-elevated)' },
              '&:focus-within': { borderColor: 'secondary.main' },
            }}>
              <CardActionArea component={Link} to={`${CATALOG_ROUTE}/${sign.classId}`} sx={{ height: '100%' }}>
                <Box sx={{ px: 1.5, pt: 1.5 }}>
                  <SignImage sign={sign} height={156} />
                </Box>
                <CardContent sx={{ pt: 1.5 }}>
                  <Stack direction="row" spacing={1} sx={{ mb: 1, justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip size="small" label={`ID ${sign.classId}`} color="primary" variant="outlined" />
                    <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'right' }}>{sign.category}</Typography>
                  </Stack>
                  <Typography variant="h6" component="h2" sx={{ fontSize: '1rem', lineHeight: 1.4, minHeight: '2.8em' }}>
                    {sign.nameUk}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
      <Alert severity="info" sx={{ mt: 3, alignItems: 'flex-start' }}>
        GTSRB: Stallkamp et al. (IJCNN 2011); офіційний{' '}
        <MuiLink href="https://sid.erda.dk/public/archives/daaeac0d7ce1152aea9b61d9f1e19370/published-archive.html" target="_blank" rel="noreferrer">
          архів
        </MuiLink>
        {' '}та{' '}
        <MuiLink href="https://doi.org/10.5281/zenodo.13741936" target="_blank" rel="noreferrer">
          запис Zenodo
        </MuiLink>
        . Право повторно поширювати фотографії окремо не підтверджене; якщо локальних файлів немає, показується нейтральна заглушка.
      </Alert>
    </Container>
  )
}

export function SignDetailPage() {
  const { classId } = useParams()
  const navigate = useNavigate()
  const sign = signCatalog.find((item) => item.classId === Number(classId))

  if (!sign) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="warning" action={<Button color="inherit" onClick={() => navigate(CATALOG_ROUTE)}>До каталогу</Button>}>
          Знак із таким ID не знайдено.
        </Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <Button onClick={() => navigate(CATALOG_ROUTE)} startIcon={<ProductIcon name="arrow" size={18} />} sx={{ mb: 2.5 }}>
        До каталогу
      </Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(280px, 0.8fr) minmax(0, 1.2fr)' }, gap: { xs: 2, md: 3 }, alignItems: 'stretch' }}>
        <Card variant="outlined" sx={{ display: 'grid', placeItems: 'center', p: { xs: 2, md: 3 }, background: 'var(--ds-card-gradient)' }}>
          <SignImage sign={sign} height={320} loading="eager" />
        </Card>
        <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
              <Chip label={`Клас ${sign.classId}`} color="primary" />
              <Chip label={sign.category} variant="outlined" />
            </Stack>
            <Typography variant="h1" sx={{ fontSize: { xs: 'clamp(1.75rem, 7vw, 2.5rem)', md: '2.75rem' }, lineHeight: 1.15, mb: 1 }}>
              {sign.nameUk}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>{sign.nameEn}</Typography>
            <Box sx={{ p: 2, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', bgcolor: 'var(--ds-surface-muted)' }}>
              <Typography variant="overline" color="secondary.main">Короткий опис</Typography>
              <Typography color="text.primary" sx={{ mt: 0.5, lineHeight: 1.7 }}>{sign.description}</Typography>
            </Box>
            <Alert severity="info" sx={{ mt: 2 }}>
              Це навчальний опис за міткою GTSRB, а не нормативне тлумачення правил дорожнього руху.
            </Alert>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
              <Button component={Link} to={`${TRAINING_ROUTE}?classId=${sign.classId}`} variant="contained" startIcon={<ProductIcon name="training" />}>
                Перевірити знання
              </Button>
              <Button onClick={() => navigate(CATALOG_ROUTE)} variant="outlined">Повернутися до каталогу</Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}

