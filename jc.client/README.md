# JC Client - React + TypeScript + Vite

> Frontend application untuk JC Inventory & Sales Management System

##  Tech Stack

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
