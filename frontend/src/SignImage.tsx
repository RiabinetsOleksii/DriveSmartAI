import { useState } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import type { SignMetadata } from './signCatalog'

interface SignImageProps {
  sign: Pick<SignMetadata, 'classId' | 'nameUk' | 'nameEn' | 'imagePath'>
  height: number
  loading?: 'eager' | 'lazy'
  onUnavailable?: () => void
}

export function SignImage({ sign, height, loading = 'lazy', onUnavailable }: SignImageProps) {
  const [unavailablePath, setUnavailablePath] = useState<string | null>(null)
  const imagePath = sign.imagePath

  return (
    <Box sx={{
      width: '100%',
      maxWidth: height,
      height,
      boxSizing: 'border-box',
      mx: 'auto',
      p: 1.5,
      borderRadius: 2,
      bgcolor: 'grey.100',
      display: 'grid',
      placeItems: 'center',
      color: 'text.secondary',
    }}>
      {imagePath && imagePath !== unavailablePath ? (
        <Box
          component="img"
          src={imagePath}
          alt={`Дорожній знак класу ${sign.classId}: ${sign.nameUk}`}
          loading={loading}
          decoding="async"
          onError={() => {
            setUnavailablePath(imagePath)
            onUnavailable?.()
          }}
          sx={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'center',
          }}
        />
      ) : (
        <Stack spacing={0.5} sx={{ textAlign: 'center' }}>
          <Typography variant="body2">Зображення недоступне</Typography>
          <Typography variant="caption">{sign.nameEn}</Typography>
        </Stack>
      )}
    </Box>
  )
}
