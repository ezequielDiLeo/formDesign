# 🛠️ CanvasFormFlow | Dynamic Form Builder & Calculation Engine

> ⚠️ **Note on Source Code & NDA:**
> Due to strict Non-Disclosure Agreements (NDA) and client privacy policies, the core business logic, proprietary calculation services, and real API endpoints have been excluded from this public repository.
>
> The Angular client builds locally. The separate `formDesign-api` project provides SQLite-backed form and calculation management plus a safe arithmetic formula engine. It does not include the proprietary domain-specific calculators from the original backend.
> 
> 🚀 **[Experience the Live Demo here](https://canvasformflow.netlify.app)**. The hosted demo may still use mock services; local development uses the separate API described below.

## 📖 Overview
CanvasFormFlow is an advanced, interactive Drag & Drop form builder web application. It allows users to visually construct complex forms, map input data to calculation engines, and preview the resulting UI and logic in real-time. 

## ✨ Key Features
* **Drag & Drop Canvas:** Intuitive interface to build form structures by dragging elements onto a live workspace.
* **Granular Property Editor:** Customize each component's properties individually (labels, types, validations, and calculation mappings).
* **Hybrid Components:** Full support for standard user inputs, calculated outputs, and multimedia elements (e.g., image insertion).
* **Real-time Preview Mode:** Seamlessly toggle between edit mode and a live preview to test interactions and calculations before saving.
* **Dashboard Management:** A central data grid to view, edit, delete, and manage all created forms, displaying descriptions and assigned calculation types.
* **Formula-based Calculation Engine:** Create, edit, search, and run calculations with numeric inputs and arithmetic formulas.

## 💻 Tech Stack
* **Core:** Angular 22, TypeScript
* **Styling & UI:** SCSS
* **Deployment:** Netlify

## Local development

Run the API and frontend in separate terminals:

```powershell
cd ..\formDesign-api
npm install
npm run dev
```

```powershell
npm install
npm start
```

The API uses a local SQLite database and includes a working two-input addition
example on first startup. Create and test calculations from the **Cálculos**
sidebar page; forms, configurations, images, and public form submissions are
persisted by the API too. On first startup, visit `/registro` to create the
single owner account; later visits require login. The development server proxies
`/api` to `http://localhost:3000`; keep the API running on that port. The
production frontend expects the API to be reverse-proxied at `/api`.

The SQLite database is local to the API clone and ignored by Git; cloning the
project creates a separate, empty database. The published frontend routes `/api`
to the Render API, so local changes/data do not affect production. The Render
service needs persistent storage for its SQLite file (for example, a disk
mounted at `/var/data` with `DATABASE_PATH=/var/data/form-design.sqlite`), or
deploys/restarts may start with an empty database. Do not add the ignored
database files to Git.

## 👨‍💻 Author
**Ezequiel Di Leo**
* **Portfolio:** [ezequieldileo.vercel.app](https://ezequieldileo.vercel.app)
* **GitHub:** [@ezequielDiLeo](https://github.com/ezequielDiLeo)
