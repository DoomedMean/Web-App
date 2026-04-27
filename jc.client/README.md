# JC Client — React + TypeScript + Vite

> Frontend application for **JC System** — Inventory & Sales Management System

Part of the [JC System](../README.md) full-stack project.

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19 | UI Library |
| **TypeScript** | 5.9 | Type Safety |
| **Vite** | 7 | Build Tool & Dev Server |
| **React Router DOM** | 7 | Client-side Routing |
| **Axios** | latest | HTTP Client |
| **Material-UI (MUI)** | 7 | Component Library |
| **MUI X Date Pickers** | 8 | Date/Time Components |
| **Emotion** | 11 | CSS-in-JS Styling |
| **ExcelJS** | 4 | Client-side Excel export |
| **Day.js** | 1.11 | Date Utility Library |

## 📁 Project Structure

```
jc.client/
├── src/
│   ├── assets/             # Static assets
│   ├── components/         # Reusable components
│   │   ├── Layout.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── ErrorBoundary.tsx
│   ├── pages/              # Page components
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Master/         # Master data pages
│   │   ├── Purchase/       # Purchase management pages
│   │   ├── Sales/          # Sales management pages
│   │   ├── Stock/          # Stock management pages
│   │   └── User_Management/
│   ├── services/           # Axios API service modules
│   │   ├── api.ts          # Base Axios instance
│   │   ├── master/
│   │   ├── purchase/
│   │   ├── sales/
│   │   ├── stock/
│   │   ├── ecommerce/
│   │   └── user/
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Auth, error handler, Excel, device fingerprint
│   ├── App.tsx
│   └── main.tsx
├── docs/                   # Documentation
│   ├── API_CONFIG.md
│   └── ERROR_HANDLING.md
└── public/
```

## ✨ Features

### Admin Panel Pages
- Authentication & Authorization
- User Management & Change Password
- Role Master Data & Permission Assignment
- Product Master Data (with image upload)
- Supplier, Customer, Category, Location, Bin Master
- Item Condition, Reason, Transaction Type, Return Type Master
- UoM (Unit of Measure) Master
- Purchase Order, Purchase Receipt, Purchase Return
- Sales Order, Sales Delivery, Sales Return
- Stock Information, Stock Movement, Stock Adjustment, Stock Placement, Stock Opname

### UI/UX Features
- Material Design (Material-UI v7)
- Fully responsive — Desktop, Tablet, Mobile
- Role-based menu & route protection
- Loading states & error handling
- Search & filter functionality
- Advanced date pickers (MUI X)
- Client-side Excel export (ExcelJS)
- Consistent theming with MUI

## 🚀 Development

### Prerequisites
- Node.js 18+
- npm

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🔗 API Integration

Base URL configured in `.env`:
```
VITE_API_BASE_URL=https://localhost:7017
```

All requests automatically include JWT token via HttpOnly cookie.
See [`docs/API_CONFIG.md`](docs/API_CONFIG.md) for configuration details.

## 🗺️ Routing

| Route | Page | Description |
|---|---|---|
| `/login` | Login | Authentication |
| `/home` | Home | Dashboard |
| `/products` | Product Master | Product management |
| `/suppliers` | Supplier Master | Supplier management |
| `/customers` | Customer Master | Customer management |
| `/locations` | Location Master | Warehouse location management |
| `/bins` | Bin Master | Bin/slot management |
| `/categories` | Category Master | Category management |
| `/uoms` | UoM Master | Unit of measure management |
| `/item-conditions` | Item Condition Master | Item condition management |
| `/reasons` | Reason Master | Reason code management |
| `/transaction-types` | Transaction Type Master | Transaction type management |
| `/return-types` | Return Type Master | Return type management |
| `/roles` | Role Master | User role management |
| `/role-permissions` | Role Permissions | Permission assignment |
| `/users` | User Management | User CRUD |
| `/purchase-orders` | Purchase Order | PO management |
| `/purchase-receipts` | Purchase Receipt | Goods receipt |
| `/purchase-returns` | Purchase Return | Return to supplier |
| `/sales-orders` | Sales Order | SO management |
| `/sales-deliveries` | Sales Delivery | Delivery tracking |
| `/sales-returns` | Sales Return | Customer returns |
| `/stock-information` | Stock Information | Real-time stock levels |
| `/stock-movements` | Stock Movement | Movement history |
| `/stock-adjustments` | Stock Adjustment | Manual adjustment |
| `/stock-placements` | Stock Placement | Put-away management |
| `/stock-opnames` | Stock Opname | Physical stock count |

