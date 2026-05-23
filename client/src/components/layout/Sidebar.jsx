import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingBag, FolderGit2 } from 'lucide-react';

const Sidebar = () => {
  const navigationItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'All Orders', path: '/orders', icon: ShoppingBag },
    { name: 'Karigar / Workers', path: '/workers', icon: FolderGit2 },
  ];

  return (
    <aside className="fixed bottom-0 left-0 z-30 flex h-16 w-full border-t border-slate-200 bg-white md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:flex-col md:border-r md:border-t-0 p-2 md:p-4">
      <nav className="flex w-full justify-around gap-1 md:flex-col md:justify-start md:gap-1.5">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-all md:flex-row md:justify-start md:gap-3 md:px-4 md:py-3 md:text-sm ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default React.memo(Sidebar);