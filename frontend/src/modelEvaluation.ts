export const modelEvaluation = {
  dataset: 'GTSRB official test split',
  sampleCount: 12630,
  source: 'ml-training/outputs/evaluation/comparison.json',
  models: [
    {
      id: 'custom-cnn',
      name: 'Custom CNN',
      checkpoint: 'outputs/custom-cnn/best_cnn.pth',
      imageSize: 64,
      parameters: 293003,
      accuracy: 0.9774346793349169,
      macroF1: 0.9620578931653587,
    },
    {
      id: 'mobilenetv3',
      name: 'MobileNetV3-Small',
      checkpoint: 'outputs/mobilenetv3-128-full/best_mobilenetv3.pth',
      imageSize: 128,
      parameters: 1561931,
      accuracy: 0.8442596991290579,
      macroF1: 0.7768478634780677,
    },
  ],
  comparisonNote: 'Обидві моделі перевірені на одному офіційному тестовому наборі, але використовували різну роздільність вхідного зображення.',
} as const
