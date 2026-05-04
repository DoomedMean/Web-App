import { type ReactNode, useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { authAPI } from "../services/user/api";
import { isDevelopment } from "../utils/env";
import AskAIBubble from "./AskAIBubble/AskAIBubble";
import "../styles/Layout.css";

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMasterDropdown, setShowMasterDropdown] = useState(false);
  // const [showPurchaseDropdown, setShowPurchaseDropdown] = useState(false);
  // const [showSalesDropdown, setShowSalesDropdown] = useState(false);
  const [showPurchaseSalesDropdown, setShowPurchaseSalesDropdown] =
    useState(false);
  const [showInvoiceDropdown, setShowInvoiceDropdown] = useState(false);
  const [showStockDropdown, setShowStockDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showEcommerceDropdown, setShowEcommerceDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Get current user info dari localStorage
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = currentUser.userName || "Guest";
  const roleName = currentUser.roleName || "Unknown";

  const handleLogout = () => {
    authAPI.logout();
    navigate("/login");
  };

  const isActive = (path: string) => {
    return location.pathname === path ? "active" : "";
  };

  const isMasterActive = () => {
    const masterPaths = [
      "/products",
      "/suppliers",
      "/customers",
      "/locations",
      "/categories",
      "/reasons",
      "/transaction-types",
      "/purchase-order-types",
      "/uoms",
      "/return-types",
      "/bins",
    ];
    return masterPaths.some((path) => location.pathname === path);
  };

  // const isPurchaseActive = () => {
  //   const purchasePaths = [
  //     "/purchase-orders",
  //     "/purchase-receipts",
  //     "/purchase-returns",
  //   ];
  //   return purchasePaths.some((path) => location.pathname === path);
  // };

  // const isSalesActive = () => {
  //   const salesPaths = ["/sales-orders", "/sales-delivered", "/sales-returns"];
  //   return salesPaths.some((path) => location.pathname === path);
  // };

  const isPurchaseSalesActive = () => {
    const purchaseSalesPaths = [
      "/purchase-orders",
      "/purchase-receipts",
      "/purchase-returns",
      "/sales-orders",
      "/sales-delivered",
      "/sales-returns",
    ];
    return purchaseSalesPaths.some((path) => location.pathname === path);
  };

  const isInvoiceActive = () => {
    const invoicePaths = ["/invoice-supplier", "/invoice-customer"];
    return invoicePaths.some((path) => location.pathname === path);
  };

  const isStockActive = () => {
    const stockPaths = [
      "/stock-information",
      "/stock-adjustments",
      "/stock-movement",
      "/stock-opnames",
      "/stock-placement",
    ];
    return stockPaths.some((path) => location.pathname === path);
  };

  const isUserActive = () => {
    const userPaths = ["/users", "/change-password", "/roles"];
    return userPaths.some((path) => location.pathname === path);
  };

  const isEcommerceActive = () => {
    return location.pathname.startsWith("/ecommerce");
  };

  const closeMobileMenu = () => {
    setShowMobileMenu(false);
    setShowMasterDropdown(false);
    // setShowPurchaseDropdown(false);
    // setShowSalesDropdown(false);
    setShowPurchaseSalesDropdown(false);
    setShowInvoiceDropdown(false);
    setShowStockDropdown(false);
    setShowUserDropdown(false);
    setShowEcommerceDropdown(false);
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h2>JC System</h2>
        </div>

        {/* Hamburger Button - Mobile Only */}
        <button
          className="hamburger-menu"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Desktop Menu */}
        <div className={`navbar-menu ${showMobileMenu ? "mobile-active" : ""}`}>
          {/* User Info for Mobile Menu */}
          <div className="user-info-display mobile-user-info">
            <div className="user-details">
              <div className="user-name">{userName}</div>
              <div className="user-role">{roleName}</div>
            </div>
          </div>

          <Link
            to="/home"
            className={`nav-link ${isActive("/home")}`}
            onClick={closeMobileMenu}
          >
            Home
          </Link>

          <div
            className={`nav-dropdown ${showMasterDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() => !showMobileMenu && setShowMasterDropdown(true)}
            onMouseLeave={() => !showMobileMenu && setShowMasterDropdown(false)}
          >
            <button
              className={`nav-link dropdown-toggle ${isMasterActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowMasterDropdown(!showMasterDropdown);
              }}
            >
              Master Data{" "}
              <span
                className={`arrow-down ${showMasterDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showMasterDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/products"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Products
                </Link>
                <Link
                  to="/categories"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Categories
                </Link>
                <Link
                  to="/uoms"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Unit of Measures (UoM)
                </Link>
                {/* <Link
                  to="/bins"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Bins
                </Link> */}
                <div className="dropdown-divider"></div>
                <Link
                  to="/suppliers"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Suppliers
                </Link>
                <Link
                  to="/customers"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Customers
                </Link>
                <Link
                  to="/locations"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Locations
                </Link>
                <Link
                  to="/reasons"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Reasons
                </Link>
                <div className="dropdown-divider"></div>
                <Link
                  to="/transaction-types"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Transaction Types
                </Link>
                <Link
                  to="/purchase-order-types"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Order Types
                </Link>
                <Link
                  to="/return-types"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Return Types
                </Link>
              </div>
            )}
          </div>

          {/* <div
            className={`nav-dropdown ${showPurchaseDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() =>
              !showMobileMenu && setShowPurchaseDropdown(true)
            }
            onMouseLeave={() =>
              !showMobileMenu && setShowPurchaseDropdown(false)
            }
          >
            <button
              className={`nav-link dropdown-toggle ${isPurchaseActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowPurchaseDropdown(!showPurchaseDropdown);
              }}
            >
              Purchase{" "}
              <span
                className={`arrow-down ${showPurchaseDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showPurchaseDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/purchase-orders"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Orders
                </Link>
                <Link
                  to="/purchase-receipts"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Receipts
                </Link>
                <Link
                  to="/purchase-returns"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Returns
                </Link>
              </div>
            )}
          </div>

          <div
            className={`nav-dropdown ${showSalesDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() => !showMobileMenu && setShowSalesDropdown(true)}
            onMouseLeave={() => !showMobileMenu && setShowSalesDropdown(false)}
          >
            <button
              className={`nav-link dropdown-toggle ${isSalesActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowSalesDropdown(!showSalesDropdown);
              }}
            >
              Sales{" "}
              <span
                className={`arrow-down ${showSalesDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showSalesDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/sales-orders"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Orders
                </Link>
                <Link
                  to="/sales-delivered"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Delivered
                </Link>
                <Link
                  to="/sales-returns"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Returns
                </Link>
              </div>
            )}
          </div> */}

          <div
            className={`nav-dropdown ${showPurchaseSalesDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() =>
              !showMobileMenu && setShowPurchaseSalesDropdown(true)
            }
            onMouseLeave={() =>
              !showMobileMenu && setShowPurchaseSalesDropdown(false)
            }
          >
            <button
              className={`nav-link dropdown-toggle ${isPurchaseSalesActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowPurchaseSalesDropdown(!showPurchaseSalesDropdown);
              }}
            >
              Purchase & Sales{" "}
              <span
                className={`arrow-down ${showPurchaseSalesDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showPurchaseSalesDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/purchase-orders"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Orders
                </Link>
                <Link
                  to="/purchase-receipts"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Receipts
                </Link>
                <Link
                  to="/purchase-returns"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Purchase Returns
                </Link>
                <Link
                  to="/sales-orders"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Orders
                </Link>
                <Link
                  to="/sales-delivered"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Delivered
                </Link>
                <Link
                  to="/sales-returns"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Sales Returns
                </Link>
              </div>
            )}
          </div>

          {isDevelopment() && (
            <div
              className={`nav-dropdown ${showInvoiceDropdown ? "dropdown-open" : ""}`}
              onMouseEnter={() =>
                !showMobileMenu && setShowInvoiceDropdown(true)
              }
              onMouseLeave={() =>
                !showMobileMenu && setShowInvoiceDropdown(false)
              }
            >
              <button
                className={`nav-link dropdown-toggle ${isInvoiceActive() ? "active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowInvoiceDropdown(!showInvoiceDropdown);
                }}
              >
                Invoice{" "}
                <span
                  className={`arrow-down ${showInvoiceDropdown ? "rotated" : ""}`}
                ></span>
              </button>
              {showInvoiceDropdown && (
                <div
                  className="dropdown-menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Link
                    to="/invoice-supplier"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    Invoice Supplier
                  </Link>
                  <Link
                    to="/invoice-customer"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    Invoice Customer
                  </Link>
                </div>
              )}
            </div>
          )}

          <div
            className={`nav-dropdown ${showStockDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() => !showMobileMenu && setShowStockDropdown(true)}
            onMouseLeave={() => !showMobileMenu && setShowStockDropdown(false)}
          >
            <button
              className={`nav-link dropdown-toggle ${isStockActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowStockDropdown(!showStockDropdown);
              }}
            >
              Stock{" "}
              <span
                className={`arrow-down ${showStockDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showStockDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/stock-information"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Stock Information
                </Link>
                <Link
                  to="/stock-movement"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Stock Movement
                </Link>
                {isDevelopment() && (
                  <Link
                    to="/stock-placement"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    Stock Placement
                  </Link>
                )}
                <Link
                  to="/stock-adjustments"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Stock Adjustments
                </Link>
                {isDevelopment() && (
                  <Link
                    to="/stock-opnames"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    Stock Opnames
                  </Link>
                )}
              </div>
            )}
          </div>

          <div
            className={`nav-dropdown ${showEcommerceDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() =>
              !showMobileMenu && setShowEcommerceDropdown(true)
            }
            onMouseLeave={() =>
              !showMobileMenu && setShowEcommerceDropdown(false)
            }
          >
            <button
              className={`nav-link dropdown-toggle ${isEcommerceActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowEcommerceDropdown(!showEcommerceDropdown);
              }}
            >
              E-commerce{" "}
              <span
                className={`arrow-down ${showEcommerceDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showEcommerceDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/ecommerce/customers"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Customer
                </Link>
                <Link
                  to="/ecommerce/orders"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Order
                </Link>
              </div>
            )}
          </div>

          <div
            className={`nav-dropdown ${showUserDropdown ? "dropdown-open" : ""}`}
            onMouseEnter={() => !showMobileMenu && setShowUserDropdown(true)}
            onMouseLeave={() => !showMobileMenu && setShowUserDropdown(false)}
          >
            <button
              className={`nav-link dropdown-toggle ${isUserActive() ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowUserDropdown(!showUserDropdown);
              }}
            >
              User{" "}
              <span
                className={`arrow-down ${showUserDropdown ? "rotated" : ""}`}
              ></span>
            </button>
            {showUserDropdown && (
              <div
                className="dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  to="/users"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  User Management
                </Link>
                <Link
                  to="/roles"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Roles Management
                </Link>
                <Link
                  to="/change-password"
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  Change Password
                </Link>
              </div>
            )}
          </div>

          {/* User Info Display */}
          <div className="user-info-display">
            <div className="user-details">
              <div className="user-name">{userName}</div>
              <div className="user-role">{roleName}</div>
            </div>
          </div>

          <button
            onClick={() => {
              handleLogout();
              closeMobileMenu();
            }}
            className="nav-link logout-btn"
          >
            Logout
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {showMobileMenu && (
          <div className="mobile-overlay" onClick={closeMobileMenu}></div>
        )}
      </nav>
      <main className="main-content">{children || <Outlet />}</main>
      <AskAIBubble />
    </div>
  );
}

export default Layout;
