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

## Каталог і навчальний режим

- `/catalog` — каталог 43 класів, пошук українською/англійською, категорії, сортування й детальні сторінки `/catalog/:classId`.
- `/tests` — тест на 5, 10 або 20 питань, перевірка відповіді, пояснення та підсумковий розбір.
- Статистика зберігається локально у браузері (останні 20 спроб), окремо від історії розпізнавань та MySQL.
- `public/signs/00.png`–`42.png` — по одному зображенню на клас, експортованому з анотованої області GTSRB Training; використовується лише локальний train split, не `Final_Test`.
- Зображення обрізаються за ROI з невеликим полем, зберігають пропорції та масштабуються не більше ніж до 256 px. Джерельний файл кожного класу зафіксовано у `public/signs/source-manifest.json`.
- Джерело/ліцензія: [GTSRB Zenodo record](https://doi.org/10.5281/zenodo.13741936), запис позначений CC BY 4.0. Каталог атрибутує оригінальний GTSRB авторству Stallkamp et al. (IJCNN 2011) та Zenodo record creators N. Mehran et al.; маніфест містить повний перелік авторів запису й посилання на ліцензію.
- Для повторного експорту з кореня репозиторію виконайте `py -3.11 scripts\export_sign_images.py`. Потрібен Pillow, який уже входить до `ml-training/requirements.txt`; скрипт перевіряє всі 43 каталоги й відмовляється працювати не з директорією `Training`.

Перевір відповідність назв обом class mapping та поведінку каталогу/тренування командами `npm test`, `npm run build` і `npm run lint`.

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
