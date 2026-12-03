export type SignCategory =
  | 'Обмеження швидкості'
  | 'Знаки пріоритету'
  | 'Заборонні'
  | 'Попереджувальні'
  | 'Приписувальні'
  | 'Скасування обмежень'

export interface SignMetadata {
  classId: number
  nameEn: string
  nameUk: string
  category: SignCategory
  description: string
  imagePath: string | null
}

export const signCatalog: readonly SignMetadata[] = [
  { classId: 0, nameEn: 'Speed limit (20km/h)', nameUk: 'Обмеження швидкості 20 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 20 км/год.', imagePath: null },
  { classId: 1, nameEn: 'Speed limit (30km/h)', nameUk: 'Обмеження швидкості 30 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 30 км/год.', imagePath: null },
  { classId: 2, nameEn: 'Speed limit (50km/h)', nameUk: 'Обмеження швидкості 50 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 50 км/год.', imagePath: null },
  { classId: 3, nameEn: 'Speed limit (60km/h)', nameUk: 'Обмеження швидкості 60 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 60 км/год.', imagePath: null },
  { classId: 4, nameEn: 'Speed limit (70km/h)', nameUk: 'Обмеження швидкості 70 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 70 км/год.', imagePath: null },
  { classId: 5, nameEn: 'Speed limit (80km/h)', nameUk: 'Обмеження швидкості 80 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 80 км/год.', imagePath: null },
  { classId: 6, nameEn: 'End of speed limit (80km/h)', nameUk: 'Кінець обмеження швидкості 80 км/год', category: 'Скасування обмежень', description: 'Позначає завершення обмеження швидкості 80 км/год.', imagePath: null },
  { classId: 7, nameEn: 'Speed limit (100km/h)', nameUk: 'Обмеження швидкості 100 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 100 км/год.', imagePath: null },
  { classId: 8, nameEn: 'Speed limit (120km/h)', nameUk: 'Обмеження швидкості 120 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 120 км/год.', imagePath: null },
  { classId: 9, nameEn: 'No passing', nameUk: 'Обгін заборонено', category: 'Заборонні', description: 'Позначає заборону обгону інших транспортних засобів.', imagePath: null },
  { classId: 10, nameEn: 'No passing for vehicles over 3.5 metric tons', nameUk: 'Обгін вантажним транспортом заборонено', category: 'Заборонні', description: 'Позначає заборону обгону для транспортних засобів масою понад 3,5 т.', imagePath: null },
  { classId: 11, nameEn: 'Right-of-way at the next intersection', nameUk: 'Перевага на наступному перехресті', category: 'Знаки пріоритету', description: 'Позначає перевагу проїзду на наступному перехресті.', imagePath: null },
  { classId: 12, nameEn: 'Priority road', nameUk: 'Головна дорога', category: 'Знаки пріоритету', description: 'Позначає дорогу з пріоритетом на перехрестях.', imagePath: null },
  { classId: 13, nameEn: 'Yield', nameUk: 'Дати дорогу', category: 'Знаки пріоритету', description: 'Вимагає надати перевагу транспортним засобам на дорозі, що перетинається.', imagePath: null },
  { classId: 14, nameEn: 'Stop', nameUk: 'Проїзд без зупинки заборонено (STOP)', category: 'Знаки пріоритету', description: 'Позначає необхідність зупинки перед продовженням руху.', imagePath: null },
  { classId: 15, nameEn: 'No vehicles', nameUk: 'Рух транспортних засобів заборонено', category: 'Заборонні', description: 'Позначає заборону руху транспортних засобів.', imagePath: null },
  { classId: 16, nameEn: 'Vehicles over 3.5 metric tons prohibited', nameUk: 'Рух вантажного транспорту заборонено', category: 'Заборонні', description: 'Позначає заборону руху транспортних засобів масою понад 3,5 т.', imagePath: null },
  { classId: 17, nameEn: 'No entry', nameUk: 'В’їзд заборонено', category: 'Заборонні', description: 'Позначає заборону в’їзду транспортних засобів.', imagePath: null },
  { classId: 18, nameEn: 'General caution', nameUk: 'Інша небезпека', category: 'Попереджувальні', description: 'Попереджає про загальну небезпеку на дорозі.', imagePath: null },
  { classId: 19, nameEn: 'Dangerous curve to the left', nameUk: 'Небезпечний лівий поворот', category: 'Попереджувальні', description: 'Попереджає про небезпечний поворот ліворуч.', imagePath: null },
  { classId: 20, nameEn: 'Dangerous curve to the right', nameUk: 'Небезпечний правий поворот', category: 'Попереджувальні', description: 'Попереджає про небезпечний поворот праворуч.', imagePath: null },
  { classId: 21, nameEn: 'Double curve', nameUk: 'Подвійний поворот', category: 'Попереджувальні', description: 'Попереджає про два послідовні повороти.', imagePath: null },
  { classId: 22, nameEn: 'Bumpy road', nameUk: 'Нерівна дорога', category: 'Попереджувальні', description: 'Попереджає про нерівності дорожнього покриття.', imagePath: null },
  { classId: 23, nameEn: 'Slippery road', nameUk: 'Слизька дорога', category: 'Попереджувальні', description: 'Попереджає про слизьку ділянку дороги.', imagePath: null },
  { classId: 24, nameEn: 'Road narrows on the right', nameUk: 'Звуження дороги праворуч', category: 'Попереджувальні', description: 'Попереджає про звуження проїзної частини з правого боку.', imagePath: null },
  { classId: 25, nameEn: 'Road work', nameUk: 'Дорожні роботи', category: 'Попереджувальні', description: 'Попереджає про ділянку проведення дорожніх робіт.', imagePath: null },
  { classId: 26, nameEn: 'Traffic signals', nameUk: 'Світлофорне регулювання', category: 'Попереджувальні', description: 'Попереджає про наближення до світлофорного регулювання.', imagePath: null },
  { classId: 27, nameEn: 'Pedestrians', nameUk: 'Пішоходи', category: 'Попереджувальні', description: 'Попереджає про можливу присутність пішоходів.', imagePath: null },
  { classId: 28, nameEn: 'Children crossing', nameUk: 'Діти', category: 'Попереджувальні', description: 'Попереджає про можливу появу дітей на дорозі.', imagePath: null },
  { classId: 29, nameEn: 'Bicycles crossing', nameUk: 'Велосипедисти', category: 'Попереджувальні', description: 'Попереджає про можливу появу велосипедистів.', imagePath: null },
  { classId: 30, nameEn: 'Beware of ice/snow', nameUk: 'Ожеледиця або сніг', category: 'Попереджувальні', description: 'Попереджає про можливу ожеледицю чи сніг на дорозі.', imagePath: null },
  { classId: 31, nameEn: 'Wild animals crossing', nameUk: 'Дикі тварини', category: 'Попереджувальні', description: 'Попереджає про можливу появу диких тварин на дорозі.', imagePath: null },
  { classId: 32, nameEn: 'End of all speed and passing limits', nameUk: 'Кінець усіх обмежень швидкості та обгону', category: 'Скасування обмежень', description: 'Позначає завершення встановлених обмежень швидкості та обгону.', imagePath: null },
  { classId: 33, nameEn: 'Turn right ahead', nameUk: 'Рух праворуч', category: 'Приписувальні', description: 'Вказує напрямок руху праворуч.', imagePath: null },
  { classId: 34, nameEn: 'Turn left ahead', nameUk: 'Рух ліворуч', category: 'Приписувальні', description: 'Вказує напрямок руху ліворуч.', imagePath: null },
  { classId: 35, nameEn: 'Ahead only', nameUk: 'Рух прямо', category: 'Приписувальні', description: 'Вказує рух лише прямо.', imagePath: null },
  { classId: 36, nameEn: 'Go straight or right', nameUk: 'Рух прямо або праворуч', category: 'Приписувальні', description: 'Вказує дозволені напрямки руху: прямо або праворуч.', imagePath: null },
  { classId: 37, nameEn: 'Go straight or left', nameUk: 'Рух прямо або ліворуч', category: 'Приписувальні', description: 'Вказує дозволені напрямки руху: прямо або ліворуч.', imagePath: null },
  { classId: 38, nameEn: 'Keep right', nameUk: 'Об’їзд перешкоди праворуч', category: 'Приписувальні', description: 'Вказує об’їзд перешкоди з правого боку.', imagePath: null },
  { classId: 39, nameEn: 'Keep left', nameUk: 'Об’їзд перешкоди ліворуч', category: 'Приписувальні', description: 'Вказує об’їзд перешкоди з лівого боку.', imagePath: null },
  { classId: 40, nameEn: 'Roundabout mandatory', nameUk: 'Круговий рух', category: 'Приписувальні', description: 'Позначає рух через перехрестя з круговим рухом.', imagePath: null },
  { classId: 41, nameEn: 'End of no passing', nameUk: 'Кінець заборони обгону', category: 'Скасування обмежень', description: 'Позначає завершення заборони обгону.', imagePath: null },
  { classId: 42, nameEn: 'End of no passing by vehicles over 3.5 metric tons', nameUk: 'Кінець заборони обгону вантажним транспортом', category: 'Скасування обмежень', description: 'Позначає завершення заборони обгону для транспортних засобів масою понад 3,5 т.', imagePath: null },
]

