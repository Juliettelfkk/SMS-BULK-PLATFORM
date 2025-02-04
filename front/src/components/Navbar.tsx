"use client";
import { useState } from "react";

import { cn } from "@/lib/utils"; // You can use class-variance-authority or similar for cn
import { useAuth } from "@/hooks/useAuth";
import Image from "next/image";
import LanguageSelector from "./ui/LanguageSelector";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
  Avatar,
} from "@nextui-org/react";
import { useLogout } from "@/hooks/useLogout";
import DropdownUser from "./header/DropdownUser";
import DarkModeSwitcher from "./ui/DarkMode";

export default function Navbar({
  onToggleSidebar,
  isSidebarCollapsed,
  isRTL,
  onLanguageChange,
}: {
  onToggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  isRTL: boolean;
  onLanguageChange: (isRTL: boolean) => void;
}) {
  const { user } = useAuth();
  const handleLogout = useLogout();

  return (
    <nav className="bg-white shadow-sm">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <button
            onClick={onToggleSidebar}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-500"
            style={{ order: isRTL ? 1 : 0 }}
          >
            <span className="sr-only">Open main menu</span>
            {isSidebarCollapsed ? (
              <svg
                className="block h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </button>

          {/* Desktop collapse button */}
          <button
            onClick={onToggleSidebar}
            className="hidden md:inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-500"
            style={{ marginRight: isRTL ? "auto" : undefined }}
          >
            {isSidebarCollapsed ? (
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM9 15a1 1 0 011-1h6a1 1 0 110 2h-6a1 1 0 01-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          <div className="flex-1 flex items-center justify-end">
            <div
              className="flex items-center space-x-4"
              style={{ direction: "ltr" }}
            >
             
            
     
              <LanguageSelector
                variant="navbar"
                onLanguageChange={onLanguageChange}
              />
           <DropdownUser />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
