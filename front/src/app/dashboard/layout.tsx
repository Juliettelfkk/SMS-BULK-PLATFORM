// DashboardLayout.tsx
"use client";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import { useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRTL, setIsRTL] = useState(false);

  const handleLanguageChange = (rtl: boolean) => {
    setIsRTL(rtl);
  };

  return (
    <div className="h-screen  bg-gray-50" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex relative h-full">
        {/* Sidebar */}
        <aside
          className={`sidebar fixed inset-y-0 ${isRTL ? 'right-0' : 'left-0'} z-50 transition-all duration-500
            bg-gradient-to-b from-red-600 to-red-700
            transform ${
              isSidebarCollapsed 
                ? "translate-x-0" 
                : (isRTL ? "translate-x-full" : "-translate-x-full")
            }
            w-[250px] 
            sm:w-[180px]
            sm:translate-x-0
            md:w-[200px]
            md:translate-x-0
            lg:w-[250px]
            xl:w-[280px]
            ${isSidebarCollapsed ? "md:w-[80px] lg:w-[80px] xl:w-[80px]" : ""}
          `}
        >
          <Menu collapsed={isSidebarCollapsed} isRTL={isRTL} />
        </aside>

        {/* Main Content */}
        <main
          className={`flex-1 transition-all duration-300 min-h-screen bg-red-50/30
            w-full pl-0
            ${isRTL ? 'sm:pr-[180px]' : 'sm:pl-[180px]'}
            ${isRTL ? 'md:pr-[200px]' : 'md:pl-[200px]'}
            ${isRTL ? 'lg:pr-[250px]' : 'lg:pl-[250px]'}
            ${isRTL ? 'xl:pr-[280px]' : 'xl:pl-[280px]'}
            ${
              isSidebarCollapsed 
                ? isRTL 
                  ? "md:pr-[80px] lg:pr-[80px] xl:pr-[80px]" 
                  : "md:pl-[80px] lg:pl-[80px] xl:pl-[80px]"
                : ""
            }
            ${isSidebarCollapsed ? "min-h-screen w-full relative" : ""}
          `}
        >
          <Navbar
            onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            isSidebarCollapsed={isSidebarCollapsed}
            isRTL={isRTL}
            onLanguageChange={handleLanguageChange}
          />
        <div className="p-4 sm:p-6  h-[calc(100vh-80px)] ">
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}