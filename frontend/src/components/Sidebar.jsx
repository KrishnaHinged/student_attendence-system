import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import {
  HiOutlineHome,
  HiOutlineClipboardCheck,
  HiOutlineUsers,
  HiOutlineAcademicCap,
  HiOutlineUser,
  HiOutlineBookOpen,
  HiOutlineX,
  HiOutlineMenu,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi';

const navItems = {
  admin: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/attendance', icon: HiOutlineClipboardCheck, label: 'Attendance' },
    { to: '/students', icon: HiOutlineUsers, label: 'Students' },
    { to: '/classes', icon: HiOutlineAcademicCap, label: 'Classes' },
    { to: '/subjects', icon: HiOutlineBookOpen, label: 'Subjects' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ],
  teacher: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/attendance', icon: HiOutlineClipboardCheck, label: 'Attendance' },
    { to: '/students', icon: HiOutlineUsers, label: 'Students' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ],
  student: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/my-attendance', icon: HiOutlineClipboardCheck, label: 'My Attendance' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ],
};

export default function Sidebar({ mobileOpen, onMobileClose }) {
  const { user } = useSelector((state) => state.auth);
  const items = navItems[user?.role] || navItems.student;
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    onMobileClose?.();
  }, [location.pathname]);

  // Shared sidebar content
  const sidebarContent = (isCollapsed) => (
    <>
      {/* Logo */}
      <div className={`border-b border-gray-100 ${isCollapsed ? 'p-4' : 'p-6'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
            <HiOutlineAcademicCap className="text-white text-xl" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="font-bold text-lg text-gray-800">AttendEase</h1>
              <p className="text-xs text-gray-400">Management System</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={`flex-1 space-y-1 ${isCollapsed ? 'p-2' : 'p-4'}`}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${isCollapsed ? 'justify-center px-3!' : ''}`
            }
          >
            <item.icon className="text-xl shrink-0" />
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      <div className="border-t border-gray-100">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center p-3' : 'px-4 py-3 mx-4 my-3'}`}>
          <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
            <span className="text-emerald-600 font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onMobileClose} />
          <aside className="fixed left-0 top-0 h-full w-72 bg-white shadow-xl flex flex-col z-50 animate-slide-in">
            <button
              onClick={onMobileClose}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 text-gray-500 z-10"
            >
              <HiOutlineX className="text-xl" />
            </button>
            {sidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Tablet: collapsible sidebar (icons only ↔ full) */}
      <aside
        className={`hidden md:flex lg:hidden fixed left-0 top-0 h-screen bg-white border-r border-gray-100 flex-col z-30 transition-all duration-300 ${
          collapsed ? 'w-18' : 'w-64'
        }`}
      >
        {sidebarContent(collapsed)}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 text-gray-400"
        >
          {collapsed ? <HiOutlineChevronRight className="text-xs" /> : <HiOutlineChevronLeft className="text-xs" />}
        </button>
      </aside>

      {/* Desktop: full sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-100 flex-col z-30">
        {sidebarContent(false)}
      </aside>
    </>
  );
}
