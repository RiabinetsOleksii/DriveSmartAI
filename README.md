# DriveSmartAI

DriveSmartAI — кросплатформений PWA-застосунок для класифікації дорожніх знаків на фотографіях. Проєкт розробляється в межах курсової роботи «Розробка моделей машинного навчання для задач розпізнавання образів».

## Мета

Розробити та порівняти дві моделі класифікації на датасеті GTSRB із 43 класами:

- власну CNN;
- донавчену MobileNetV3.

Підготовлені моделі експортуються в ONNX та використовуються backend-ом через ONNX Runtime Java.

## Планований стек

| Частина | Технології |
|---|---|
| Backend | Java 21 LTS, Spring Boot, Maven, ONNX Runtime Java |
| Frontend | React, TypeScript, Vite, Material UI, PWA |
| ML | Python 3.11, PyTorch |
| Дані | GTSRB |
| Зберігання | MySQL |
| Авторизація | Google OAuth 2.0 |

## Функції

- класифікація одного знака із завантаженого фото або камери;
- назва, впевненість, top-3 прогнози та пояснення;
- каталог 43 дорожніх знаків;
- навчальні тести;
- локальна історія навчальних спроб у браузері;
- Google-авторизація;
- історія розпізнавань і прогрес;
- порівняння ML-моделей за фактичними експериментами;
- адаптивний PWA-інтерфейс.

YOLO, відео та детекція кількох знаків не входять до початкового обсягу.

## Структура репозиторію

```text
.
├── backend/       # Spring Boot backend (GET /api/health)
├── datasets/      # Локальні дані; не комітяться
├── docs/          # Деталі експериментів та технічні матеріали
├── frontend/      # React + TypeScript frontend skeleton
├── ml-training/   # PyTorch data preparation and future training scripts
├── AGENTS.md
├── ARCHITECTURE.md
├── PROJECT_SPEC.md
├── TASKS.md
├── README.md
└── .gitignore
```

## Поточний стан

Реалізовано мінімальний Spring Boot backend із `GET /api/health`, React + TypeScript frontend skeleton із health API integration та ML-модуль підготовки і навчання GTSRB.

Для фінального checkpoint Custom CNN додано ONNX-експорт, ONNX Runtime parity-перевірку
CPU та JSON metadata та Java inference. Також реалізовано реєстрацію, BCrypt-паролі,
JWT авторизацію та персональну історію розпізнавань у MySQL.

## Документація

- [Технічне завдання](./PROJECT_SPEC.md)
- [Архітектура та API](./ARCHITECTURE.md)
- [План робіт](./TASKS.md)
- [Правила для AI-агента та розробників](./AGENTS.md)
- [Інструкції ML-модуля](./ml-training/README.md)

## Експорт фінальної Custom CNN

Команди виконуються в PowerShell із кореня репозиторію:

```powershell
py -3.11 -m pip install -r ml-training\requirements.txt
py -3.11 -m pip install -e .\ml-training
Set-Location .\ml-training
py -3.11 -m pytest
py -3.11 -m drivesmart_ml.cli export-cnn-onnx --checkpoint outputs\custom-cnn\best_cnn.pth --output outputs\custom-cnn\best_cnn.onnx --parity-tensors 4 --seed 42
```

## Запуск Backend із ONNX inference

Команди виконуються з `C:\Projects\DriveSmartAI\backend`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
Invoke-RestMethod -Uri "http://localhost:8080/api/health" -Method Get
```

Застосунок завантажує ONNX-модель один раз при старті. За замовчуванням
використовується локальний шлях
`..\ml-training\outputs\custom-cnn\best_cnn.onnx`.

Для іншого розташування можна задати environment variable:

```powershell
$env:DRIVESMART_ONNX_MODEL_PATH = "C:\models\drivesmart\best_cnn.onnx"
$env:DRIVESMART_ONNX_MODEL_SHA256 = "<SHA-256 ONNX-моделі>"
.\mvnw.cmd spring-boot:run
```

Перевірка розпізнавання локального GTSRB-зображення:

```powershell
curl.exe -s -F "file=@src\test\resources\gtsrb-00000.png;type=image/png" http://localhost:8080/api/predict
```

## Запуск Frontend

Команди виконуються з кореня репозиторію:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Frontend доступний на `http://localhost:5173`. Vite проксує запити `/api`
до Spring Boot на `http://localhost:8080`, тому окремі налаштування CORS не потрібні.

## Використання розпізнавання

1. Запустіть Backend і Frontend.
2. Відкрийте `http://localhost:5173/recognition`.
3. Перетягніть JPEG або PNG-файл у зону завантаження або натисніть її для вибору файла.
4. Підтвердіть назву та розмір файла, натисніть «Розпізнати знак».
5. На екрані з’являться назва класу, confidence, ID класу та top-3 передбачення.

