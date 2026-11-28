import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider.jsx";
import { CartProvider } from "./context/CartProvider.jsx";
import "./App.css";

// Import layout template, route guards, and page components
import { Layout } from "./pages/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleRoute from "./components/RoleRoute.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { VendorPage } from "./pages/VendorPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SeedPage from "./pages/SeedPage.jsx";
import { CartPage } from "./pages/CartPage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { BecomeVendorPage } from "./pages/BecomeVendorPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="vendor/:id" element={<VendorPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />

              {/* Protected routes: require a signed-in user */}
              <Route element={<ProtectedRoute />}>
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="become-vendor" element={<BecomeVendorPage />} />
              </Route>

              {/* Vendor-only routes */}
              <Route element={<RoleRoute roles={["vendor"]} />}>
                <Route path="dashboard" element={<DashboardPage />} />
              </Route>

              {/* Admin-only routes */}
              <Route element={<RoleRoute roles={["admin"]} />}>
                <Route path="admin" element={<AdminPage />} />
                {import.meta.env.DEV && (
                  <Route path="seed" element={<SeedPage />} />
                )}
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
