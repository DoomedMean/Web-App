import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Home from "./pages/Home";

// Components
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";

// Styles
import "./App.css";

// Master Pages
import ProductList from "./pages/Master/Product/ProductList";
import ProductCreate from "./pages/Master/Product/ProductCreate";
import ProductEdit from "./pages/Master/Product/ProductEdit";
import ProductDetail from "./pages/Master/Product/ProductDetail";
import SupplierMaster from "./pages/Master/SupplierMaster";
import CustomerMaster from "./pages/Master/CustomerMaster";
import LocationMaster from "./pages/Master/LocationMaster";
import CategoryMaster from "./pages/Master/CategoryMaster";
import RoleMaster from "./pages/Master/RoleMaster";
import ReasonMaster from "./pages/Master/ReasonMaster";
import ItemConditionMaster from "./pages/Master/ItemConditionMaster";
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

//Sales Delivered Pages
import SalesDeliveredList from "./pages/Sales_Delivered/SalesDeliveredList";

// Sales Return Pages
import SalesReturnList from "./pages/Sales_Return/SalesReturnList";

// Stock Information Pages
import StockInformationList from "./pages/Stock_Information/StockInformationList";

// Stock Adjustment Pages
import StockAdjustmentList from "./pages/Stock_Adjustment/StockAdjustmentList";

// User Management Pages
import ChangePassword from "./pages/User_Management/ChangePassword";
import UserManagement from "./pages/User_Management/UserManagement";

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Layout>
                  <Home />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProductList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProductCreate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProductDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/:id/edit"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProductEdit />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <Layout>
                  <UserManagement />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-orders"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseOrderList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-order/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseOrderCreate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-orders/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseOrderDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-orders/:id/edit"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseOrderEdit />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-receipts"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReceiptList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-receipts/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReceiptCreate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-receipts/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReceiptDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-returns"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReturnList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-returns/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReturnCreate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-returns/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseReturnDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/suppliers"
            element={
              <ProtectedRoute>
                <Layout>
                  <SupplierMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <Layout>
                  <CustomerMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/locations"
            element={
              <ProtectedRoute>
                <Layout>
                  <LocationMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <Layout>
                  <CategoryMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/roles"
            element={
              <ProtectedRoute>
                <Layout>
                  <RoleMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reasons"
            element={
              <ProtectedRoute>
                <Layout>
                  <ReasonMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/item-conditions"
            element={
              <ProtectedRoute>
                <Layout>
                  <ItemConditionMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/transaction-types"
            element={
              <ProtectedRoute>
                <Layout>
                  <TransactionTypeMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-order-types"
            element={
              <ProtectedRoute>
                <Layout>
                  <PurchaseOrderTypeMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <Layout>
                  <ChangePassword />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/sales-orders"
            element={
              <ProtectedRoute>
                <Layout>
                  <SalesOrderList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales-delivered"
            element={
              <ProtectedRoute>
                <Layout>
                  <SalesDeliveredList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales-returns"
            element={
              <ProtectedRoute>
                <Layout>
                  <SalesReturnList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/stock-information"
            element={
              <ProtectedRoute>
                <Layout>
                  <StockInformationList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/stock-adjustments"
            element={
              <ProtectedRoute>
                <Layout>
                  <StockAdjustmentList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/uoms"
            element={
              <ProtectedRoute>
                <Layout>
                  <UoMMaster />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
