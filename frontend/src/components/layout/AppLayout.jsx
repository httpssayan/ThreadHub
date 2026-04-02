import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import MobileNav from '@/components/layout/MobileNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950 font-body">
      <div className="max-w-6xl mx-auto flex">
        {/* Left sidebar */}
        <aside className="hidden md:flex flex-col w-64 xl:w-72 min-h-screen sticky top-0 h-screen overflow-y-auto border-r border-ink-200 dark:border-ink-800">
          <Sidebar />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-h-screen border-r border-ink-200 dark:border-ink-800 max-w-2xl">
          <Outlet />
        </main>

        {/* Right panel */}
        <aside className="hidden lg:block w-72 xl:w-80 min-h-screen sticky top-0 h-screen overflow-y-auto">
          <RightPanel />
        </aside>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}
