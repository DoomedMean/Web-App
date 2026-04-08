import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Home from "./pages/Home";

// Components
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import { PermissionProvider } from "./contexts/PermissionContext";

// Styles
import "./App.css";

// Master Pages
import ProductList from "./pages/Master/Product/ProductList";
import ProductCreate from "./pages/Master/Product/ProductCreate";
import ProductEdit from "./pages/Master/Product/ProductEdit";
import ProductDetail from "./pages/Master/Product/ProductDetail";
import RoleList from "./pages/User_Management/Role/RoleList";
import RoleDetail from "./pages/User_Management/Role/RoleDetail";
import RoleForm from "./pages/User_Management/Role/RoleForm";
import SupplierMaster from "./pages/Master/SupplierMaster";
import CustomerMaster from "./pages/Master/CustomerMaster";
import LocationMaster from "./pages/Master/LocationMaster";
import CategoryMaster from "./pages/Master/CategoryMaster";
import BinMaster from "./pages/Master/BinMaster";

import ReasonMaster from "./pages/Master/ReasonMaster";
import TransactionTypeMaster from "./pages/Master/TransactionTypeMaster";
import PurchaseOrderTypeMaster from "./pages/Master/PurchaseOrderTypeMaster";
import UoMMaster from "./pages/Master/UoMMaster";

// Purchase Order Pages
import PurchaseOrderList from "./pages/Purchase_Order/PurchaseOrderList";
import PurchaseOrderCreate from "./pages/Purchase_Order/PurchaseOrderCreate";
import PurchaseOrderDetail from "./pages/Purchase_Order/PurchaseOrderDetail";
import PurchaseOrderEdit from "./pages/Purchase_Order/PurchaseOrderEdit";

// Purchase Receipt Pages
import PurchaseReceiptList from "./pages/Purchase_Receipt/PurchaseReceiptList";
import PurchaseReceiptCreate from "./pages/Purchase_Receipt/PurchaseReceiptCreate";
import PurchaseReceiptDetail from "./pages/Purchase_Receipt/PurchaseReceiptDetail";

// Purchase Return Pages
import PurchaseReturnList from "./pages/Purchase_Return/PurchaseReturnList";
import PurchaseReturnCreate from "./pages/Purchase_Return/PurchaseReturnCreate";
import PurchaseReturnDetail from "./pages/Purchase_Return/PurchaseReturnDetail";

// Sales Order Pages
import SalesOrderList from "./pages/Sales_Order/SalesOrderList";
import SalesOrderDetail from "./pages/Sales_Order/SalesOrderDetail";
import SalesOrderCreate from "./pages/Sales_Order/SalesOrderCreate";

//Sales Delivered Pages
import SalesDeliveredList from "./pages/Sales_Delivered/SalesDeliveredList";
import SalesDeliveredCreate from "./pages/Sales_Delivered/SalesDeliveredCreate";
import SalesDeliveredDetail from "./pages/Sales_Delivered/SalesDeliveredDetail";

// Sales Return Pages
import SalesReturnList from "./pages/Sales_Return/SalesReturnList";
import SalesReturnCreate from "./pages/Sales_Return/SalesReturnCreate";
import SalesReturnDetail from "./pages/Sales_Return/SalesReturnDetail";

// InvoiceSupplier Pages
import InvoiceSupplier from "./pages/InvoiceSupplier/InvoiceSuppplier";

// InvoiceCustomer Pages
import InvoiceCustomer from "./pages/InvoiceCustomer/InvoiceCustomer";

// Stock Information Pages
import StockInformationList from "./pages/Stock_Information/StockInformationList";

// Stock Placement Pages
import StockPlacementList from "./pages/Stock_Placement/StockPlacementList";

// Stock Movement Pages
import StockMovement from "./pages/Stock_Movement/StockMovement";

// Stock Adjustment Pages
import StockAdjustmentList from "./pages/Stock_Adjustment/StockAdjustmentList";
import StockAdjustmentCreate from "./pages/Stock_Adjustment/StockAdjustmentCreate";
import StockAdjustmentDetail from "./pages/Stock_Adjustment/StockAdjustmentDetail";

// Stock Opname Pages
import StockOpnameList from "./pages/Stock_Opname/StockOpnameList";
import StockOpnameCreate from "./pages/Stock_Opname/StockOpnameCreate";
import StockOpnameDetail from "./pages/Stock_Opname/StockOpnameDetail";

// User Management Pages
import ChangePassword from "./pages/User_Management/ChangePassword";
import UserManagement from "./pages/User_Management/UserManagement";
import ReturnTypeMaster from "./pages/Master/ReturnTypeMaster";

