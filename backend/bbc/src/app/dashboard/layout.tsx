"use client";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import Loader from "@/components/ui/Loader";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthService from "@/services/api/authService";
import { useTranslations } from 'next-intl';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations('errors'); // Add this line to use translations
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRTL, setIsRTL] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshingPermissions, setRefreshingPermissions] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams?.get('error');

  const handleLanguageChange = (rtl: boolean) => {
    setIsRTL(rtl);
  };

  // Handle initial loading
  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  // Handle permission refresh when error=forbidden is detected
  useEffect(() => {
    if (errorParam === 'forbidden') {
      const refreshPermissions = async () => {
        setRefreshingPermissions(true);
        try {
          // Get updated profile data
          const profileData = await AuthService.getProfile();
          
          if (profileData.user) {
            // Update the user cookie with fresh data
            const userJson = JSON.stringify(profileData.user);
            AuthService.setCookie("user", userJson, { expires: 7 });
            
            // Redirect to the same page without the error param
            const currentPath = window.location.pathname;
            router.push(currentPath);
          }
        } catch (error) {
          console.error('Failed to refresh permissions:', error);
        } finally {
          setRefreshingPermissions(false);
        }
      };
      
      refreshPermissions();
    }
  }, [errorParam, router]);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="h-screen bg-gray-50" dir={isRTL ? "rtl" : "ltr"}>
      {/* Permission refresh notification */}
      {refreshingPermissions && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-yellow-100 text-yellow-800 p-3 text-center">
          {t('refreshingPermissions')}
        </div>
      )}
      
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
          className={` flex-1 transition-all duration-300 min-h-screen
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
          <div className="p-4 sm:p-6 h-[calc(100vh-80px)]">
            {/* Show a notification if there was a permission error */}
            {errorParam === 'forbidden' && !refreshingPermissions && (
              <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-lg">
                {t('forbiddenAccess')}
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}