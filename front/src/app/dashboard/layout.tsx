"use client";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import {  useState } from "react";


export default function DashboardLayout({ children }: {  children: React.ReactNode;
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar with gradient background */}
        <aside 
          className={`fixed inset-y-0 z-50 transition-all duration-300 bg-gradient-to-b from-red-600 to-red-700
          ${isSidebarCollapsed 
            ? 'w-[80px]' 
            : 'w-[250px]'}`}
        >
          <Menu collapsed={isSidebarCollapsed} />
        </aside>

        {/* Main Content */}
        <main 
          className={`flex-1 transition-all duration-300 min-h-screen bg-red-50/30
          ${isSidebarCollapsed 
            ? 'ml-[80px]' 
            : 'ml-[250px]'}`}
        >
          {/* Top Navbar */}
          <Navbar 
            onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          />

          {/* Page Content */}
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}