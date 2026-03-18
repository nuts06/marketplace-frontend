import { lazy } from "react";
import type { RouteObject } from "react-router-dom";

// Layouts
const AuthLayout = lazy(() => import("@/layouts/AuthLayout"));
const CustomerLayout = lazy(() => import("@/layouts/CustomerLayout"));
const SellerLayout = lazy(() => import("@/layouts/SellerLayout"));
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));

// Components
const ProtectedRoute = lazy(() => import("@/routes/ProtectedRoute"));

// Auth Pages
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));

// Customer Pages
const HomePage = lazy(() => import("@/pages/home/HomePage"));
const ProductsPage = lazy(() => import("@/pages/products/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/products/ProductDetailPage"));
const CartPage = lazy(() => import("@/pages/cart/CartPage"));
const CheckoutPage = lazy(() => import("@/pages/checkout/CheckoutPage"));
const OrdersPage = lazy(() => import("@/pages/orders/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/orders/OrderDetailPage"));

// Seller Pages
const SellerDashboard = lazy(() => import("@/pages/seller/SellerDashboard"));
const SellerProducts = lazy(() => import("@/pages/seller/SellerProducts"));
const SellerOrders = lazy(() => import("@/pages/seller/SellerOrders"));
const SellerStoreSettings = lazy(() => import("@/pages/seller/SellerStoreSettings"));
const SellerApply = lazy(() => import("@/pages/seller/SellerApply"));

// Admin Pages
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("@/pages/admin/AdminUsers"));
const AdminStores = lazy(() => import("@/pages/admin/AdminStores"));
const AdminCategories = lazy(() => import("@/pages/admin/AdminCategories"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));

// Other Pages
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

export const routes: RouteObject[] = [
  // Auth Routes (public)
  {
    element: <AuthLayout />,
    children: [
      { path: "/auth/login", element: <LoginPage /> },
      { path: "/auth/register", element: <RegisterPage /> },
    ],
  },

  // Protected Routes with Customer Layout
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <CustomerLayout />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/products", element: <ProductsPage /> },
          { path: "/products/:id", element: <ProductDetailPage /> },
          { path: "/cart", element: <CartPage /> },
          { path: "/checkout", element: <CheckoutPage /> },
          { path: "/orders", element: <OrdersPage /> },
          { path: "/orders/:id", element: <OrderDetailPage /> },
        ],
      },
    ],
  },

  // Seller Routes (protected + seller layout)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <SellerLayout />,
        children: [
          { path: "/seller/dashboard", element: <SellerDashboard /> },
          { path: "/seller/products", element: <SellerProducts /> },
          { path: "/seller/orders", element: <SellerOrders /> },
          { path: "/seller/settings", element: <SellerStoreSettings /> },
        ],
      },
      // Seller Apply uses CustomerLayout (not seller sidebar)
      {
        element: <CustomerLayout />,
        children: [
          { path: "/seller/apply", element: <SellerApply /> },
        ],
      },
    ],
  },

  // Admin Routes (protected + admin layout)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: "/admin/dashboard", element: <AdminDashboard /> },
          { path: "/admin/users", element: <AdminUsers /> },
          { path: "/admin/stores", element: <AdminStores /> },
          { path: "/admin/categories", element: <AdminCategories /> },
          { path: "/admin/orders", element: <AdminOrders /> },
        ],
      },
    ],
  },

  // 404
  { path: "*", element: <NotFoundPage /> },
];
