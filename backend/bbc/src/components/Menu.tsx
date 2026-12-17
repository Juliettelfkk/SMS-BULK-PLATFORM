"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from 'next/link';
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
  ChevronDown,
  ListChecks,
  Type,
  ListIcon,
  UserPlus,
  Group,
  UserX,
  Mail,
  Calendar,
  Send,
  MessageSquare,
  PieChart,
  LineChart,
  UserCog
} from 'lucide-react';
import { useLogout } from "@/hooks/useLogout";
import { useTranslations } from 'next-intl';

// Define the menu structure with required permissions and icons for all items
const menuItemsWithPermissions = [
  {
    title: "main",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", permissions: [] },
      { 
        icon: PlusCircle, 
        label: "Campagne", 
        permissions: ["manage_campaigns"],
        subItems: [
          { 
            icon: ListChecks, 
            label: "campaigneManagement", 
            href: "/dashboard/campagne", 
            permissions: ["manage_campaigns"] 
          },
          { 
            icon: Type, 
            label: "typesManagement", 
            href: "/dashboard/campagne/Types", 
            permissions: ["manage_types"] 
          },
        ]
      },
      { 
        icon: Contact2, 
        label: "Contact", 
        permissions: ["manage_contacts"],
        subItems: [
          { 
            icon: ListIcon, 
            label: "contactManagement", 
            href: "/dashboard/contact", 
            permissions: ["manage_contacts"] 
          },
          { 
            icon: UserPlus, 
            label: "contactListsManagement", 
            href: "/dashboard/contact/lists", 
            permissions: ["manage_contacts", "import_contacts"] 
          },
          { 
            icon: Group, 
            label: "groupManagement", 
            href: "/dashboard/contact/groups", 
            permissions: ["manage_contact_groups"] 
          },
          { 
            icon: UserX, 
            label: "blacklistManagement", 
            href: "/dashboard/contact/blacklist", 
            permissions: ["manage_blacklists"] 
          }
        ]
      },
      { 
        icon: FileText, 
        label: "Template", 
        href: "/dashboard/template", 
        permissions: ["manage_templates"] 
      },
      { 
        icon: Key, 
        label: "InstantSMS", 
        href: "/dashboard/InstantSMS", 
        permissions: ["send_instant_sms", "view_instant_sms"] 
      },
      { 
        icon: PieChart, 
        label: "Analytics", 
        href: "/dashboard/analytics", 
        permissions: ["manage_analytics"] 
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
        permissions: ["view_users", "manage_users"],
      },
      { 
        icon: Shield, 
        label: "Roles", 
        href: "/dashboard/roles", 
        permissions: ["view_roles", "manage_roles"] 
      },
      { 
        icon: HistoryIcon, 
        label: "history", 
        href: "/dashboard/History", 
        permissions: ["view_history"] 
      },
    ],
  },
];

interface MenuItem {
  icon: any;
  label: string;
  href?: string;
  permissions: string[];
  subItems?: SubMenuItem[];
}

interface SubMenuItem {
  icon: any; // Added icon property
  label: string;
  href: string;
  permissions: string[];
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

export default function Menu({ collapsed, isRTL }: { collapsed: boolean, isRTL: boolean }) {
  const t = useTranslations("Menu");
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const handleLogout = useLogout();
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [filteredMenu, setFilteredMenu] = useState<MenuSection[]>([]);

  // Fetch user permissions from cookie on component mount
  useEffect(() => {
    const userCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('user='));
    
    if (userCookie) {
      try {
        const userJson = decodeURIComponent(userCookie.split('=')[1]);
        const userData = JSON.parse(userJson);
        setUserPermissions(userData.permissions || []);
      } catch (e) {
        console.error('Failed to parse user cookie', e);
        setUserPermissions([]);
      }
    }
  }, []);

  // Filter menu items based on user permissions
  useEffect(() => {
    if (userPermissions.length === 0) {
      setFilteredMenu([]);
      return;
    }

    const filtered = menuItemsWithPermissions.map(section => {
      const filteredItems = section.items
        .filter(item => {
          // If no permissions required or user has at least one of the required permissions
          return item.permissions.length === 0 || 
                 item.permissions.some(perm => userPermissions.includes(perm));
        })
        .map(item => {
          // Filter subItems if present
          if (item.subItems) {
            return {
              ...item,
              subItems: item.subItems.filter(subItem => 
                subItem.permissions.some(perm => userPermissions.includes(perm))
              )
            };
          }
          return item;
        })
        // Only keep items with subItems if they have at least one accessible subItem
        .filter(item => !item.subItems || (item.subItems && item.subItems.length > 0));

      return {
        ...section,
        items: filteredItems
      };
    })
    // Only keep sections with at least one item
    .filter(section => section.items.length > 0);

    setFilteredMenu(filtered);
  }, [userPermissions]);

  // Toggle submenu expansion on click
  const toggleSubmenu = (label: string) => {
    setExpandedItem(expandedItem === label ? null : label);
  };