## 📐 Code Standards

- TypeScript strict mode enabled
- ESLint for code quality
- Functional components with hooks
- Proper error handling (see `utils/errorHandler.ts`)
- Loading states for all async operations
- MUI best practices & patterns


- **React 19** - UI Library
- **TypeScript** - Type Safety
- **Vite 7** - Build Tool & Dev Server
- **React Router DOM 7** - Client-side Routing
- **Axios** - HTTP Client
- **Material-UI (MUI) 7** - Component Library
- **Emotion** - CSS-in-JS Styling
- **MUI X Date Pickers** - Date/Time Components
- **Day.js** - Date Utility Library

##  Project Structure

```
jc.client/
 src/
    assets/             # Static assets (images, etc.)
    components/          # Reusable components
       Layout.tsx
       ProtectedRoute.tsx
    pages/              # Page components
       Home.tsx
       Login.tsx
       ProductMaster.tsx
       SupplierMaster.tsx
       CustomerMaster.tsx
       LocationMaster.tsx
       CategoryMaster.tsx
       ItemConditionMaster.tsx
       ReasonMaster.tsx
       RoleMaster.tsx
       TransactionTypeMaster.tsx
       UserManagement.tsx
       PurchaseOrder.tsx
       PurchaseReceipt.tsx
       PurchaseReturn.tsx
    services/           # API services
       api.ts
    styles/            # CSS files
    types/             # TypeScript types
       index.ts
    App.tsx            # Root component
    main.tsx           # Entry point
 public/                # Static assets
```

##  Features

###  Implemented
-  Authentication & Authorization
-  User Management
-  Role Master Data
-  Product Master Data
-  Supplier Master Data
-  Customer Master Data
-  Location Master Data
-  Category Master Data
-  Item Condition Master Data
-  Reason Master Data
-  Transaction Type Master Data
-  Purchase Order Management
-  Purchase Receipt Management
-  Purchase Return Management

###  UI/UX Features
-  Material Design (Material-UI)
-  Fully responsive (Desktop, Tablet, Mobile)
-  Smooth animations & transitions
-  Status badges & visual feedback
-  Search & filter functionality
-  Master-detail forms
-  Loading states & error handling
-  Advanced date pickers (MUI X)
-  Form validation
-  Consistent theming with MUI

##  Development

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

##  API Integration

Base URL: `https://localhost:7017`

All API requests automatically include:
- JWT token authentication
- Content-Type: application/json

See [`api.ts`](./src/services/api.ts) for available endpoints.

##  Styling Approach

- **Material-UI (MUI)** - Component library with built-in styling
- **Emotion** - CSS-in-JS for custom styling
- **MUI Theme System** - Consistent design tokens
- **Responsive Design** - Mobile-first approach with MUI breakpoints
- **sx prop** - For inline styling with theme integration

##  Routing

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Authentication |
| `/home` | Home | Dashboard |
| `/products` | Product Master | Product management |
| `/suppliers` | Supplier Master | Supplier management |
| `/customers` | Customer Master | Customer management |
| `/locations` | Location Master | Location/warehouse management |
| `/categories` | Category Master | Category management |
| `/item-conditions` | Item Condition Master | Item condition management |
| `/reasons` | Reason Master | Reason code management |
| `/transaction-types` | Transaction Type Master | Transaction type management |
| `/roles` | Role Master | User role management |
| `/users` | User Management | User CRUD |
| `/purchase-orders` | Purchase Order | PO management |
| `/purchase-receipts` | Purchase Receipt | Receipt management |
| `/purchase-returns` | Purchase Return | Return management |

##  Code Standards

- TypeScript strict mode enabled
- ESLint for code quality
- Functional components with hooks
- Proper error handling
- Loading states for async operations
- MUI best practices & patterns

---

##  Original Vite Template Info

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
