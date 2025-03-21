"use client";
import { useState } from "react";
import Image from "next/image";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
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
  HistoryIcon, 
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { useLogout } from "@/hooks/useLogout";
import { useTranslations } from 'next-intl';

const menuItems = [
  {
    title: "main",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
      { 
        icon: PlusCircle, 
        label: "Campagne", 
        subItems: [
          { label: "campaigneManagement", href: "/dashboard/campagne" },
          { label: "typesManagement", href: "/dashboard/campagne/Types" },
        ]
      },
      { 
        icon: Contact2, 
        label: "Contact", 
        subItems: [
          { label: "contactManagement", href: "/dashboard/contact" },
          { label: "contactListsManagement", href: "/dashboard/contact/lists" },
          { label: "groupManagement", href: "/dashboard/contact/groups" },
          { label: "blacklistManagement", href: "/dashboard/contact/blacklist" }
        ]
      },
      { icon: FileText, label: "Template", href: "/dashboard/template" },
      { icon: Key, label: "InstantSMS", href: "/dashboard/InstantSMS" },
      { icon: BarChart3, label: "Analytics", href: "/dashboard/analytics" },
    ],
  },
  {
    title: "Management",
    items: [
      { icon: Users, label: "Users", href: "/dashboard/users" },
      { icon: Shield, label: "Roles", href: "/dashboard/roles" },
      { icon: HistoryIcon, label: "history", href: "/dashboard/History" },
      { icon: Settings, label: "Settings", href: "/dashboard/settings" }
    ],
  },
];

export default function Menu({ collapsed, isRTL }: { collapsed: boolean, isRTL: boolean }) {
  const t = useTranslations("Menu");
  const router = useRouter();
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const handleLogout = useLogout();

  // Toggle submenu expansion on click
  const toggleSubmenu = (label: string) => {
    setExpandedItem(expandedItem === label ? null : label);
  };

  // Helper function to check if a path is active
  const isActive = (href: string): boolean => pathname === href;
  
  // Helper function to check if any subitem is active
  const isActiveParent = (subItems: any[]): boolean => 
    subItems?.some(sub => pathname === sub.href);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo section */}
      <div className="flex-none p-4">
        <Link href="/">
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
        </Link>
      </div>

      {/* Menu Items */}
      <div className="flex-grow overflow-y-auto  overflow-x-hidden no-scrollbar">
        <div className="px-2 py-6">
          {menuItems.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-6">
              {!collapsed && (
                <h3 className="px-4 text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
                  {t(section.title)}
                </h3>
              )}
              
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  const hasSubItems = !!item.subItems;
                  const isItemActive = hasSubItems 
                    ? isActiveParent(item.subItems)
                    : isActive(item.href);

                  return (
                    <div
                      key={itemIndex}
                      className="relative"
                      onMouseEnter={() => !collapsed && setHoveredItem(item.label)}
                      onMouseLeave={() => !collapsed && setHoveredItem(null)}
                    >
                      {hasSubItems ? (
                        // Parent item with subitems - handle click to toggle submenu
                        <div
                          onClick={() => toggleSubmenu(item.label)}
                          className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer
                            ${isItemActive ? 'bg-white text-gray-900' : 'text-white hover:bg-white/10'}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-6 h-6">
                              <Icon className={`h-5 w-5 ${isItemActive ? 'text-gray-900' : 'text-white'}`} />
                            </div>
                            {!collapsed && (
                              <span className="hidden lg:block text-sm font-medium">
                                {t(item.label)}
                              </span>
                            )}
                          </div>
                          {!collapsed && (
                            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expandedItem === item.label ? 'transform rotate-180' : ''}`} />
                          )}
                        </div>
                      ) : (
                        // Regular menu item - wrapped with Link for navigation
                        <Link href={item.href}>
                          <div
                            className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer
                              ${isItemActive ? 'bg-white text-gray-900' : 'text-white hover:bg-white/10'}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-6 h-6">
                                <Icon className={`h-5 w-5 ${isItemActive ? 'text-gray-900' : 'text-white'}`} />
                              </div>
                              {!collapsed && (
                                <span className="hidden lg:block text-sm font-medium">
                                  {t(item.label)}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      )}

                      {/* Submenu - show on hover OR when clicked */}
                      {hasSubItems && (
                        <>
                          {/* For desktop: Show on hover when not collapsed */}
                          {hoveredItem === item.label && !collapsed && !expandedItem && (
                            <div className={`absolute ${isRTL ? 'right-full mr-2' : 'left-full ml-2'} top-0 bg-white rounded-lg shadow-lg py-2 min-w-[200px] z-10`}>
                              {item.subItems.map((subItem, subIndex) => (
                                <Link
                                  key={subIndex}
                                  href={subItem.href}
                                  className={`flex items-center px-4 py-2 text-sm hover:bg-gray-100 ${
                                    pathname === subItem.href ? 'bg-gray-100 font-medium' : ''
                                  }`}
                                >
                                  <span className="ml-2">{t(subItem.label)}</span>
                                </Link>
                              ))}
                            </div>
                          )}
                          
                          {/* For mobile/collapsed: Show when clicked */}
                          {expandedItem === item.label && (
                            <div className={`${collapsed ? 'absolute left-full ml-2 top-0' : 'relative mt-1'} 
                              bg-white/90 rounded-lg shadow-lg py-2 z-10 
                              ${collapsed ? 'min-w-[200px]' : 'w-full'}`}
                            >
                              {item.subItems.map((subItem, subIndex) => (
                                <Link
                                  key={subIndex}
                                  href={subItem.href}
                                  className={`flex items-center px-4 py-2 text-sm hover:bg-gray-100 ${
                                    pathname === subItem.href ? 'bg-gray-100 font-medium' : ''
                                  }`}
                                  onClick={(e) => {
                                    // Close submenu after navigation
                                    setExpandedItem(null);
                                  }}
                                >
                                  <span className="ml-2">{t(subItem.label)}</span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logout section */}
      <div className="flex-none p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 text-white hover:bg-white/10 rounded-lg transition-all duration-200 w-full"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && (
            <span className="hidden lg:block text-sm font-medium">{t("logout")}</span>
          )}
        </button>
      </div>
    </div>
  );
}