  // Helper function to check if a path is active
  const isActive = (href: string): boolean => pathname === href;
  
  // Helper function to check if any subitem is active
  const isActiveParent = (subItems: SubMenuItem[] | undefined): boolean => 
    subItems ? subItems.some(sub => pathname === sub.href) : false;

  if (filteredMenu.length === 0) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Logo section */}
        <div className="flex-none p-4">
          <Link href="/">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="bg-white rounded-full p-2 shadow-md">
                <Image
                  src="/images/Logo.png"
                  alt="campaignName"
                  width={32}
                  height={32}
                  className="w-8 h-8"
                />
              </div>
              
              {!collapsed && (
                <span className="text-white text-xl font-bold">
                  BULK SMS <br />campaignName
                </span>
              )}
            </div>
          </Link>
        </div>
        
        {/* Loading indicator or empty state */}
        <div className="flex-grow flex items-center justify-center">
          <div className="text-white/50">Loading menu...</div>
        </div>
        
        {/* Logout section */}
        <div className="flex-none p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 text-white hover:bg-white/10 rounded-lg transition-all duration-200 w-full"
          >
            <LogOut className="h-5 w-5" />
            {!collapsed && (
              <span className="text-sm font-medium">{t("logout")}</span>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo section */}
      <div className="flex-none p-4">
        <Link href="/">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="bg-white rounded-full p-2 shadow-md">
              <Image
                src="/images/Logo.png"
                alt="campaignName"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </div>
            
            {!collapsed && (
              <span className="text-white text-xl font-bold truncate">
                BULK SMS <br />campaignName
              </span>
            )}
          </div>
        </Link>
      </div>

      {/* Menu Items */}
      <div className="flex-grow overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className="px-2 py-6">
          {filteredMenu.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-6">
              {!collapsed && (
                <h3 className="px-4 text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
                  {t(section.title)}
                </h3>
              )}
              
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  const hasSubItems = !!item.subItems && item.subItems.length > 0;
                  const isItemActive = hasSubItems 
                    ? isActiveParent(item.subItems)
                    : isActive(item.href || '');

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
                              <span className="text-sm font-medium truncate">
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
                        <Link href={item.href || ''}>
                          <div
                            className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer
                              ${isItemActive ? 'bg-white text-gray-900' : 'text-white hover:bg-white/10'}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-6 h-6">
                                <Icon className={`h-5 w-5 ${isItemActive ? 'text-gray-900' : 'text-white'}`} />
                              </div>
                              {!collapsed && (
                                <span className="text-sm font-medium truncate">
                                  {t(item.label)}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      )}

                      {/* Submenu - show on hover OR when clicked */}
                      {hasSubItems && item.subItems && (
                        <>
                          {/* For desktop: Show on hover when not collapsed */}
                          {hoveredItem === item.label && !collapsed && !expandedItem && (
                            <div className={`absolute ${isRTL ? 'right-full mr-2' : 'left-full ml-2'} top-0 bg-white rounded-lg shadow-lg py-2 min-w-[220px] z-10`}>
                              {item.subItems.map((subItem, subIndex) => {
                                const SubIcon = subItem.icon;
                                return (
                                  <Link
                                    key={subIndex}
                                    href={subItem.href}
                                    className={`flex items-center px-4 py-2.5 text-sm hover:bg-gray-100 ${
                                      pathname === subItem.href ? 'bg-gray-100 font-medium' : ''
                                    }`}
                                  >
                                    <div className="mr-3 flex items-center justify-center w-5 h-5 text-gray-600">
                                      <SubIcon className="h-4 w-4" />
                                    </div>
                                    <span>{t(subItem.label)}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                          
                          {/* For mobile/collapsed: Show when clicked */}
                          {expandedItem === item.label && (
                            <div className={`${collapsed ? 'absolute left-full ml-2 top-0' : 'relative mt-1'} 
                              bg-white/90 backdrop-blur-sm rounded-lg shadow-lg py-2 z-10 
                              ${collapsed ? 'min-w-[220px]' : 'w-full'}`}
                            >
                              {item.subItems.map((subItem, subIndex) => {
                                const SubIcon = subItem.icon;
                                return (
                                  <Link
                                    key={subIndex}
                                    href={subItem.href}
                                    className={`flex items-center px-4 py-2.5 text-sm hover:bg-gray-100 ${
                                      pathname === subItem.href ? 'bg-gray-100 font-medium' : ''
                                    }`}
                                    onClick={() => {
                                      // Close submenu after navigation
                                      setExpandedItem(null);
                                    }}
                                  >
                                    <div className="mr-3 flex items-center justify-center w-5 h-5 text-gray-600">
                                      <SubIcon className="h-4 w-4" />
                                    </div>
                                    <span>{t(subItem.label)}</span>
                                  </Link>
                                );
                              })}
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
            <span className="text-sm font-medium">{t("logout")}</span>
          )}
        </button>
      </div>
    </div>
  );
}