Підтримуються лише JPEG і PNG розміром до 5 МБ включно. Модель призначена для
класифікації одного дорожнього знака на зображенні.

## Каталог і тренування

Гостьові сторінки доступні за адресами `/catalog` і `/tests`. Каталог містить усі 43 класи з ID, англійською та українською назвами, категоріями, пошуком, фільтром і детальною сторінкою. Англійські назви перевіряються проти Backend і ML class mapping. Перевірених локальних ілюстрацій у Frontend немає, тому замість зображень показано нейтральні placeholders.

На `/tests` можна пройти тест із 5, 10 або 20 неповторюваних питань. Після відповіді показується пояснення, а в кінці — оцінка й розбір. Останні 20 спроб зберігаються у localStorage цього браузера; дані не передаються до MySQL і не змішуються з історією розпізнавань. Кнопка «Перевірити знання» на сторінці знака запускає тест із питанням про цей клас.

Перевірка каталогу та навчання разом із чинними Frontend тестами:

```powershell
Set-Location C:\Projects\DriveSmartAI\frontend
npm test
npm run build
npm run lint
```

Для ручної перевірки запустіть Backend і Frontend за інструкціями вище, відкрийте `/catalog`, пошукайте клас (наприклад, «поворот»), відкрийте деталі й почніть тренування. Після завершення оновіть `/tests` і переконайтеся, що локальна статистика залишилась.

## Новий інтерфейс та маршрути

Frontend використовує централізовану Material UI тему у стилі Midnight Intelligence:

- темна тема за замовчуванням і повноцінна світла тема;
- перемикач теми зберігає вибір у `localStorage`;
- єдиний адаптивний header, mobile drawer і footer;
- головна сторінка з демо-панеллю розпізнавання;
- `/dashboard` — захищене персональне зведення активності;
- `/ai-lab` — публічна сторінка підтверджених методичних даних ML-модуля;
- адаптивні `/catalog`, `/tests`, `/history`, `/profile`, `/login` і `/register`.

Публічна AI Lab сторінка показує лише метрики або характеристики, доступні в поточних артефактах репозиторію. Тестові accuracy, Macro F1, кількість параметрів або latency не вигадуються, якщо звіти навчання й оцінювання відсутні.

## MySQL і JWT

Backend не запускається для production-подібного режиму без `DRIVESMART_JWT_SECRET`
(мінімум 32 байти). Секрет і пароль БД задаються лише через environment variables.
JWT зберігається у `sessionStorage` frontend; це навчальний MVP, а не production-ready
рішення: XSS може викрасти токен. Для production потрібне безпечніше розміщення токена
та додаткові захисти.

### Варіант 1: Docker Compose

Docker необов'язковий для репозиторію, але зручно для локальної перевірки:

```powershell
Set-Location C:\Projects\DriveSmartAI
docker compose up -d mysql
```

Запуск Backend із секретами у поточній PowerShell-сесії:

```powershell
$env:DRIVESMART_DB_PASSWORD = "drivesmart-local"
$env:DRIVESMART_JWT_SECRET = "local-development-secret-at-least-32-characters"
$env:DRIVESMART_JWT_EXPIRATION_MS = "86400000"
Set-Location C:\Projects\DriveSmartAI\backend
.\mvnw.cmd spring-boot:run
```

Flyway автоматично створює таблиці `users` та `prediction_history` при старті.

### Варіант 2: локальний MySQL 8.x без Docker

Створіть базу і користувача в MySQL Workbench або `mysql` CLI:

```sql
CREATE DATABASE drivesmart CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'drivesmart'@'localhost' IDENTIFIED BY 'replace-with-local-password';
GRANT ALL PRIVILEGES ON drivesmart.* TO 'drivesmart'@'localhost';
FLUSH PRIVILEGES;
```

Потім задайте змінні у PowerShell і запустіть Backend:

```powershell
$env:DRIVESMART_DB_URL = "jdbc:mysql://localhost:3306/drivesmart?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DRIVESMART_DB_USERNAME = "drivesmart"
$env:DRIVESMART_DB_PASSWORD = "replace-with-local-password"
$env:DRIVESMART_JWT_SECRET = "local-development-secret-at-least-32-characters"
$env:DRIVESMART_JWT_EXPIRATION_MS = "86400000"
Set-Location C:\Projects\DriveSmartAI\backend
.\mvnw.cmd spring-boot:run
```

## REST API авторизації та історії

| Метод | Endpoint | Доступ |
|---|---|---|
| POST | `/api/auth/register` | Guest |
| POST | `/api/auth/login` | Guest |
| POST | `/api/auth/google` | Guest; verified Google ID Token |
| POST | `/api/auth/google/link` | Current JWT; verified Google ID Token |
| GET | `/api/auth/me` | JWT |
| POST | `/api/predict` | Guest або JWT |
| GET | `/api/history?page=0&size=20` | Власник JWT |
| GET | `/api/history/profile` | Власник JWT |
| DELETE | `/api/history/{id}` | Власник JWT |

