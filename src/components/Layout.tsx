import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Briefcase,
  Building2,
  FileText,
  Globe,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Navigation,
  RefreshCw,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard.view" },
      { to: "/enquiries", label: "Enquiries & Leads", icon: MessageSquare, perm: "enquiries.view" },
    ],
  },
  {
    label: "Real Estate",
    items: [
      { to: "/properties", label: "Secondary Properties", icon: Home, perm: "properties.view" },
      { to: "/off-plan", label: "Off-Plan Projects", icon: Sparkles, perm: "offplan.view" },
      { to: "/developers", label: "Developers", icon: Building2, perm: "developers.view" },
      { to: "/areas", label: "Areas & Communities", icon: MapPin, perm: "areas.view" },
      { to: "/agents", label: "Agents", icon: UserCheck, perm: "agents.view" },
      { to: "/team", label: "Internal Team", icon: Users, perm: "team.view" },
    ],
  },
  {
    label: "Website & CMS",
    items: [
      { to: "/blogs", label: "Blogs & Reports", icon: FileText, perm: "blogs.view" },
      { to: "/pages", label: "Pages & Homepage", icon: Globe, perm: "pages.view" },
      { to: "/navigation", label: "Navigation & Footer", icon: Navigation, perm: "settings.view" },
      { to: "/content", label: "Site Content", icon: Layers, perm: "pages.view" },
      { to: "/media", label: "Media Library", icon: ImageIcon, perm: "media.view" },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/integrations", label: "PropertyAster & Sync", icon: RefreshCw, perm: "integrations.view" },
      { to: "/users", label: "Users & Roles", icon: Shield, perm: "users.view" },
      { to: "/audit", label: "Audit Logs", icon: Activity, perm: "audit.view" },
    ],
  },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#071D3A] text-white">
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="font-display text-2xl font-bold tracking-wide text-white">BULGANINS</div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-[#CBD5E1]">UAE CMS Console</div>
        </div>
        <button className="lg:hidden text-white/70 hover:text-white" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 admin-scroll">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((i) => !i.perm || hasPermission(i.perm));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label} className="space-y-1">
              <div className="px-3 text-[10px] uppercase tracking-[0.18em] text-white/45 font-semibold mb-1.5">
                {group.label}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[#4B0C19] text-white shadow-sm"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-full bg-[#4B0C19] text-white flex items-center justify-center text-xs font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase() ?? "A"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">{user?.name}</div>
            <div className="text-[10px] text-white/60 truncate">{user?.roleName}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F6F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-black/10 px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1.5 rounded-lg text-[#1D2025] hover:bg-[#F6F6F5]"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-medium text-[#69717A] hidden sm:inline">
              Bulganins Real Estate — Content & Inventory Management
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#69717A]">
            <span className="hidden md:inline">{user?.email}</span>
            <span className="px-2.5 py-1 rounded-full bg-[#071D3A]/10 text-[#071D3A] font-semibold text-[10px] uppercase tracking-wider">
              {user?.roleName}
            </span>
          </div>
        </header>
        <main className="flex-1 p-5 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
