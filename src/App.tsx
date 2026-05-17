import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import type { AuthUser } from "./types";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Cities from "./pages/Cities";
import Categories from "./pages/Categories";
import Shopkeepers from "./pages/Shopkeepers";
import Tourists from "./pages/Tourists";
import Products from "./pages/Products";
import Pois from "./pages/Pois";
import Admins from "./pages/Admins";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);

  const handleLogout = () => setUser(null);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login onLogin={setUser} />
            )
          }
        />
        <Route
          path="/*"
          element={
            <ProtectedRoute user={user}>
              <Layout user={user!} onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/cities" element={<Cities />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/shopkeepers" element={<Shopkeepers />} />
                  <Route path="/tourists" element={<Tourists />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/pois" element={<Pois />} />
                  <Route path="/admins" element={<Admins user={user!} />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
