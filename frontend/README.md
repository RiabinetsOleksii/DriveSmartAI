# DriveSmartAI Frontend

React + TypeScript + Vite інтерфейс для реального розпізнавання дорожніх знаків
через Spring Boot API.

## Запуск

```powershell
Set-Location C:\Projects\DriveSmartAI\frontend
npm install
npm run dev
```

Сайт доступний на `http://localhost:5173`. Для повної перевірки також запустіть
Spring Boot backend на `http://localhost:8080`.

## Перевірка

```powershell
npm run build
npm test
npm run lint
```

Vite проксує `/api` до backend-у, тому запит `POST /api/predict` надсилається
через `multipart/form-data` із полем `file` без ручного встановлення `Content-Type`.

Сторінка `/recognition` підтримує перетягування, вибір фото і popередній перегляд.
Допустимі формати: JPEG і PNG; максимальний розмір: 5 МБ.

## Google Sign-In

Вхід використовує офіційний Google Identity Services JavaScript button і
одноразово передає callback credential до `POST /api/auth/google`. Backend
перевіряє Google ID Token і повертає окремий DriveSmartAI JWT; у `sessionStorage`
зберігається лише JWT застосунку. Credential не пишеться в URL, storage або
console. Секрет Google Client не потрібен для цього flow.

Скопіюйте [`.env.example`](./.env.example) у `.env` і додайте Web Client ID:

```dotenv
VITE_GOOGLE_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
```

Якщо змінна відсутня, сторінки `/login` і `/register` показують повідомлення,
що Google-вхід не налаштовано; email/password форми залишаються доступними.
Для account linking профіль `/profile` додатково потребує Backend
`DRIVESMART_GOOGLE_CLIENT_ID`. Налаштуйте однаковий Web Client ID у Frontend і
Backend, додайте `http://localhost:5173` (та за потреби
`http://127.0.0.1:5173`) як Authorized JavaScript origins і перезапустіть обидва
процеси. Redirect URI для callback flow не потрібен.

Зв'язування з наявним email/password профілем не відбувається автоматично.
Спершу увійдіть звичайним способом; профіль приймає Google credential тільки
коли його verified email збігається з email сесії. Backend зберігає тільки
стабільний Google subject та повертає UI-прапорець `googleConnected`.

Тести `npm test` перевіряють API контракт обміну/прив'язування й обробку
одноразового credential без реального Google акаунта. Реальний Google-вхід
вимагає Client ID і тестового користувача, дозволеного в Google Auth Platform.

## Каталог і навчальний режим

