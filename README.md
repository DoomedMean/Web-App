<div align="center">

# 🏪 JC System
### Inventory & Sales Management System

A full-stack web application for managing inventory, purchases, sales, stock, and an integrated e-commerce storefront — built with **.NET 10** and **React 19**.

[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?style=for-the-badge&logo=dotnet)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-EF_Core-CC2927?style=for-the-badge&logo=microsoftsqlserver)](https://www.microsoft.com/sql-server)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062400.png" alt="Login Page" width="400"/>
      <br/><sub><b>Login Page</b></sub>
    </td>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062435.png" alt="Dashboard" width="400"/>
      <br/><sub><b>Dashboard / Home</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062500.png" alt="Product Master" width="400"/>
      <br/><sub><b>Product Master</b></sub>
    </td>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062512.png" alt="Purchase Order" width="400"/>
      <br/><sub><b>Purchase Order</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062526.png" alt="Sales Order" width="400"/>
      <br/><sub><b>Sales Order</b></sub>
    </td>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062545.png" alt="Stock Management" width="400"/>
      <br/><sub><b>Stock Management</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062612.png" alt="Store / E-Commerce" width="400"/>
      <br/><sub><b>Store / E-Commerce Front</b></sub>
    </td>
    <td align="center">
      <img src="img/Screenshot 2026-04-28 062701.png" alt="Role & Permission" width="400"/>
      <br/><sub><b>Role & Permission Management</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="img/Screenshot 2026-04-28 062710.png" alt="Stock Opname" width="400"/>
      <br/><sub><b>Stock Opname</b></sub>
    </td>
  </tr>
</table>

---

## 🎯 About This Project

**JC System** is a production-ready, full-stack inventory and sales management system designed for small-to-medium businesses. It covers the complete business cycle — from procurement and stock management to sales and customer-facing e-commerce — all in one integrated platform.

This project was built as a **personal portfolio piece** to demonstrate real-world, full-stack development skills using the latest technologies in the .NET and React ecosystem.

### Key Highlights
- 🔐 **Secure Authentication** — JWT tokens with Argon2id password hashing and refresh token rotation
- 🛒 **Dual Interface** — Admin management panel + Customer-facing storefront
- 📦 **Full Inventory Cycle** — Purchase → Receipt → Stock → Sales → Delivery → Returns
- 💳 **Payment Integration** — Midtrans payment gateway
- 📊 **Excel Export** — ClosedXML-based reporting for inventory and transactions
- 🔒 **Role-Based Access Control** — Granular permission system per endpoint
- 📈 **Structured Logging** — Serilog with Console, File, and MongoDB sinks
- 🔄 **Auto Versioning** — Nerdbank.GitVersioning via Git commit history

---

## 🛠️ Technology Stack

### Backend — `JC.Server`
| Technology | Purpose |
|---|---|
| **.NET 10 / ASP.NET Core** | Web API framework |
| **Entity Framework Core 10** | ORM & database migrations |
| **SQL Server** | Relational database |
| **JWT Bearer Authentication** | Token-based auth |
| **Argon2id** (Konscious) | Password hashing |
| **Serilog** | Structured logging |
| **MongoDB** | Remote log storage sink |
| **ClosedXML** | Excel report generation |
| **Midtrans** (Sindika.AspNet) | Payment gateway integration |
| **Nerdbank.GitVersioning** | Automatic semantic versioning |

### Frontend — `jc.client`
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **TypeScript 5.9** | Type-safe JavaScript |
| **Vite 7** | Build tool & dev server |
| **Material-UI (MUI) 7** | Component library |
| **MUI X Date Pickers 8** | Advanced date/time inputs |
| **React Router DOM 7** | Client-side routing |
| **Axios** | HTTP client |
| **ExcelJS** | Client-side Excel export |
| **Day.js** | Date utility |
| **Emotion** | CSS-in-JS styling |

---

## ✨ Features

### 🏠 Admin Panel

#### 🗂️ Master Data
- **Products** — Manage product catalog with UoM, categories, images, and stock info
- **Categories** — Product categorization
- **Suppliers** — Vendor management
- **Customers** — Customer profiles
- **Locations / Bins** — Warehouse location and bin management
- **Units of Measure (UoM)** — Multi-UoM per product
- **Roles & Permissions** — Granular permission assignment per role
- **Users** — User account management with role assignment
- **Transaction Types, Return Types, Reasons** — Configurable transaction metadata

#### 📦 Purchase Management
- **Purchase Orders (PO)** — Create and manage purchase orders to suppliers
- **Purchase Receipts (GR)** — Goods receipt & automatic stock update
- **Purchase Returns** — Return items to supplier with stock adjustment

#### 💰 Sales Management
- **Sales Orders (SO)** — Create and manage sales orders
- **Sales Delivery** — Track and confirm delivery to customers
- **Sales Returns** — Handle customer returns with stock restock

#### 📊 Stock Management
- **Stock Information** — Real-time stock levels per product per location
- **Stock Movements** — Full movement history (in/out)
- **Stock Adjustments** — Manual adjustment with reason codes
- **Stock Placements** — Put-away management to bin locations
- **Stock Opname** — Periodic physical stock counting

#### 👥 User & Security
- **Authentication** — Login/logout with JWT + refresh token rotation
- **Role-Based Access Control** — Middleware-enforced permission checks
- **Token Validation** — Middleware for blacklist and expiry checking
- **Change Password** — Self-service password change

### 🛍️ Customer Store (E-Commerce)
- Product catalog browsing with category filter
- Shopping cart management
- Customer order submission
- Payment via Midtrans payment gateway
- Store account registration & login

### 🔧 System
- **Health Check endpoint** — System status monitoring
- **Error Log viewer** — View application errors from admin
- **Version API** — Expose build version, commit hash, build date
- **Webhook support** — External integration hooks
- **Excel Import/Export** — Bulk product import via template, report export
- **Structured Logging** — Serilog → Console + File + MongoDB

---

## 🏗️ Project Structure

```
Web-App/
├── JC.Server/                     # ASP.NET Core Web API (.NET 10)
│   ├── Controllers/
│   │   ├── Admin/
│   │   │   ├── Master/            # Product, Category, Supplier, Customer, etc.
│   │   │   ├── Purchase/          # PO, Receipt, Return
│   │   │   ├── Sales/             # SO, Delivery, Return
│   │   │   ├── Stock/             # Opname, Adjustment, Movement, Placement
│   │   │   └── User/              # User, Role, Permission
│   │   └── Store/                 # E-commerce endpoints
│   ├── Modules/                   # Feature modules (Service + Repository per domain)
│   │   ├── Auth/
│   │   ├── Master/                # Products, Suppliers, Customers, etc.
│   │   ├── Purchase/
│   │   ├── Sales/
│   │   ├── Stock/
│   │   └── Users/
│   ├── Models/                    # EF Core entity models
│   ├── Data/                      # DbContext & UnitOfWork
│   ├── Services/                  # Cross-cutting services (JWT, Excel, Versioning)
│   ├── Middlewares/               # Token validation & Permission middleware
│   ├── Attributes/                # RequirePermission attribute
│   ├── Handlers/                  # Global exception handler
│   └── Shared/                    # Generic interfaces, DTOs, helpers
│
├── jc.client/                     # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── pages/                 # Admin pages & store pages
│   │   ├── components/            # Reusable UI components
│   │   ├── services/              # Axios API service modules
│   │   ├── types/                 # TypeScript type definitions
│   │   └── utils/                 # Auth helpers, error handlers, Excel utils
│   └── docs/                      # Frontend documentation
│
├── img/                           # Screenshots
└── VERSIONING.md                  # Versioning guide (Nerdbank.GitVersioning)
```

---

## 🚀 Getting Started

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 18+](https://nodejs.org/)
- [SQL Server](https://www.microsoft.com/en-us/sql-server) (or SQL Server Express / LocalDB)
- [MongoDB](https://www.mongodb.com/) *(optional — for remote log storage)*

### 1. Clone the Repository
```bash
git clone https://github.com/DoomedMean/Web-App.git
cd Web-App
```

### 2. Configure Backend

Create or update `JC.Server/appsettings.Development.json`:
```json
{
  "ConnectionStrings": {
    "Active": "Local",
    "Local": "Server=localhost;Database=JCSystem;Trusted_Connection=True;"
  },
  "JwtSettings": {
    "SecretKey": "your-secret-key-min-32-characters",
    "Issuer": "JC.Server",
    "Audience": "JC.Client"
  },
  "MongoDB": {
    "ConnectionStrings": {
      "Active": "Local",
      "Local": "mongodb://localhost:27017"
    },
    "DatabaseName": "JCLogs",
    "CollectionName": "ApplicationLogs"
  }
}
```

> **Tip:** You can also use environment variables `JC` (connection string) and `SecretKey` (JWT key) for production deployments.

### 3. Apply Database Migrations
```bash
cd JC.Server
dotnet ef database update
```

### 4. Install Frontend Dependencies
```bash
cd ../jc.client
npm install
```

### 5. Run the Application

**Option A — From Visual Studio:**
Press `F5` or `Ctrl+F5`. The SPA proxy will automatically start both the backend and frontend.

**Option B — From Terminal:**
```bash
# Terminal 1 - Backend
cd JC.Server
dotnet run

# Terminal 2 - Frontend
cd jc.client
npm run dev
```

### 6. Access the Application
| Service | URL |
|---|---|
| Frontend (React) | https://localhost:60404 |
| Backend API | https://localhost:7017 |
| Swagger / OpenAPI | https://localhost:7017/swagger |

---

## 🔑 Authentication Flow

```
Client Login → POST /api/auth/login
           ← JWT Access Token (HttpOnly Cookie)
           ← Refresh Token (HttpOnly Cookie)

Subsequent requests → Token auto-included via cookie
Token expired → POST /api/auth/refresh → New token pair
Logout → POST /api/auth/logout → Tokens revoked
```

- Passwords hashed with **Argon2id** (memory-hard, resistant to brute-force)
- Access tokens validated on every request via middleware
- Refresh tokens stored in DB with device fingerprint binding

---

## 📡 API Overview

### Admin Endpoints
| Module | Base Path |
|---|---|
| Authentication | `/api/admin/auth` |
| Users | `/api/admin/users` |
| Roles & Permissions | `/api/admin/roles`, `/api/admin/role-permissions` |
| Products | `/api/admin/products` |
| Categories | `/api/admin/categories` |
| Suppliers | `/api/admin/suppliers` |
| Customers | `/api/admin/customers` |
| Purchase Orders | `/api/admin/purchase-orders` |
| Purchase Receipts | `/api/admin/purchase-receipts` |
| Purchase Returns | `/api/admin/purchase-returns` |
| Sales Orders | `/api/admin/sales-orders` |
| Sales Deliveries | `/api/admin/sales-deliveries` |
| Sales Returns | `/api/admin/sales-returns` |
| Stock Information | `/api/admin/stock-information` |
| Stock Adjustments | `/api/admin/stock-adjustments` |
| Stock Opnames | `/api/admin/stock-opnames` |

### Store Endpoints
| Module | Base Path |
|---|---|
| Store Auth | `/api/store/auth` |
| Products (Public) | `/api/store/products` |
| Categories (Public) | `/api/store/categories` |
| Cart | `/api/store/cart` |
| Customer Orders | `/api/store/customer-orders` |
| Payment (Midtrans) | `/api/payment` |

### System Endpoints
| Endpoint | Description |
|---|---|
| `GET /api/version` | Full build version info |
| `GET /api/health` | System health status |
| `GET /api/error-logs` | Application error logs |

---

## 🔒 Security

- **Argon2id** password hashing (OWASP recommended)
- **JWT** access tokens with configurable expiry
- **Refresh token rotation** — old tokens invalidated on each refresh
- **Role-Based Access Control** — `[RequirePermission]` attribute on controllers
- **Permission middleware** — server-side enforcement of granular permissions
- **Token blacklist** — revoked tokens checked on every request
- **CORS** — environment-aware (permissive in dev, strict in production)
- **HTTPS** enforced in production

---

## 📋 Versioning

This project uses **[Nerdbank.GitVersioning](https://github.com/dotnet/Nerdbank.GitVersioning)** for automatic semantic versioning based on Git commit history.

- Format: `{major}.{minor}.{commitHeight}+{shortHash}`
- Example: `1.0.42+gabc1234`
- Version is displayed on the login page of the application

See [`VERSIONING.md`](VERSIONING.md) for the full versioning guide.

---

## 🚢 Deployment

The project includes a deployment script for VPS:
```bash
cd JC.Server
./deploy-vps.sh
```

For manual production build:
```bash
# Build frontend
cd jc.client
npm run build

# Publish backend
cd ../JC.Server
dotnet publish -c Release -o ./publish
```

Set the following **environment variables** on your server:
| Variable | Description |
|---|---|
| `JC` | SQL Server connection string |
| `JCLog` | MongoDB connection string |
| `SecretKey` | JWT signing secret key |

---

## 📁 Related Documentation

| Document | Description |
|---|---|
| [`VERSIONING.md`](VERSIONING.md) | Versioning strategy and nbgv CLI guide |
| [`jc.client/README.md`](jc.client/README.md) | Frontend-specific documentation |
| [`jc.client/docs/`](jc.client/docs/) | API config, error handling guides |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'feat: add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ using .NET 10 & React 19**

*Full-stack · Inventory & Sales · E-Commerce · Role-Based Access · Payment Integration*

</div>
