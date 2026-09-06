import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  ShieldCheck, LayoutDashboard, FileScan, ScanText, 
  FileCheck2, ShieldAlert, UserCheck, Activity, 
  History, Bell, BarChart3, Settings, HelpCircle,
  Menu, X
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Badge } from '@/src/components/ui/badge';

function Sidebar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Document Screening', path: '/screening', icon: FileScan },
    { name: 'OCR Extraction', path: '/ocr', icon: ScanText },
    { name: 'Validation', path: '/validation', icon: FileCheck2 },
    { name: 'Tampering Detection', path: '/tampering', icon: ShieldAlert },
    { name: 'Face Verification', path: '/face', icon: UserCheck },
    { name: 'Risk Assessment', path: '/risk', icon: Activity },
    { name: 'Screening History', path: '/history', icon: History },
    { name: 'Alerts', path: '/alerts', icon: Bell },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  const bottomItems = [
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Help & About', path: '/about', icon: HelpCircle },
  ];

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-800 rounded-md text-slate-200"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-[#0a0f1d] border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-white font-bold leading-none text-sm">AI SHIELD</span>
            <span className="text-[10px] text-cyan-400 font-medium tracking-widest mt-0.5">SECURE SCAN</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold uppercase transition-colors border border-transparent",
                isActive 
                  ? "bg-cyan-600/10 text-cyan-400 border-cyan-500/20" 
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <item.icon size={18} />
              {item.name}
            </NavLink>
          ))}

          <div className="my-4 border-t border-slate-800"></div>

          {bottomItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold uppercase transition-colors border border-transparent",
                isActive 
                  ? "bg-cyan-600/10 text-cyan-400 border-cyan-500/20" 
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <item.icon size={18} />
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800/50">
            <div className="text-[10px] uppercase text-slate-500 mb-2 font-bold">System Status</div>
            <div className="flex items-center gap-2 text-[10px] text-green-400 mb-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              AI Engine Online
            </div>
            <div className="flex items-center gap-2 text-[10px] text-green-400">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
              Secure Database Active
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Header() {
  return (
    <header className="h-16 border-b border-slate-800 bg-[#020617] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4 lg:ml-0 ml-12">
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-slate-300">
          <ScanText size={16} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search documents..." 
            className="bg-transparent border-none outline-none text-sm placeholder:text-slate-500 focus:ring-0 w-48"
          />
        </div>
        <button className="relative p-2 text-slate-400 hover:text-slate-100 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-slate-900"></span>
        </button>
        <div className="flex items-center gap-4 pl-6 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center text-white font-bold text-xs">
            AC
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 h-screen">
        <Header />
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
        <footer className="h-10 px-8 bg-[#0a0f1d] border-t border-slate-800 flex items-center justify-between text-[10px] shrink-0 hidden md:flex">
          <div className="flex items-center gap-4 text-slate-500 font-bold">
            <span>NODE: BORDER-GATE-04</span>
            <span>ENCRYPTION: AES-256</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
