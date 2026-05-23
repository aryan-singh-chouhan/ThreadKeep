import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const SharedLayout = () => {
  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <main className="flex-1 px-4 pb-24 pt-4 md:p-6 lg:p-8 custom-scrollbar overflow-y-auto max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default React.memo(SharedLayout);