- `/catalog` — каталог 43 класів, пошук українською/англійською, категорії, сортування й детальні сторінки `/catalog/:classId`.
- `/tests` — тест на 5, 10 або 20 питань, перевірка відповіді, пояснення та підсумковий розбір.
- Статистика зберігається локально у браузері (останні 20 спроб), окремо від історії розпізнавань та MySQL.
- Фото зберігаються лише локально у `public/signs/00.png`–`42.png`; PNG та `source-manifest.json` ігноруються Git, бо право повторно поширювати саме ці фотографії не підтверджене.
- На чистому clone папка `public/signs/` відсутня. Каталог і навчання працюють без неї: компонент показує нейтральну заглушку, а тестове питання автоматично переходить до текстового формату після невдалого завантаження ілюстрації.
- Джерело — [офіційний архів GTSRB](https://sid.erda.dk/public/archives/daaeac0d7ce1152aea9b61d9f1e19370/published-archive.html), автори архіву Stallkamp, Schlipsing, Salmen та Igel. Архів публічно надає training/test файли, але на сторінці не вказана ліцензія на повторне поширення фотографій. [Zenodo record 13741936](https://doi.org/10.5281/zenodo.13741936) позначений CC BY 4.0; його metadata перераховує N. Mehran et al. як creators і не підтверджує окремо, що вони мають права на оригінальні фото GTSRB. Тому ліцензію запису Zenodo не трактуємо як підтвердження прав на кожне фото. Рекомендоване цитування GTSRB: Stallkamp et al., IJCNN 2011.
- Експортер використовує лише `Training`, перевіряє 43 класи та анотації й не читає `Final_Test`. Для повторного експорту з кореня репозиторію виконайте `py -3.11 scripts\\export_sign_images.py`. Потрібен Python 3.11 і Pillow (вже є у `ml-training/requirements.txt`); оригінальний датасет не змінюється.
- `npm test` перевіряє mapping, каталог, тренування й localStorage без локального датасету та PNG. Якщо локальні зображення присутні, окремо перевірте їх командою `npm run test:sign-images`; ця команда навмисно помиляється, якщо експорти відсутні або неповні.
- Не додавайте PNG до Git без окремого підтвердження прав від відповідного правовласника. Для локальних картинок потрібен датасет GTSRB Training; для стандартного запуску, build і тестів він не потрібен.

### Що встановлено щодо прав на фотографії

- [Офіційний архів GTSRB](https://sid.erda.dk/public/archives/daaeac0d7ce1152aea9b61d9f1e19370/published-archive.html) називає набір офіційними training/test даними та розрізняє їх за призначенням: “The official training data (use this to train your model)” і “The official test dataset (use this to test your model)”. На сторінці архіву не вказано ліцензії чи окремого дозволу повторно публікувати фотографії.
- [Сторінка підтримувача benchmark](https://github.com/houbensebastian/GermanTrafficSignBenchmarks/blob/main/README.md) просить: “Please cite the following paper when using or referring to the GTSRB dataset”. Це вимога цитувати публікацію, але вона не містить явного дозволу на повторне поширення фотографій.
- [Zenodo record 13741936](https://zenodo.org/records/13741936) має `CC BY 4.0` у metadata і перелічує як creators Narges Mehran, Dragi Kimovski, Zahra Najafabadi Samani, Nikolay Nikolov та Radu Prodan. Водночас першоджерело GTSRB цитує Stallkamp, Schlipsing, Salmen та Igel; сам record не пояснює, чи мають його creators права на ліцензування вихідних фотографій. Тому ця metadata не є достатнім підтвердженням ліцензії на кожне фото.
- У [тексті CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode.en) зазначено, що ліцензовані права обмежені правами, “that the Licensor has authority to license”. Якщо правовласник підтвердить, що CC BY поширюється саме на ці фото, умови також вимагають зберігати надану атрибуцію та повідомляти про внесені зміни.

**Висновок для цього репозиторію:** автор/правовласник саме фотографій і дозвіл на публікацію їх похідних PNG у публічному GitHub тут не встановлені. Дозвіл на локальне освітнє використання також не виводимо лише з факту доступного завантаження; за потреби його слід підтвердити в авторів/підтримувача або відповідно до правил закладу. Тому локальні PNG залишаються поза Git, а в чистому clone сайт працює із заглушками й текстовими питаннями. Жодної альтернативної ліцензованої серії з 43 ілюстрацій у цьому етапі не підготовлено.

Перевір відповідність назв обом class mapping та поведінку каталогу/тренування командами `npm test`, `npm run build` і `npm run lint`.

## UI та мобільна адаптація

- Дизайн за замовчуванням: темна палітра Midnight Intelligence.
- Доступна світла тема; вибір зберігається в `localStorage` під ключем `drivesmart-theme`.
- Нові публічні маршрути: `/ai-lab`; захищений маршрут: `/dashboard`.
- Головна сторінка містить явний демо-приклад класифікації, а не автоматичну детекцію знака на складній сцені.
- `/dashboard` показує account prediction count з API та локальну навчальну статистику з поточного пристрою, не видаючи локальні дані за серверну синхронізацію.
- `/ai-lab` не показує невідомі ML-показники як підтверджені; вони позначені як недоступні в поточних артефактах.
- Перевірка адаптивності виконується у desktop/mobile viewport без горизонтального прокручування.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
