import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { CatalogueProductsPage } from "./pages/CatalogueManagement";
import { AboutPageEditor, HomePageEditor } from "./pages/StorefrontContent";
import { AnalyticsPage, BannersPage, CouponsPage, CustomersPage, OrdersPage, ReviewsPage } from "./pages/ManagementPages";
import { apiRequest } from "./lib/api";

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_theme") || localStorage.getItem("theme");
      if (saved !== null) return saved === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("lagao_admin_token");
    if (!token) {
      setCheckingAuth(false);
    } else {
      apiRequest("/auth/me")
        .then(() => { if (active) setAuthenticated(true); })
        .catch(() => { localStorage.removeItem("lagao_admin_token"); if (active) setAuthenticated(false); })
        .finally(() => { if (active) setCheckingAuth(false); });
    }
    const onExpired = () => setAuthenticated(false);
    window.addEventListener("lagao:auth-expired", onExpired);
    return () => { active = false; window.removeEventListener("lagao:auth-expired", onExpired); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("admin_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem("lagao_admin_token");
    setAuthenticated(false);
  };

  if (checkingAuth) return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Verifying admin session…</main>;
  if (!authenticated) return <Login onLogin={() => setAuthenticated(true)} />;

  return (
    <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} darkMode={darkMode} setDarkMode={setDarkMode} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/plants" element={<CatalogueProductsPage />} />
        <Route path="/homepage" element={<HomePageEditor />} />
        <Route path="/about" element={<AboutPageEditor />} />
        <Route path="/categories" element={<Navigate to="/plants" replace />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/banners" element={<BannersPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
