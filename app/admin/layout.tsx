"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Database,
  Workflow,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  UserRound,
  ChevronDown,
//   PanelLeftClose,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "User Management",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Role & Permission",
    href: "/admin/roles",
    icon: ShieldCheck,
  },
  {
    title: "Master Data",
    href: "/admin/master-data",
    icon: Database,
  },
  {
    title: "Approval Workflow",
    href: "/admin/approval",
    icon: Workflow,
  },
  {
    title: "Activity Log",
    href: "/admin/activity-log",
    icon: ClipboardList,
  },
  {
    title: "System Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const currentMenu =
    menuItems.find(
      (item) =>
        item.href === "/admin"
          ? pathname === "/admin"
          : pathname.startsWith(item.href)
    )?.title || "Admin";

  const sidebarWidth = collapsed ? "md:w-[76px]" : "md:w-[250px]";

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-700">

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-gradient-to-b from-[#142F4D] via-[#173B5C] to-[#193F60]
          text-white shadow-xl
          transition-all duration-300 ease-in-out
          w-[270px] ${sidebarWidth}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="portal-header justify-between px-5 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <span className="text-xl font-extrabold tracking-tighter">
                <span className="text-white">CL</span>
                <span className="text-sky-300 italic">X</span>
              </span>
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h1 className="font-bold text-[15px] tracking-wide">
                  Login Admin
                </h1>
                <p className="text-[10px] text-blue-200/70 tracking-wider">
                  ADMINISTRATION
                </p>
              </div>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="px-3 mb-3 text-[10px] font-bold tracking-[0.16em] text-blue-200/50">
              MAIN MENU
            </p>
          )}

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.title : ""}
                  className={`
                    flex items-center gap-3 px-3 py-3 rounded-xl
                    transition-all duration-200 group
                    ${
                      active
                        ? "bg-white text-[#173B5C] shadow-lg shadow-black/10"
                        : "text-blue-100/75 hover:bg-white/10 hover:text-white"
                    }
                    ${collapsed ? "md:justify-center" : ""}
                  `}
                >
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.4 : 1.8}
                    className="shrink-0"
                  />

                  <span
                    className={`text-[13px] font-medium whitespace-nowrap ${
                      collapsed ? "md:hidden" : ""
                    }`}
                  >
                    {item.title}
                  </span>

                  {active && !collapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2684C5]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom */}
        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            onClick={() => {
              void logout().catch(() => window.alert("Logout gagal. Silakan coba lagi."));
            }}
            className={`
              w-full flex items-center gap-3 px-3 py-3 rounded-xl
              text-blue-100/75 hover:bg-red-400/10
              hover:text-red-200 transition-all
              ${collapsed ? "md:justify-center" : ""}
            `}
          >
            <LogOut size={19} className="shrink-0" />
            <span className={`text-[13px] font-medium ${collapsed ? "md:hidden" : ""}`}>
              Logout
            </span>
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-full mt-2 items-center justify-center gap-2 p-2 rounded-lg text-blue-200/60 hover:text-white hover:bg-white/10 transition"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={18} />
            ) : (
              <>
                <ChevronLeft size={18} />
                <span className="text-xs">Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div
  className={`min-h-screen flex flex-col transition-all duration-300 ${
    collapsed ? "md:ml-[76px]" : "md:ml-[250px]"
  }`}
>
        {/* Top Header */}
        <header className="portal-header bg-white/95 backdrop-blur border-b border-slate-200/80 sticky top-0 z-30 justify-between px-4 md:px-7">

          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span>CLX</span>
                <span>/</span>
                <span className="text-[#286C91] font-semibold">
                  Administration
                </span>
              </div>

              <h2 className="text-sm md:text-base font-bold text-slate-800 truncate">
                {currentMenu}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">

            {/* Notification */}
            <button className="relative p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 transition">
              <Bell size={19} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
            </button>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 md:gap-3 rounded-xl p-1.5 hover:bg-slate-50 transition"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1C4C70] to-[#398AB9] flex items-center justify-center text-white shadow-sm">
                  <UserRound size={18} />
                </div>

                <div className="hidden sm:block text-left">
                  <p className="text-[12px] font-bold text-slate-700">
                    Administrator
                  </p>
                  <p className="text-[10px] text-slate-400">
                    System Admin
                  </p>
                </div>

                <ChevronDown size={15} className="text-slate-400 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-50">
                  <button
                    onClick={() => setProfileOpen(false)}
                    className="w-full text-left px-3 py-2 text-sm text-slate-600 rounded-lg hover:bg-slate-50"
                  >
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      void logout().catch(() => window.alert("Logout gagal. Silakan coba lagi."));
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-red-500 rounded-lg hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full p-4 md:p-6 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-slate-200/70 bg-white/60">
          <p className="text-[11px] text-slate-400 text-center md:text-left">
            © 2026 CLX - Administration Portal
          </p>
        </footer>
      </div>
    </div>
  );
}
