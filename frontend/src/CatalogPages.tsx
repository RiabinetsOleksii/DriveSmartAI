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
} from '@mui/material'
import { CATALOG_ROUTE, TRAINING_ROUTE } from './featureRoutes'
import { SignImage } from './SignImage'
import { filterSigns, signCatalog, signCategories, type SignCategory } from './signCatalog'

export function CatalogPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SignCategory | 'Усі категорії'>('Усі категорії')
  const [sort, setSort] = useState<'id' | 'name'>('id')
  const signs = useMemo(
    () => filterSigns(signCatalog, { query, category, sort }),
    [category, query, sort],
  )

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={1} sx={{ mb: 4 }}>
        <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 800 }}>ДОВІДНИК GTSRB</Typography>
        <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>Каталог дорожніх знаків</Typography>
        <Typography color="text.secondary">
          43 класи з назвами та короткими поясненнями. Описи передають зміст міток GTSRB і не замінюють офіційні ПДР.
        </Typography>
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          label="Пошук за назвою або ID"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Пошук дорожніх знаків' } }}
        />
        <FormControl sx={{ minWidth: { md: 240 } }}>
          <InputLabel id="catalog-category-label">Категорія</InputLabel>
          <Select<SignCategory | 'Усі категорії'>
            labelId="catalog-category-label"
            value={category}
            label="Категорія"
            onChange={(event) => setCategory(event.target.value)}
          >
            <MenuItem value="Усі категорії">Усі категорії</MenuItem>
            {signCategories.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: { md: 200 } }}>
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
      <Typography role="status" color="text.secondary" sx={{ mb: 2 }}>
        Знайдено знаків: {signs.length} із {signCatalog.length}
      </Typography>

      {signs.length === 0 ? (
        <Alert severity="info">За цими умовами знаків не знайдено. Спробуйте змінити пошук або категорію.</Alert>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 2 }}>
          {signs.map((sign) => (
            <Card key={sign.classId} variant="outlined" sx={{
              height: '100%',
              borderColor: 'transparent',
              boxShadow: '0 8px 28px rgba(31, 41, 55, 0.07)',
              transition: 'transform 160ms ease, box-shadow 160ms ease',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 14px 34px rgba(31, 41, 55, 0.12)' },
            }}>
              <CardActionArea component={Link} to={`${CATALOG_ROUTE}/${sign.classId}`} sx={{ height: '100%' }}>
                <Box sx={{ mx: 2, mt: 2 }}>
                  <SignImage sign={sign} height={148} />
                </Box>
                <CardContent>
                  <Stack direction="row" spacing={1} sx={{ mb: 1, justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip size="small" label={`ID ${sign.classId}`} color="primary" variant="outlined" />
                    <Typography variant="caption" color="text.secondary">{sign.category}</Typography>
                  </Stack>
                  <Typography variant="h6" component="h2" sx={{ fontSize: '1.05rem', lineHeight: 1.35 }}>
                    {sign.nameUk}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3 }}>
        GTSRB: Stallkamp et al. (IJCNN 2011); офіційний{' '}
        <MuiLink href="https://sid.erda.dk/public/archives/daaeac0d7ce1152aea9b61d9f1e19370/published-archive.html" target="_blank" rel="noreferrer">
          архів
        </MuiLink>
        {' '}та{' '}
        <MuiLink href="https://doi.org/10.5281/zenodo.13741936" target="_blank" rel="noreferrer">
          запис Zenodo
        </MuiLink>
        . Право повторно поширювати фотографії окремо не підтверджене; якщо локальних файлів немає, показується нейтральна заглушка.
      </Typography>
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
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
      <Button onClick={() => navigate(CATALOG_ROUTE)} sx={{ mb: 3 }}>← Повернутися до каталогу</Button>
      <Card variant="outlined" sx={{ overflow: 'hidden', boxShadow: '0 12px 40px rgba(31, 41, 55, 0.08)' }}>
        <Box sx={{ px: { xs: 2, md: 4 }, pt: { xs: 2, md: 4 } }}>
          <SignImage sign={sign} height={320} loading="eager" />
        </Box>
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
            <Chip label={`Клас ${sign.classId}`} color="primary" />
            <Chip label={sign.category} variant="outlined" />
          </Stack>
          <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.7rem' }, mb: 1 }}>{sign.nameUk}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>{sign.nameEn}</Typography>
          <Typography variant="h6" sx={{ mb: 1 }}>Що означає цей клас</Typography>
          <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>{sign.description}</Typography>
          <Alert severity="info" sx={{ mt: 3 }}>
            Це навчальний опис за міткою GTSRB, а не нормативне тлумачення правил дорожнього руху.
          </Alert>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
            <Button component={Link} to={`${TRAINING_ROUTE}?classId=${sign.classId}`} variant="contained">
              Перевірити знання
            </Button>
            <Button onClick={() => navigate(CATALOG_ROUTE)} variant="outlined">До каталогу</Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  )
}