export const signCategories: SignCategory[] = [
  'Обмеження швидкості',
  'Знаки пріоритету',
  'Заборонні',
  'Попереджувальні',
  'Приписувальні',
  'Скасування обмежень',
]

export function validateSignCatalog(signs: readonly SignMetadata[] = signCatalog): void {
  if (signs.length !== 43) throw new Error(`Очікується 43 класи знаків, отримано ${signs.length}.`)

  const ids = signs.map(({ classId }) => classId)
  if (new Set(ids).size !== 43) throw new Error('Ідентифікатори класів знаків мають бути унікальними.')
  if (ids.some((id) => !Number.isInteger(id) || id < 0 || id > 42)) {
    throw new Error('Ідентифікатори класів знаків мають бути цілими числами від 0 до 42.')
  }
}

export interface SignFilters {
  query?: string
  category?: SignCategory | 'Усі категорії'
  sort?: 'id' | 'name'
}

export function filterSigns(signs: readonly SignMetadata[], filters: SignFilters = {}): SignMetadata[] {
  const normalizedQuery = filters.query?.trim().toLocaleLowerCase('uk') ?? ''
  const matching = signs.filter((sign) => {
    const matchesQuery = !normalizedQuery
      || `${sign.nameUk} ${sign.nameEn} ${sign.classId}`.toLocaleLowerCase('uk').includes(normalizedQuery)
    const matchesCategory = !filters.category
      || filters.category === 'Усі категорії'
      || sign.category === filters.category
    return matchesQuery && matchesCategory
  })

  return matching.sort((left, right) => filters.sort === 'name'
    ? left.nameUk.localeCompare(right.nameUk, 'uk')
    : left.classId - right.classId)
}

validateSignCatalog()
