"use client";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import { useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen overflow-y-auto bg-gray-50 ">
      <div className="flex relative  ">
        
        {/* Sidebar - Responsive Approach */}
        <aside 
          className={`sidebar fixed inset-y-0 left-0 z-50 transition-all duration-500
            bg-gradient-to-b from-red-600 to-red-700
            transform ${isSidebarCollapsed ? 'translate-x-0' : '-translate-x-full'}

            # Mobile Screens
            w-[250px] 
            sm:w-[180px]
            sm:translate-x-0


            # Medium Screens (md)
            md:w-[200px]
            md:translate-x-0

            # Small Screens (sm)
           

            # Large Screens (lg)
            lg:w-[250px]
            lg:translate-x-0


            # Extra Large Screens (xl)
            xl:w-[280px]

            # Conditional Collapse for Larger Screens
            ${isSidebarCollapsed ? 'md:w-[80px] lg:w-[80px] xl:w-[80px]' : ''}
          `}
        >
          <Menu collapsed={isSidebarCollapsed} />
        </aside>

        {/* Mobile Menu Overlay */}
        {isSidebarCollapsed && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsSidebarCollapsed(false)}
          />
        )}

        {/* Main Content - Responsive Margin */}
        <main 
          className={`flex-1 transition-all duration-300 min-h-screen bg-red-50/30

            # Mobile Screens
            w-full pl-0

            # Small Screens (sm)
            sm:pl-[180px]

            # Medium Screens (md)
            md:pl-[200px]

            # Large Screens (lg)
            lg:pl-[250px]

            # Extra Large Screens (xl)
            xl:pl-[280px]

            # Conditional Collapse for Larger Screens
            ${isSidebarCollapsed 
              ? 'md:pl-[80px] lg:pl-[80px] xl:pl-[80px]' 
              : ''}

            # Full Width Navbar (when sidebar is collapsed)
            ${isSidebarCollapsed ? 'min-h-screen w-full relative' : ''}
          `}
        >
          {/* Top Navbar */}
          <Navbar 
            onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            fullWidth={isSidebarCollapsed} 
          />

          {/* Page Content */}
          <div className="p-4 sm:p-6 ">
            <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 ">
            
              {children}
             
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
