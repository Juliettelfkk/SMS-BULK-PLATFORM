"use client";
import { useState } from "react";
import Image from "next/image";
import Link from 'next/link';  // Replace useRouter import with Link
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import authService from "@/services/api/authService";
import { 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  Settings, 
  LogOut,
  Contact2,
  FileText,
  Key,
  BarChart3,
  Shield,
} from 'lucide-react';

const menuItems = [
  {
    title: "Main",
    items: [
      {
        icon: LayoutDashboard,
        label: "Dashboard",
        href: "/dashboard",
      },
      {
        icon: PlusCircle,
        label: "Campagne",
        href: "/dashboard/campagne",
      },
      {
        icon: Contact2,
        label: "Contact",
        href: "/dashboard/contact",
      },
      {
        icon: FileText,
        label: "Template",
        href: "/dashboard/template",
      },
      {
        icon: Key,
        label: "Keywords",
        href: "/dashboard/keywords",
      },
      {
        icon: BarChart3,
        label: "Analytics",
        href: "/dashboard/analytics",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        icon: Users,
        label: "Users",
        href: "/dashboard/users",
      },
      {
        icon: Shield,
        label: "Roles",
        href: "/dashboard/roles",
      },
      {
        icon: Settings,
        label: "Settings",
        href: "/dashboard/settings",
      },
    ],
  },
];

export default function Menu({ collapsed  }: { collapsed: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeSubmenu, setActiveSubmenu] = useState<number | null>(null);

  const handleMouseEnter = (index : number) => {
    setActiveSubmenu(index );
  };

  const handleMouseLeave = () => {
    setActiveSubmenu(null);
  };

  const isActive = (href: string): boolean => pathname === href;

  const handleLogout = async () => {
    try {
      await authService.logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo section */}
      <div className="flex-none bg-red-600 p-4">
        <div className="flex items-center justify-center lg:justify-start gap-3">
          <div className="bg-white rounded-full p-2 shadow-md">
            <Image
              src="/images/Logo.png"
              alt="Djezzy"
              width={32}
              height={32}
              className="w-8 h-8"
            />
          </div>
          {!collapsed && (
            <span className="hidden lg:block text-white text-xl font-bold">
              BULK SMS Djezzy
            </span>
          )}
        </div>
      </div>

      {/* Menu Items - with scrollable container */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="px-2 py-6">
          {menuItems.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-6">
              {!collapsed && section.title && (
                <span className="hidden lg:block text-white/70 text-xs px-4 mb-4 font-medium uppercase tracking-wider">
                  {section.title}
                </span>
              )}
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={itemIndex}
                      className="relative"
                      onMouseEnter={() => handleMouseEnter(itemIndex)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <Link  // Replace <a> with <Link>
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                          ${isActive(item.href)
                            ? 'bg-white text-gray-900'
                            : 'text-white hover:bg-white/10'}`}
                      >
                        <div className="flex items-center justify-center w-6 h-6">
                          <Icon 
                            className={`h-5 w-5 ${
                              isActive(item.href) 
                                ? 'text-gray-900'
                                : 'text-white'
                            }`} 
                          />
                        </div>
                        {!collapsed && (
                          <span className="hidden lg:block text-sm font-medium">
                            {item.label}
                          </span>
                        )}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logout section - fixed at bottom */}
      <div className="flex-none p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 text-white hover:bg-white/10 rounded-lg transition-all duration-200 w-full"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && (
            <span className="hidden lg:block text-sm font-medium">Logout</span>
          )}
        </button>
      </div>
    </div>
  );
}