Після успішного розпізнавання авторизований користувач отримує поля `historySaved`
та `historySaveError`. Гість завжди отримує стандартний контракт прогнозу й не може
передати або вибрати інший `userId`: користувач визначається лише через Spring Security
Context.

### Google Sign-In та підключення акаунта

Frontend використовує офіційний [Google Identity Services button](https://developers.google.com/identity/gsi/web/guides/display-button)
у callback flow. Він надсилає короткоживучий Google ID Token у тілі
`POST /api/auth/google`; backend перевіряє підпис, `aud`, `iss`, `exp`, непорожній
`sub` та `email_verified=true` через Google `GoogleIdTokenVerifier`, після чого
видає окремий JWT DriveSmartAI. Google ID Token не зберігається у браузері й не
передається в URL. Власник Google identity визначається за стабільним `sub`.

Якщо підтверджений Google email уже належить локальному акаунту, автоматичного
об'єднання немає. Спочатку увійдіть через email і пароль, а потім на `/profile`
підключіть Google: endpoint вимагає чинний JWT і точний збіг підтверджених email.
Зв'язок має унікальний DB constraint; локальний пароль та історія користувача
зберігаються. Відповідь `/api/auth/me` показує лише `passwordLoginEnabled` і
`googleConnected`, ніколи не Google `sub`.

Потрібні два значення з одного Google OAuth Web Client:

- Backend: `DRIVESMART_GOOGLE_CLIENT_ID` у середовищі Spring Boot.
- Frontend: `VITE_GOOGLE_CLIENT_ID` у `frontend/.env` перед запуском Vite.

Їхні порожні зразки є у кореневому `.env.example` та
[`frontend/.env.example`](./frontend/.env.example). Client ID є публічним
ідентифікатором клієнта, а не секретом. Google Client Secret для цього GIS
ID-token flow не потрібен; не додавайте його. За відсутності Client ID backend
продовжує підтримувати локальну авторизацію, API Google-входу повертає
`503 GOOGLE_AUTH_NOT_CONFIGURED`, а Frontend показує стан «Google-вхід не
налаштовано» замість несправжньої кнопки.

Налаштування Google Cloud Console:

1. Створіть/виберіть проєкт на [Google Cloud Console](https://console.cloud.google.com/).
2. Налаштуйте Google Auth Platform, назву DriveSmartAI та Audience; у режимі
   Testing додайте тестові Google-акаунти.
3. Створіть OAuth Client ID типу **Web application**.
4. Додайте Authorized JavaScript origins `http://localhost:5173` та, якщо
   розробник відкриває сайт за цією адресою, `http://127.0.0.1:5173`.
   Для deployment додайте точний HTTPS origin сайту.
5. Не додавайте redirect URI: застосунок використовує GIS JavaScript callback,
   а не redirect flow.
6. Скопіюйте Client ID у відповідні environment variables, перезапустіть
   backend і frontend. Не зберігайте значення локального `.env` у Git.

У локальному PowerShell задайте Backend variable до запуску:

```powershell
$env:DRIVESMART_GOOGLE_CLIENT_ID = "your-web-client-id.apps.googleusercontent.com"
```

Для Frontend створіть `frontend/.env` зі значенням:

```dotenv
VITE_GOOGLE_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
```

Потім перезапустіть `npm run dev`. Flyway V2 додає nullable `google_sub` з
унікальним індексом і дозволяє NULL у `password_hash`; вже наявна V1 не
редагується. Тести використовують контрольований verifier і H2, не реальний
Google акаунт чи production MySQL.

Це не завершений production security audit. Google зазначає, що
`email_verified=true` не завжди доводить поточний контроль сторонньої поштової
скриньки, якщо це не Gmail або Workspace account з `hd`; застосунок не виконує
автоматичне прив'язування до наявних акаунтів. Production вимагає HTTPS,
належного consent-screen налаштування, коректного origin, rate limiting та
окремого security review.

## Перевірка всієї системи

Запустіть Backend у першому вікні PowerShell:

```powershell
Set-Location C:\Projects\DriveSmartAI\backend
.\mvnw.cmd spring-boot:run
```

Запустіть Frontend у другому вікні:

```powershell
Set-Location C:\Projects\DriveSmartAI\frontend
npm run dev
```

Перевірте health і реальне розпізнавання тестового зображення:

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/health" -Method Get
curl.exe -s -F "file=@C:\Projects\DriveSmartAI\backend\src\test\resources\gtsrb-00000.png;type=image/png" http://localhost:8080/api/predict
```

## Принципи

- ML-результати публікуються лише після реального відтворюваного експерименту.
- Дані, моделі та секрети не зберігаються в Git.
- MVP обмежений класифікацією одного знака.
- Якість, безпека, тестованість і відтворюваність важливіші за додавання зайвих технологій.
