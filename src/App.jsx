import React, { useState, useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import AuthPage from './components/AuthPage';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Billing from './pages/Billing';
import History from './pages/History';
import Reports from './pages/Reports';
import TrashAudit from './pages/TrashAudit';
import ProfileStaff from './pages/ProfileStaff';
import AiHub from './pages/AiHub';

import {
  LayoutDashboard, ShoppingBag, Users, ReceiptText, History as HistoryIcon,
  BarChart3, Trash2, Settings, Sparkles, Sun, Moon, Cloud, RefreshCw,
  LogOut, ChevronRight, Bell, Search
} from 'lucide-react';

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',       icon: LayoutDashboard, color: 'text-violet-500' },
  { id: 'billing',    label: 'Create Invoice',   icon: ReceiptText,     color: 'text-sky-500' },
  { id: 'history',    label: 'Billing History',  icon: HistoryIcon,     color: 'text-blue-500' },
  { id: 'products',   label: 'Products',         icon: ShoppingBag,     color: 'text-emerald-500' },
  { id: 'customers',  label: 'Customers',        icon: Users,           color: 'text-orange-500' },
  { id: 'reports',    label: 'Reports & P&L',    icon: BarChart3,       color: 'text-pink-500' },
  { id: 'ai',         label: 'AI Intelligence',  icon: Sparkles,        color: 'text-amber-500' },
  { id: 'trash',      label: 'Trash & Audit',    icon: Trash2,          color: 'text-red-400' },
  { id: 'profile',    label: 'Store Settings',   icon: Settings,        color: 'text-slate-500' },
];

function AppContent() {
  const { isAuthenticated, currentUser, logout, businessProfile, darkMode, setDarkMode, isCloudSynced, triggerCloudSync } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':  return <Dashboard setActiveTab={setActiveTab} />;
      case 'products':   return <Products />;
      case 'customers':  return <Customers />;
      case 'billing':    return <Billing />;
      case 'history':    return <History />;
      case 'reports':    return <Reports />;
      case 'trash':      return <TrashAudit />;
      case 'profile':    return <ProfileStaff />;
      case 'ai':         return <AiHub />;
      default:           return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  if (!isAuthenticated) return <AuthPage />;

  const activePage = NAV.find(n => n.id === activeTab);

  return (
    <div className="app-layout">

      {/* ════════════ SIDEBAR ════════════ */}
      <aside className="sidebar no-print">

        {/* Brand */}
        <div>
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{background:'linear-gradient(135deg,#0ea5e9,#0369a1)', boxShadow:'0 4px 12px rgba(14,165,233,0.35)'}}>
              <ReceiptText size={20} className="text-white" />
            </div>
            <div>
              <p className="font-black text-slate-800 text-sm leading-tight" style={{fontFamily:'Outfit,sans-serif'}}>SmartBill Pro</p>
              <p className="text-[10px] text-sky-500 font-bold uppercase tracking-wider">India • GST POS</p>
            </div>
          </div>

          {/* Nav label */}
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-3 mb-2">Navigation</p>

          {/* Nav items */}
          <nav className="flex flex-col gap-0.5">
            {NAV.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`sidebar-nav-btn${isActive ? ' active' : ''}`}
                >
                  <span className={`flex-shrink-0 ${isActive ? 'text-white' : item.color}`}>
                    <Icon size={17} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight size={13} className="opacity-60 flex-shrink-0" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: user + controls */}
        <div className="flex flex-col gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all"
          >
            {darkMode
              ? <Sun size={14} className="text-amber-400" />
              : <Moon size={14} />
            }
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          {/* Divider */}
          <div className="border-t border-slate-100 my-1" />

          {/* User card */}
          <div className="flex items-center gap-2.5 px-2">
            <img
              src={currentUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name||'U')}&background=0ea5e9&color=fff&bold=true`}
              alt=""
              className="w-9 h-9 rounded-xl object-cover flex-shrink-0 border-2 border-sky-100"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate leading-tight">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-400 truncate">{currentUser?.email}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 transition-all mt-1"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ════════════ MAIN ════════════ */}
      <div className="main-area">

        {/* Top Bar */}
        <header className="top-bar no-print">
          <div className="flex items-center gap-3">
            {/* Page title */}
            <div>
              <h2 className="text-lg font-black text-slate-800 leading-tight" style={{fontFamily:'Outfit,sans-serif'}}>
                {activePage?.label}
              </h2>
              {businessProfile.name && (
                <p className="text-xs text-slate-400 font-medium">
                  {businessProfile.name} — {new Date().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long'})}
                </p>
              )}
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Sync */}
            <button onClick={triggerCloudSync} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:bg-slate-50">
              {isCloudSynced
                ? <span className="flex items-center gap-1.5 text-emerald-500"><Cloud size={14}/> Synced</span>
                : <span className="flex items-center gap-1.5 text-sky-500"><RefreshCw size={14} className="animate-spin"/> Syncing</span>
              }
            </button>

            {/* User avatar chip in header */}
            <div className="flex items-center gap-2 bg-white border border-slate-100 px-3 py-1.5 rounded-xl shadow-sm">
              <img
                src={currentUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name||'U')}&background=0ea5e9&color=fff&bold=true`}
                alt=""
                className="w-6 h-6 rounded-lg object-cover"
              />
              <span className="text-xs font-bold text-slate-700 hidden sm:block">{currentUser?.name}</span>
            </div>

            {/* Topbar Logout Button */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 border border-rose-100 transition-all"
              title="Sign Out"
            >
              <LogOut size={13} />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <div className="animate-slide-up">
            {renderTab()}
          </div>
        </main>
      </div>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
