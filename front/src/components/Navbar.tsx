"use client";

import { useState } from "react";
import Image from "next/image";
import { Bell, Search, Menu as MenuIcon, Hand } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, Avatar } from "@nextui-org/react";
import { useLogout } from "@/hooks/useLogout";



export default function Navbar({ onToggleSidebar, fullWidth }: { onToggleSidebar: () => void, fullWidth: boolean }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { user } = useAuth();
  const handleLogout = useLogout();

  return (
    <nav className={`sticky top-0 z-30 w-full  ${fullWidth ? 'w-full' : 'w-auto'} bg-white border-b border-gray-200 shadow-sm`}>
      <div className="px-4 h-16 flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-4 ">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <MenuIcon className="h-5 w-5 text-gray-500" />
          </button>

          <div className="relative max-w-md hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 w-full border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button
            className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="relative group">
            <div
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100"
              style={{ userSelect: "none" }}
            >
              <div className="hidden md:block text-right">
                <div className="text-sm font-medium text-gray-700">
                  {user?.name || "Loading..."}
                </div>
                <div className="text-xs text-gray-500">
                  {user?.role?.name || ""}
                </div>
              </div>
            
              <Dropdown>
                <DropdownTrigger>
                  <Image
                    alt="Profile"
                    width={40}
                    height={40}
                    className="transition-transform"
                    src="/images/user.png"
                  />

                </DropdownTrigger>
                <DropdownMenu>
                  <DropdownItem key="profile" >Profile</DropdownItem>
                  <DropdownItem key="settings" >Settings</DropdownItem>
                  <DropdownItem   onPress={handleLogout}   className="text-red-500" color="danger" key="logout">Logout</DropdownItem>
                </DropdownMenu>
              </Dropdown>

            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