// E-commerce Pages
import StoreCustomerList from "./pages/Ecommerce/StoreCustomer/StoreCustomerList";
import StoreCustomerDetail from "./pages/Ecommerce/StoreCustomer/StoreCustomerDetail";
import StoreCustomerCreate from "./pages/Ecommerce/StoreCustomer/StoreCustomerCreate";
import StoreCustomerOrderList from "./pages/Ecommerce/StoreCustomerOrder/StoreCustomerOrderList";
import StoreCustomerOrderDetail from "./pages/Ecommerce/StoreCustomerOrder/StoreCustomerOrderDetail";
import StoreCustomerOrderCreate from "./pages/Ecommerce/StoreCustomerOrder/StoreCustomerOrderCreate";

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <PermissionProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout>
                    <Outlet />
                  </Layout>
                </ProtectedRoute>
              }
            >
              <Route path="/home" element={<Home />} />

              {/* Master Data */}
              <Route path="/suppliers" element={<SupplierMaster />} />
              <Route path="/customers" element={<CustomerMaster />} />
              <Route path="/locations" element={<LocationMaster />} />
              <Route path="/categories" element={<CategoryMaster />} />
              <Route path="/bins" element={<BinMaster />} />
              <Route path="/reasons" element={<ReasonMaster />} />
              <Route path="/return-types" element={<ReturnTypeMaster />} />
              <Route
                path="/transaction-types"
                element={<TransactionTypeMaster />}
              />
              <Route
                path="/purchase-order-types"
                element={<PurchaseOrderTypeMaster />}
              />
              <Route path="/uoms" element={<UoMMaster />} />

              {/* Product Master */}
              <Route path="/products" element={<ProductList />} />
              <Route path="/products/create" element={<ProductCreate />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/products/:id/edit" element={<ProductEdit />} />

              {/* Role Master */}
              <Route path="/roles" element={<RoleList />} />
              <Route path="/roles/create" element={<RoleForm />} />
              <Route path="/roles/:id" element={<RoleDetail />} />
              <Route path="/roles/edit/:id" element={<RoleForm />} />

              {/* User Management */}
              <Route path="/users" element={<UserManagement />} />
              <Route path="/change-password" element={<ChangePassword />} />

              {/* Purchase Order */}
              <Route path="/purchase-orders" element={<PurchaseOrderList />} />
              <Route
                path="/purchase-order/create"
                element={<PurchaseOrderCreate />}
              />
              <Route
                path="/purchase-orders/:id"
                element={<PurchaseOrderDetail />}
              />
              <Route
                path="/purchase-orders/:id/edit"
                element={<PurchaseOrderEdit />}
              />

              {/* Purchase Receipt */}
              <Route
                path="/purchase-receipts"
                element={<PurchaseReceiptList />}
              />
              <Route
                path="/purchase-receipts/create"
                element={<PurchaseReceiptCreate />}
              />
              <Route
                path="/purchase-receipts/:id"
                element={<PurchaseReceiptDetail />}
              />

              {/* Purchase Return */}
              <Route
                path="/purchase-returns"
                element={<PurchaseReturnList />}
              />
              <Route
                path="/purchase-returns/create"
                element={<PurchaseReturnCreate />}
              />
              <Route
                path="/purchase-returns/:id"
                element={<PurchaseReturnDetail />}
              />

              {/* Sales Orders */}
              <Route path="/sales-orders" element={<SalesOrderList />} />
              <Route
                path="/sales-orders/create"
                element={<SalesOrderCreate />}
              />
              <Route path="/sales-orders/:id" element={<SalesOrderDetail />} />

              {/* Sales Delivered */}
              <Route path="/sales-delivered" element={<SalesDeliveredList />} />
              <Route
                path="/sales-delivered/create"
                element={<SalesDeliveredCreate />}
              />
              <Route
                path="/sales-delivered/:id"
                element={<SalesDeliveredDetail />}
              />

              {/* Sales Returns */}
              <Route path="/sales-returns" element={<SalesReturnList />} />
              <Route
                path="/sales-returns/create"
                element={<SalesReturnCreate />}
              />
              <Route
                path="/sales-returns/:id"
                element={<SalesReturnDetail />}
              />

              {/* Invoice Supplier */}
              <Route path="/invoice-supplier" element={<InvoiceSupplier />} />

              {/* Invoice Customer */}
              <Route path="/invoice-customer" element={<InvoiceCustomer />} />

              {/* Stock Information */}
              <Route
                path="/stock-information"
                element={<StockInformationList />}
              />

              {/* Stock Placement */}
              <Route path="/stock-placement" element={<StockPlacementList />} />

              {/* Stock Movement */}
              <Route path="/stock-movement" element={<StockMovement />} />

              {/* Stock Adjustments */}
              <Route
                path="/stock-adjustments"
                element={<StockAdjustmentList />}
              />
              <Route
                path="/stock-adjustments/create"
                element={<StockAdjustmentCreate />}
              />
              <Route
                path="/stock-adjustments/:id"
                element={<StockAdjustmentDetail />}
              />

              {/* Stock Opnames */}
              <Route path="/stock-opnames" element={<StockOpnameList />} />
              <Route
                path="/stock-opnames/create"
                element={<StockOpnameCreate />}
              />
              <Route
                path="/stock-opnames/:id"
                element={<StockOpnameDetail />}
              />

              {/* E-commerce - Store Customers */}
              <Route
                path="/ecommerce/customers"
                element={<StoreCustomerList />}
              />
              <Route
                path="/ecommerce/customers/create"
                element={<StoreCustomerCreate />}
              />
              <Route
                path="/ecommerce/customers/:id"
                element={<StoreCustomerDetail />}
              />

              {/* E-commerce - Store Customer Orders */}
              <Route
                path="/ecommerce/orders"
                element={<StoreCustomerOrderList />}
              />
              <Route
                path="/ecommerce/orders/create"
                element={<StoreCustomerOrderCreate />}
              />
              <Route
                path="/ecommerce/orders/:id"
                element={<StoreCustomerOrderDetail />}
              />
            </Route>
          </Routes>
        </PermissionProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
