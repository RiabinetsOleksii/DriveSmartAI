import {
  Alert,
  Box,
  Card,
  CardContent,
  Container,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import { modelEvaluation } from './modelEvaluation'
import { PageIntro, ProductIcon } from './DesignSystem'

const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`
const formatCount = (value: number) => new Intl.NumberFormat('uk-UA').format(value)

export default function AiLabPage() {
  const [custom, mobile] = modelEvaluation.models

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="НАУКОВА ЧАСТИНА"
        title="Порівняння моделей"
        description="Результати двох класифікаторів на офіційному тестовому наборі GTSRB. Метрики наведено з локального звіту оцінювання, без повторного навчання."
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <InfoTile icon="database" title="Незалежний тест" value={formatCount(modelEvaluation.sampleCount)} detail="зображень GTSRB" />
        <InfoTile icon="sign" title="Класи" value="43" detail="спільне зіставлення класів" />
        <InfoTile icon="target" title="Джерело" value="Звіт експерименту" detail={modelEvaluation.source} />
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 2.5 }}>
        <ModelCard
          name={custom.name}
          description="Згорткова мережа, навчена з нуля"
          imageSize={custom.imageSize}
          parameters={custom.parameters}
          accuracy={custom.accuracy}
          macroF1={custom.macroF1}
          accent="secondary"
        />
        <ModelCard
          name={mobile.name}
          description="Попередньо навчена MobileNetV3-Small"
          imageSize={mobile.imageSize}
          parameters={mobile.parameters}
          accuracy={mobile.accuracy}
          macroF1={mobile.macroF1}
          accent="primary"
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.15fr) minmax(320px, 0.85fr)' }, gap: 2, mb: 2.5 }}>
        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
              <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
                <ProductIcon name="chart" />
              </Box>
              <Box>
                <Typography variant="h6">Точність на тестовому наборі</Typography>
                <Typography variant="caption" color="text.secondary">Один набір GTSRB · {formatCount(modelEvaluation.sampleCount)} зображень</Typography>
              </Box>
            </Stack>
            <Divider sx={{ mb: 2.5 }} />
            <Stack spacing={2.5}>
              {[custom, mobile].map((model) => (
                <Box key={model.id}>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', mb: 0.8, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontWeight: 600 }}>{model.name}</Typography>
                    <Typography sx={{ color: model.id === custom.id ? 'secondary.main' : 'primary.light', fontWeight: 600 }}>
                      {formatPercent(model.accuracy)}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={model.accuracy * 100}
                    color={model.id === custom.id ? 'secondary' : 'primary'}
                    aria-label={`${model.name}: точність ${formatPercent(model.accuracy)}`}
                    sx={{ height: 10, borderRadius: 8, backgroundColor: 'var(--ds-progress-track)' }}
                  />
                </Box>
              ))}
            </Stack>
            <Alert severity="warning" sx={{ mt: 2.5 }}>
              Вхідна роздільність відрізнялася: Custom CNN — 64 × 64, MobileNetV3-Small — 128 × 128. Порівняння показує збережені результати цих конфігурацій, а не контрольований експеримент з однаковою роздільністю.
            </Alert>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="h6">Порівняльна таблиця</Typography>
            <Typography variant="caption" color="text.secondary">Значення з того самого звіту тестування</Typography>
            <Box
              component="table"
              aria-label="Порівняння метрик моделей"
              sx={{
                width: '100%',
                mt: 2,
                tableLayout: 'fixed',
                borderCollapse: 'collapse',
                '& th, & td': { p: { xs: 0.8, sm: 1.2 }, borderBottom: '1px solid', borderColor: 'divider', textAlign: 'left', overflowWrap: 'anywhere', verticalAlign: 'top' },
                '& th': { color: 'text.secondary', fontSize: { xs: 11, sm: 12 }, fontWeight: 500 },
                '& td': { fontSize: { xs: 12, sm: 13 } },
              }}
            >
              <thead>
                <tr>
                  <th style={{ width: '36%' }}>Метрика</th>
                  <th>Custom CNN</th>
                  <th>MobileNetV3-Small</th>
                </tr>
              </thead>
              <tbody>
                <ComparisonRow label="Точність" left={formatPercent(custom.accuracy)} right={formatPercent(mobile.accuracy)} />
                <ComparisonRow label="Macro F1" left={formatPercent(custom.macroF1)} right={formatPercent(mobile.macroF1)} />
                <ComparisonRow label="Параметри" left={formatCount(custom.parameters)} right={formatCount(mobile.parameters)} />
                <ComparisonRow label="Вхід" left={`${custom.imageSize} × ${custom.imageSize}`} right={`${mobile.imageSize} × ${mobile.imageSize}`} />
              </tbody>
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Card variant="outlined" sx={{ mb: 2.5, background: 'var(--ds-card-gradient)' }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
            <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
              <ProductIcon name="layers" />
            </Box>
            <Box>
              <Typography variant="h6">Архітектура власної CNN</Typography>
              <Typography variant="caption" color="text.secondary">Схема відповідає реалізації моделі у PyTorch</Typography>
            </Box>
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', xl: 'repeat(6, minmax(0, 1fr))' }, gap: 1 }}>
            <ArchitectureStep index="01" title="Вхід" detail="RGB · 64 × 64" />
            <ArchitectureStep index="02" title="ConvBlock" detail="3 → 32 каналів" />
            <ArchitectureStep index="03" title="ConvBlock" detail="32 → 64 каналів" />
            <ArchitectureStep index="04" title="ConvBlock" detail="64 → 128 каналів" />
            <ArchitectureStep index="05" title="Усереднення" detail="Global pooling" />
            <ArchitectureStep index="06" title="Класифікатор" detail="43 виходи" />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.65 }}>
            Кожен згортковий блок містить два згорткові шари 3 × 3 з BatchNorm і ReLU та зменшення просторового розміру через MaxPool.
          </Typography>
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 2.5 }}>
        <InfoCard
          icon="network"
          title="Перенесення навчання"
          subtitle="MobileNetV3-Small"
          items={[
            'Ваги ImageNet використовуються як початкове представлення ознак.',
            'Спочатку навчається новий класифікатор для 43 класів.',
            'Далі доадаптуються останні 3 блоки мережі.',
            'Конфігурація: 15 епох, seed 42.',
          ]}
        />
        <InfoCard
          icon="database"
          title="Дані та оцінювання"
          subtitle="GTSRB"
          items={[
            'Незалежний офіційний тестовий набір: 12 630 зображень.',
            'Обидва звіти охоплюють той самий набір тестових прикладів.',
            'Зображення та checkpoint-файли не вбудовані у вебсторінку.',
          ]}
        />
      </Box>

      <Card variant="outlined" sx={{ mb: 2.5, background: 'var(--ds-card-gradient)' }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Шлях моделі до сервісу</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5 }}>
            <PipelineStep title="PyTorch" detail="Навчання та контрольна точка Custom CNN" icon="model" />
            <PipelineStep title="ONNX" detail="Експорт із перевіркою форми й відповідності" icon="layers" />
            <PipelineStep title="Java" detail="ONNX Runtime на сервері DriveSmartAI" icon="database" />
          </Box>
          <Alert severity="success" sx={{ mt: 2 }}>
            Наявний parity-звіт: 4 детерміновані CPU-тензори, однаковий top-1 для PyTorch та ONNX, максимальна абсолютна різниця логітів 4,29 × 10⁻⁶.
          </Alert>
        </CardContent>
      </Card>

      <Alert severity="info">
        <strong>Поточний висновок:</strong> за цим звітом Custom CNN має вищі точність і Macro F1 та менше параметрів; саме її ONNX-артефакт використовується в сервісі. Через різний розмір входу результати варто трактувати як порівняння двох збережених конфігурацій. Джерело метрик: <code>{modelEvaluation.source}</code>.
      </Alert>
    </Container>
  )
}

function ModelCard({
  name,
  description,
  imageSize,
  parameters,
  accuracy,
  macroF1,
  accent,
}: {
  name: string
  description: string
  imageSize: number
  parameters: number
  accuracy: number
  macroF1: number
  accent: 'primary' | 'secondary'
}) {
  return (
    <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
          <Box sx={{ width: 44, height: 44, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 2.5, color: `${accent}.main`, bgcolor: accent === 'secondary' ? 'var(--ds-accent-soft)' : 'var(--ds-primary-soft)' }}>
            <ProductIcon name="model" size={23} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>{name}</Typography>
            <Typography variant="body2" color="text.secondary">{description}</Typography>
          </Box>
        </Stack>
        <Divider sx={{ mb: 2 }} />
        <Stack direction="row" spacing={2} sx={{ alignItems: 'baseline', flexWrap: 'wrap', mb: 1.5 }}>
          <Typography variant="h3" sx={{ color: `${accent}.main`, fontSize: { xs: '2.15rem', sm: '2.6rem' }, lineHeight: 1.1 }}>
            {formatPercent(accuracy)}
          </Typography>
          <Typography variant="body2" color="text.secondary">точність на тесті</Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          <FactPill label="Macro F1" value={formatPercent(macroF1)} />
          <FactPill label="Параметри" value={formatCount(parameters)} />
          <FactPill label="Вхід" value={`${imageSize} × ${imageSize}`} />
        </Stack>
      </CardContent>
    </Card>
  )
}

function InfoTile({ icon, title, value, detail }: { icon: 'database' | 'sign' | 'target'; title: string; value: string; detail: string }) {
  return (
    <Card variant="outlined" sx={{ flex: 1, minWidth: 0, background: 'var(--ds-card-gradient)' }}>
      <CardContent sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <Box sx={{ color: 'secondary.main' }}><ProductIcon name={icon} /></Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">{title}</Typography>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflowWrap: 'anywhere' }}>{detail}</Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

function ComparisonRow({ label, left, right }: { label: string; left: string; right: string }) {
  return <tr><td>{label}</td><td>{left}</td><td>{right}</td></tr>
}

function ArchitectureStep({ index, title, detail }: { index: string; title: string; detail: string }) {
  return (
    <Box sx={{ minWidth: 0, minHeight: 92, p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'var(--ds-surface-muted)' }}>
      <Typography variant="caption" color="secondary.main">{index}</Typography>
      <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>{title}</Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, overflowWrap: 'anywhere' }}>{detail}</Typography>
    </Box>
  )
}

function InfoCard({ icon, title, subtitle, items }: { icon: 'network' | 'database'; title: string; subtitle: string; items: string[] }) {
  return (
    <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
          <Box sx={{ color: 'secondary.main' }}><ProductIcon name={icon} /></Box>
          <Box>
            <Typography variant="h6">{title}</Typography>
            <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
          </Box>
        </Stack>
        <Stack spacing={1}>
          {items.map((item) => (
            <Stack key={item} direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
              <Box sx={{ mt: 0.7, width: 6, height: 6, flexShrink: 0, borderRadius: '50%', bgcolor: 'secondary.main' }} />
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{item}</Typography>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  )
}

function PipelineStep({ title, detail, icon }: { title: string; detail: string; icon: 'model' | 'layers' | 'database' }) {
  return (
    <Box sx={{ minWidth: 0, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2.5, bgcolor: 'var(--ds-surface-muted)' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
        <ProductIcon name={icon} color="var(--mui-palette-secondary-main)" />
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{detail}</Typography>
    </Box>
  )
}

function FactPill({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ px: 1.25, py: 0.75, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  )
}
