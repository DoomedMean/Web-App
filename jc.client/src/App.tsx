import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import ProductMaster from './pages/ProductMaster';
import UserManagement from './pages/UserManagement';
import PurchaseOrder from './pages/PurchaseOrder';
import PurchaseReceipt from './pages/PurchaseReceipt';
import PurchaseReturn from './pages/PurchaseReturn';
import SupplierMaster from './pages/SupplierMaster';
import CustomerMaster from './pages/CustomerMaster';
import LocationMaster from './pages/LocationMaster';
import CategoryMaster from './pages/CategoryMaster';
import RoleMaster from './pages/RoleMaster';
import ReasonMaster from './pages/ReasonMaster';
import ItemConditionMaster from './pages/ItemConditionMaster';
import TransactionTypeMaster from './pages/TransactionTypeMaster';
import PurchaseOrderTypeMaster from './pages/PurchaseOrderTypeMaster';
import ChangePassword from './pages/ChangePassword';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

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
                <ProductMaster />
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
                <PurchaseOrder />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchase-receipts"
          element={
            <ProtectedRoute>
              <Layout>
                <PurchaseReceipt />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchase-returns"
          element={
            <ProtectedRoute>
              <Layout>
                <PurchaseReturn />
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
      </Routes>
    </Router>
    </ErrorBoundary>
  );
}

export default App;
