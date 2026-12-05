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
  { classId: 0, nameEn: 'Speed limit (20km/h)', nameUk: 'Обмеження швидкості 20 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 20 км/год.', imagePath: '/signs/00.png' },
  { classId: 1, nameEn: 'Speed limit (30km/h)', nameUk: 'Обмеження швидкості 30 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 30 км/год.', imagePath: '/signs/01.png' },
  { classId: 2, nameEn: 'Speed limit (50km/h)', nameUk: 'Обмеження швидкості 50 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 50 км/год.', imagePath: '/signs/02.png' },
  { classId: 3, nameEn: 'Speed limit (60km/h)', nameUk: 'Обмеження швидкості 60 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 60 км/год.', imagePath: '/signs/03.png' },
  { classId: 4, nameEn: 'Speed limit (70km/h)', nameUk: 'Обмеження швидкості 70 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 70 км/год.', imagePath: '/signs/04.png' },
  { classId: 5, nameEn: 'Speed limit (80km/h)', nameUk: 'Обмеження швидкості 80 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 80 км/год.', imagePath: '/signs/05.png' },
  { classId: 6, nameEn: 'End of speed limit (80km/h)', nameUk: 'Кінець обмеження швидкості 80 км/год', category: 'Скасування обмежень', description: 'Позначає завершення обмеження швидкості 80 км/год.', imagePath: '/signs/06.png' },
  { classId: 7, nameEn: 'Speed limit (100km/h)', nameUk: 'Обмеження швидкості 100 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 100 км/год.', imagePath: '/signs/07.png' },
  { classId: 8, nameEn: 'Speed limit (120km/h)', nameUk: 'Обмеження швидкості 120 км/год', category: 'Обмеження швидкості', description: 'Вказує максимальну швидкість 120 км/год.', imagePath: '/signs/08.png' },
  { classId: 9, nameEn: 'No passing', nameUk: 'Обгін заборонено', category: 'Заборонні', description: 'Позначає заборону обгону інших транспортних засобів.', imagePath: '/signs/09.png' },
  { classId: 10, nameEn: 'No passing for vehicles over 3.5 metric tons', nameUk: 'Обгін вантажним транспортом заборонено', category: 'Заборонні', description: 'Позначає заборону обгону для транспортних засобів масою понад 3,5 т.', imagePath: '/signs/10.png' },
  { classId: 11, nameEn: 'Right-of-way at the next intersection', nameUk: 'Перевага на наступному перехресті', category: 'Знаки пріоритету', description: 'Позначає перевагу проїзду на наступному перехресті.', imagePath: '/signs/11.png' },
  { classId: 12, nameEn: 'Priority road', nameUk: 'Головна дорога', category: 'Знаки пріоритету', description: 'Позначає дорогу з пріоритетом на перехрестях.', imagePath: '/signs/12.png' },
  { classId: 13, nameEn: 'Yield', nameUk: 'Дати дорогу', category: 'Знаки пріоритету', description: 'Вимагає надати перевагу транспортним засобам на дорозі, що перетинається.', imagePath: '/signs/13.png' },
  { classId: 14, nameEn: 'Stop', nameUk: 'Проїзд без зупинки заборонено (STOP)', category: 'Знаки пріоритету', description: 'Позначає необхідність зупинки перед продовженням руху.', imagePath: '/signs/14.png' },
  { classId: 15, nameEn: 'No vehicles', nameUk: 'Рух транспортних засобів заборонено', category: 'Заборонні', description: 'Позначає заборону руху транспортних засобів.', imagePath: '/signs/15.png' },
  { classId: 16, nameEn: 'Vehicles over 3.5 metric tons prohibited', nameUk: 'Рух вантажного транспорту заборонено', category: 'Заборонні', description: 'Позначає заборону руху транспортних засобів масою понад 3,5 т.', imagePath: '/signs/16.png' },
  { classId: 17, nameEn: 'No entry', nameUk: 'В’їзд заборонено', category: 'Заборонні', description: 'Позначає заборону в’їзду транспортних засобів.', imagePath: '/signs/17.png' },
  { classId: 18, nameEn: 'General caution', nameUk: 'Інша небезпека', category: 'Попереджувальні', description: 'Попереджає про загальну небезпеку на дорозі.', imagePath: '/signs/18.png' },
  { classId: 19, nameEn: 'Dangerous curve to the left', nameUk: 'Небезпечний лівий поворот', category: 'Попереджувальні', description: 'Попереджає про небезпечний поворот ліворуч.', imagePath: '/signs/19.png' },
  { classId: 20, nameEn: 'Dangerous curve to the right', nameUk: 'Небезпечний правий поворот', category: 'Попереджувальні', description: 'Попереджає про небезпечний поворот праворуч.', imagePath: '/signs/20.png' },
  { classId: 21, nameEn: 'Double curve', nameUk: 'Подвійний поворот', category: 'Попереджувальні', description: 'Попереджає про два послідовні повороти.', imagePath: '/signs/21.png' },
  { classId: 22, nameEn: 'Bumpy road', nameUk: 'Нерівна дорога', category: 'Попереджувальні', description: 'Попереджає про нерівності дорожнього покриття.', imagePath: '/signs/22.png' },
  { classId: 23, nameEn: 'Slippery road', nameUk: 'Слизька дорога', category: 'Попереджувальні', description: 'Попереджає про слизьку ділянку дороги.', imagePath: '/signs/23.png' },
  { classId: 24, nameEn: 'Road narrows on the right', nameUk: 'Звуження дороги праворуч', category: 'Попереджувальні', description: 'Попереджає про звуження проїзної частини з правого боку.', imagePath: '/signs/24.png' },
  { classId: 25, nameEn: 'Road work', nameUk: 'Дорожні роботи', category: 'Попереджувальні', description: 'Попереджає про ділянку проведення дорожніх робіт.', imagePath: '/signs/25.png' },
  { classId: 26, nameEn: 'Traffic signals', nameUk: 'Світлофорне регулювання', category: 'Попереджувальні', description: 'Попереджає про наближення до світлофорного регулювання.', imagePath: '/signs/26.png' },
  { classId: 27, nameEn: 'Pedestrians', nameUk: 'Пішоходи', category: 'Попереджувальні', description: 'Попереджає про можливу присутність пішоходів.', imagePath: '/signs/27.png' },
  { classId: 28, nameEn: 'Children crossing', nameUk: 'Діти', category: 'Попереджувальні', description: 'Попереджає про можливу появу дітей на дорозі.', imagePath: '/signs/28.png' },
  { classId: 29, nameEn: 'Bicycles crossing', nameUk: 'Велосипедисти', category: 'Попереджувальні', description: 'Попереджає про можливу появу велосипедистів.', imagePath: '/signs/29.png' },
  { classId: 30, nameEn: 'Beware of ice/snow', nameUk: 'Ожеледиця або сніг', category: 'Попереджувальні', description: 'Попереджає про можливу ожеледицю чи сніг на дорозі.', imagePath: '/signs/30.png' },
  { classId: 31, nameEn: 'Wild animals crossing', nameUk: 'Дикі тварини', category: 'Попереджувальні', description: 'Попереджає про можливу появу диких тварин на дорозі.', imagePath: '/signs/31.png' },
  { classId: 32, nameEn: 'End of all speed and passing limits', nameUk: 'Кінець усіх обмежень швидкості та обгону', category: 'Скасування обмежень', description: 'Позначає завершення встановлених обмежень швидкості та обгону.', imagePath: '/signs/32.png' },
  { classId: 33, nameEn: 'Turn right ahead', nameUk: 'Рух праворуч', category: 'Приписувальні', description: 'Вказує напрямок руху праворуч.', imagePath: '/signs/33.png' },
  { classId: 34, nameEn: 'Turn left ahead', nameUk: 'Рух ліворуч', category: 'Приписувальні', description: 'Вказує напрямок руху ліворуч.', imagePath: '/signs/34.png' },
  { classId: 35, nameEn: 'Ahead only', nameUk: 'Рух прямо', category: 'Приписувальні', description: 'Вказує рух лише прямо.', imagePath: '/signs/35.png' },
  { classId: 36, nameEn: 'Go straight or right', nameUk: 'Рух прямо або праворуч', category: 'Приписувальні', description: 'Вказує дозволені напрямки руху: прямо або праворуч.', imagePath: '/signs/36.png' },
  { classId: 37, nameEn: 'Go straight or left', nameUk: 'Рух прямо або ліворуч', category: 'Приписувальні', description: 'Вказує дозволені напрямки руху: прямо або ліворуч.', imagePath: '/signs/37.png' },
  { classId: 38, nameEn: 'Keep right', nameUk: 'Об’їзд перешкоди праворуч', category: 'Приписувальні', description: 'Вказує об’їзд перешкоди з правого боку.', imagePath: '/signs/38.png' },
  { classId: 39, nameEn: 'Keep left', nameUk: 'Об’їзд перешкоди ліворуч', category: 'Приписувальні', description: 'Вказує об’їзд перешкоди з лівого боку.', imagePath: '/signs/39.png' },
  { classId: 40, nameEn: 'Roundabout mandatory', nameUk: 'Круговий рух', category: 'Приписувальні', description: 'Позначає рух через перехрестя з круговим рухом.', imagePath: '/signs/40.png' },
  { classId: 41, nameEn: 'End of no passing', nameUk: 'Кінець заборони обгону', category: 'Скасування обмежень', description: 'Позначає завершення заборони обгону.', imagePath: '/signs/41.png' },
  { classId: 42, nameEn: 'End of no passing by vehicles over 3.5 metric tons', nameUk: 'Кінець заборони обгону вантажним транспортом', category: 'Скасування обмежень', description: 'Позначає завершення заборони обгону для транспортних засобів масою понад 3,5 т.', imagePath: '/signs/42.png' },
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
