import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { GlowText } from './GlowText';
import { LayoutDashboard, TrendingUp, History, Award, Zap, LogOut } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/invest', label: 'Invest', icon: TrendingUp },
  { to: '/time-machine', label: 'Time Machine', icon: Zap },
  { to: '/history', label: 'History', icon: History },
  { to: '/achievements', label: 'Achievements', icon: Award },
];
export function AppLayout() {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-card !rounded-none border-t-0 border-x-0 !border-b border-border/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/dashboard" className="flex items-center gap-2 no-underline">
            <GlowText color="cyan" className="text-lg font-heading font-bold">FutureFund</GlowText>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-sans transition-all cursor-pointer no-underline ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted hover:text-foreground hover:bg-white/5'
                  }`
                }
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <button
            onClick={handleSignOut}
            className="px-3 py-1.5 text-sm text-muted hover:text-danger font-sans cursor-pointer bg-transparent border border-border rounded-lg hover:border-danger/50 transition-all flex items-center gap-1.5"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-card !rounded-none border-b-0 border-x-0 !border-t border-border/50 backdrop-blur-xl">
        <div className="flex items-center justify-around h-14 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-sans transition-all cursor-pointer no-underline ${
                  isActive ? 'text-primary' : 'text-muted'
                }`
              }
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Page content */}
      <main className="pt-14 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}