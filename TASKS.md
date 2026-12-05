# DriveSmartAI — план робіт

Позначення: `[ ]` не виконано, `[-]` у роботі, `[x]` виконано.

## Етап 0. Планування та базові правила

- [x] Зафіксувати межі MVP: один знак, 43 класи, без detection/video.
- [x] Описати вимоги, архітектуру та правила агента.
- [ ] Узгодити формат версій моделей і preprocessing contract.
- [ ] Узгодити політику зберігання зображень і retention.

## Етап 1. Підготовка даних

- [x] Додати reproducible спосіб отримання GTSRB без коміту датасету.
- [-] Перевірити структуру, пошкоджені файли та розподіл 43 класів.
- [-] Зафіксувати train/validation/test split.
- [x] Реалізувати спільний preprocessing і class mapping.
- [x] Додати тести відсутності data leakage.

## Етап 2. Власна CNN

- [ ] Реалізувати конфігуровану архітектуру власної CNN.
- [ ] Додати train/validation loop, checkpoints і seed.
- [ ] Додати логування loss та метрик.
- [ ] Провести baseline-експеримент.
- [ ] Оцінити accuracy, precision, recall, macro-F1 і confusion matrix.
- [ ] Зберегти конфігурацію та фактичні результати експерименту.

## Етап 3. MobileNetV3

- [ ] Підготувати MobileNetV3 для 43 класів.
- [ ] Реалізувати transfer learning і fine-tuning stages.
- [ ] Провести експерименти з документованими параметрами.
- [ ] Порівняти модель з CNN на однаковому test split.
- [ ] Зафіксувати фактичні метрики, latency та розмір артефакту.

## Етап 4. ONNX та inference contract

- [x] Експортувати затверджену Custom CNN у ONNX.
- [ ] Експортувати затверджену MobileNetV3 у ONNX.
- [x] Додати parity-перевірку PyTorch Custom CNN проти ONNX Runtime.
- [x] Описати input shape, normalization, labels і output semantics для Custom CNN.
- [ ] Перевірити checksum та version metadata.

## Етап 5. Backend

- [x] Створити Spring Boot/Maven skeleton на Java 21 LTS.
- [x] Додати ONNX Runtime Java CPU inference для Custom CNN.
- [x] Реалізувати `POST /api/predict` із валідацією зображень і top-3.
- [ ] Додати конфігурацію профілів і секретів без hardcode.
- [ ] Реалізувати ONNX Runtime adapter і model registry.
- [ ] Реалізувати `POST /api/v1/recognitions` з валідацією.
- [ ] Реалізувати каталог, history, tests, progress і comparison API.
- [x] Додати Google Identity Services ID-token login, серверну перевірку та authorization rules.
- [x] Додати явне Google account linking для наявного локального профілю.
- [ ] Додати MySQL schema/migrations та repository tests.
- [ ] Додати unit, integration і API contract tests.
- [x] Додати MySQL/JPA/Flyway schema для users і prediction_history.
- [x] Додати Spring Security, BCrypt і JWT register/login/me.
- [x] Додати персональну історію та ізоляцію записів за поточним JWT.

## Етап 6. Frontend/PWA

- [x] Створити React + TypeScript + Vite skeleton.
- [x] Налаштувати Material UI theme та responsive layout.
- [x] Додати темну/світлу Midnight Intelligence theme, ThemeToggle та localStorage persistence.
- [x] Додати єдиний адаптивний header, mobile drawer і footer.
- [x] Додати redesign головної сторінки з честним демо-прикладом розпізнавання.
- [x] Додати захищений `/dashboard` на наявних profile/history/local training даних.
- [x] Додати публічний `/ai-lab` із лише доступними ML-характеристиками.
- [x] Реалізувати upload flow і client-side validation для JPEG/PNG до 5 МБ.
- [x] Реалізувати сторінку розпізнавання з preview, loading/error/success states і top-3.
- [x] Реалізувати каталог 43 класів, деталі знака та гостьовий навчальний режим із локальною статистикою.
- [ ] Реалізувати серверні history, progress і comparison pages.
- [x] Додати email/password та Google auth flow зі станами loading/error/configuration.
- [x] Додати Google account linking у профілі через чинний JWT.
- [x] Додати реєстрацію, login, auth context, logout і захищені profile/history маршрути.
- [ ] Додати manifest, service worker та installability checks.
- [-] Додати component та integration tests для розпізнавання.

## Етап 7. Інтеграція та якість

- [-] Перевірити повний сценарій: photo → API → ONNX → result.
- [x] Перевірити помилки великих/невалідних файлів у Frontend.
- [ ] Перевірити ізоляцію історії та прогресу різних користувачів.
- [ ] Перевірити доступність клавіатурою та mobile layout.
- [x] Додати тести mapping, каталогу, генерації/оцінювання тесту, localStorage та нових маршрутів.
- [x] Додати backend/frontend тести Google verifier, login, account linking і session API contracts.
- [ ] Додати performance smoke test для inference.
- [ ] Оновити документацію фактичними результатами без вигадування метрик.

## Етап 8. Підготовка курсової

- [ ] Описати методику, архітектуру та preprocessing.
- [ ] Описати експерименти й обмеження.
- [ ] Додати порівняльні таблиці лише з відтворюваними даними.
- [ ] Підготувати демонстраційний сценарій.
- [ ] Перевірити ліцензії датасету, бібліотек і ресурсів каталогу.
