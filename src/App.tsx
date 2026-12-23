import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Layout from "./components/Layout";
import { LoadingState } from "./components/ui";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PropertiesPage from "./pages/PropertiesPage";
import OffPlanPage from "./pages/OffPlanPage";
import { AgentsPage, AreasPage, DevelopersPage, TeamPage } from "./pages/EntitiesPages";
import BlogsPage from "./pages/BlogsPage";
import EnquiriesPage from "./pages/EnquiriesPage";
import PagesHomepage from "./pages/PagesHomepage";
import NavigationPage from "./pages/NavigationPage";
import SiteContentPage from "./pages/SiteContentPage";
import MediaPage from "./pages/MediaPage";
import IntegrationsPage from "./pages/IntegrationsPage";
import { AuditLogsPage, UsersPage } from "./pages/UsersAuditPages";

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F5]">
        <LoadingState label="Checking session..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/off-plan" element={<OffPlanPage />} />
        <Route path="/developers" element={<DevelopersPage />} />
        <Route path="/areas" element={<AreasPage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/enquiries" element={<EnquiriesPage />} />
        <Route path="/pages" element={<PagesHomepage />} />
        <Route path="/navigation" element={<NavigationPage />} />
        <Route path="/content" element={<SiteContentPage />} />
        <Route path="/media" element={<MediaPage />} />
        <Route path="/integrations" element={<IntegrationsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/audit" element={<AuditLogsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/*" element={<ProtectedRoutes />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
