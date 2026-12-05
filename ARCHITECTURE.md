# DriveSmartAI — архітектура

## 1. Архітектурний стиль

Проєкт поділяється на три логічні частини в одному репозиторії:

```text
frontend (PWA) -> backend (REST API, auth, persistence, inference) -> MySQL
                                      |
                                      +-> ONNX Runtime Java -> ONNX model artifacts
ml-training (experiments, training, evaluation) ----------------^
```

ML-навчання відбувається окремо від runtime backend. Backend не навчає моделі: він завантажує затверджений ONNX-артефакт і виконує інференс.

## 2. Компоненти

### `frontend/`

React + TypeScript + Vite + Material UI + PWA tooling.

- **App shell:** маршрутизація, layout, тема, адаптивна навігація.
- **Recognition UI:** вибір файлу, камера, preview, валідація, стани запиту.
- **Results:** основний прогноз, top-3, confidence, пояснення.
- **Catalog:** довідник 43 класів із пошуком, категоріями, сортуванням і деталями класу.
- **Tests:** гостьовий навчальний тест, підрахунок відповіді та локальна історія результатів.
- **History/Progress:** дані авторизованого користувача.
- **Model comparison:** таблиці та графіки фактичних метрик.
- **API client:** типізовані HTTP-запити й обробка помилок.

### `backend/`

Java 21 LTS + Spring Boot + Maven (поточна конфігурація `backend/pom.xml`).

- **Web/API layer:** REST controllers, DTO, validation, error responses.
- **Application layer:** use cases розпізнавання, каталогу, тестів, історії та порівняння.
- **Inference adapter:** preprocessing, ONNX Runtime Java session, output mapping, top-k.
- **Model registry:** конфігурація активних моделей, версій і preprocessing contract.
- **Security:** Spring Security, BCrypt, JWT stateless authentication, серверна Google ID Token verification та authorization rules.
- **Persistence:** JPA/Repositories для користувачів, результатів, тестів і прогресу.
- **Infrastructure:** MySQL, migrations, logging, configuration profiles.

Рекомендована внутрішня структура: `controller -> service/use case -> repository/adapter`; controller не містить ML або SQL-логіки.

### `ml-training/`

Python 3.11 + PyTorch.

- підготовка та аудит GTSRB;
- спільний preprocessing і class mapping;
- реалізація власної CNN;
- transfer learning/fine-tuning MobileNetV3;
- train/evaluate scripts;
- збереження checkpoints;
- експорт у ONNX;
- звіти експериментів і перевірка parity PyTorch/ONNX.

### `datasets/`

Локальне або зовнішнє розташування GTSRB та похідних індексів. Дані не комітяться; у Git дозволяються лише README/маніфести метаданих за потреби.

### `docs/`

Деталі експериментів, preprocessing contract, API приклади, рішення та інструкції відтворення. Фактичні ML-результати додаються тільки після запуску експериментів.

## 3. Потік розпізнавання

1. Користувач завантажує файл або робить фото у PWA.
2. Frontend перевіряє розширення/MIME/розмір і надсилає `multipart/form-data`.
3. Backend перевіряє файл повторно та нормалізує зображення відповідно до contract моделі.
4. Inference adapter виконує ONNX Runtime inference.
5. Output mapper перетворює logits/probabilities на class IDs, назви та top-3.
6. Backend повертає типізований JSON і, за наявності користувача, зберігає metadata результату.
7. Frontend показує результат або структуровану помилку.

## 4. Плановані API

Базовий префікс: `/api/v1`.

| Метод | Endpoint | Призначення |
|---|---|---|
| `POST` | `/recognitions` | Класифікувати одне зображення |
| `GET` | `/recognitions/{id}` | Отримати збережений результат |
| `GET` | `/recognitions/history` | Історія поточного користувача |
| `GET` | `/signs` | Каталог із фільтрами/пагінацією |
| `GET` | `/signs/{classId}` | Деталі класу знака |
| `GET` | `/tests` | Отримати доступні тести |
| `POST` | `/tests/{testId}/attempts` | Завершити спробу тесту |
| `GET` | `/progress` | Прогрес поточного користувача |
| `GET` | `/models/comparison` | Фактичні метрики моделей |
| `GET` | `/auth/me` | Поточний користувач |
| `POST` | `/auth/logout` | Завершити сесію |

