import assert from 'node:assert/strict'
import test from 'node:test'
import { createAppTheme } from './theme.ts'

test('light theme uses Polar Intelligence colors and light card surfaces', () => {
  const theme = createAppTheme('light')

  assert.equal(theme.palette.background.default, '#F4F7FB')
  assert.equal(theme.palette.background.paper, '#FFFFFF')
  assert.equal(theme.palette.text.primary, '#0F172A')
  assert.equal(theme.palette.text.secondary, '#475569')
  assert.equal(theme.palette.app.surfaceMuted, '#E8EEF5')
  assert.equal(theme.palette.app.border, '#D7E0EB')
  assert.equal(theme.palette.app.accent, '#008F80')
  assert.equal(theme.palette.app.primaryText, '#274BC4')
  assert.equal(theme.palette.primary.light, '#274BC4')
  assert.equal(theme.palette.app.inputBackground, '#F8FAFC')
  assert.equal(theme.palette.app.cardGradient, 'linear-gradient(145deg, #FFFFFF, #F8FAFD)')
})

test('dark theme retains Midnight Intelligence colors and surfaces', () => {
  const theme = createAppTheme('dark')

  assert.equal(theme.palette.background.default, '#080C14')
  assert.equal(theme.palette.background.paper, '#101722')
  assert.equal(theme.palette.text.primary, '#F1F5F9')
  assert.equal(theme.palette.app.surfaceMuted, '#1C2635')
  assert.equal(theme.palette.app.primary, '#3867FF')
  assert.equal(theme.palette.app.primaryText, '#9AB0FF')
  assert.equal(theme.palette.primary.light, '#9AB0FF')
  assert.equal(theme.palette.app.accent, '#00D6B2')
  assert.match(theme.palette.app.cardGradient, /rgba\(16,23,34,0\.94\)/)
})