### Контракт `POST /recognitions`

Request: `multipart/form-data`, поле `image`, опційне поле `modelVersion`.

Response shape:

```json
{
  "recognitionId": "uuid",
  "model": {"name": "custom-cnn", "version": "version-id"},
  "prediction": {
    "classId": 14,
    "name": "Class name",
    "confidence": 0.0
  },
  "top3": [
    {"classId": 14, "name": "Class name", "confidence": 0.0}
  ],
  "explanation": {
    "summary": "Explanation based on the returned classification.",
    "limitations": ["Single-sign classification only."]
  },
  "processingTimeMs": 0
}
```

Числові значення у прикладі є заповнювачами контракту, а не результатами експерименту.

## 5. Дані та зберігання

Поточні сутності MySQL:

- `users` — email, display name, nullable password hash і nullable унікальний Google subject;
- `recognitions` — metadata запиту, модель, час і головний прогноз;
- `recognition_predictions` — top-k передбачення;
- `signs` — 43 класи каталогу;
- `tests`, `test_questions`, `test_attempts` — навчальні тести;
- `model_versions`, `model_metrics` — registry і виміряні метрики.

Оригінальне зображення за замовчуванням не зберігається. Якщо політика зміниться, потрібні окремі правила retention, доступу та видалення.

Каталог і тестування реалізовані у Frontend без нового API або таблиць MySQL. Навчальна історія зберігається окремо у `localStorage` браузера (останні 20 спроб) і не є синхронізованим прогресом облікового запису. Назви класів у каталозі мають збігатися з Backend/ML mapping; перевірку відповідності виконує Frontend test suite.

## 6. Безпека та межі відповідальності

- GIS Web Client ID надходить через `VITE_GOOGLE_CLIENT_ID` на Frontend і
  `DRIVESMART_GOOGLE_CLIENT_ID` на Backend; для ID-token callback flow Google
  Client Secret не потрібен.
- `POST /api/auth/google` приймає тільки Google credential. Backend перевіряє
  підпис, audience, issuer і строк дії через `GoogleIdTokenVerifier`, вимагає
  `sub`, verified email, а потім видає власний DriveSmartAI JWT.
- `POST /api/auth/google/link` вимагає поточний DriveSmartAI JWT та Google
  credential з тим самим verified email. Автоматичного зв'язування за email
  немає; унікальний DB constraint на `google_sub` запобігає дублікатам і
  конкурентному прив'язуванню.
- Порожній Google Client ID не блокує запуск backend або локальний email/password
  login; Google endpoints повертають чіткий стан конфігурації.
- Backend не довіряє MIME, назві файлу або class ID із клієнта.
- Користувач має доступ лише до власної історії та прогресу.
- Google ID Token не записується в логи, URL або browser storage. API-відповідь
  повертає лише `googleConnected`, без самого Google `sub`.
- Логи не містять OAuth токенів, cookies, персональних даних і binary image content.
- Google попереджає, що `email_verified=true` для сторонньої пошти без Workspace
  `hd` не обов'язково підтверджує її поточне володіння; застосунок не використовує
  такий збіг для автоматичного зв'язування акаунтів.
- ONNX-файли проходять перевірку checksum/version перед активацією.
- CORS, CSRF/session policy, rate limiting і file limits визначаються до production.

### Реалізований auth API

| Метод | Endpoint | Доступ і поведінка |
|---|---|---|
| `POST` | `/api/auth/register` | Guest; email/password |
| `POST` | `/api/auth/login` | Guest; email/password |
| `POST` | `/api/auth/google` | Guest; Google ID Token → DriveSmartAI JWT |
| `POST` | `/api/auth/google/link` | JWT; прив'язує Google identity до того самого email |
| `GET` | `/api/auth/me` | JWT; повертає `passwordLoginEnabled` і `googleConnected` |

Flyway V2 додає nullable `users.google_sub` з unique index і робить
`users.password_hash` nullable; V1 залишається незмінною. Google-only акаунти
не можуть пройти password login, а існуючі акаунти зберігають свій user ID та
історію після явного linking.

## 7. Версіонування ML-артефактів

Кожна модель має ідентифікатор, commit/config reference, список класів, preprocessing contract, ONNX opset, метрики та checksum. Backend активує тільки повний і перевірений запис registry.
