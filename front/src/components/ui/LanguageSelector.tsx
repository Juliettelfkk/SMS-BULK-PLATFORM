"use client";
import React, { useEffect, useState } from "react";
import { ChevronRight, Globe } from "lucide-react";
import setLanguageValue from "@/hooks/language";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DropdownItem } from "@nextui-org/dropdown";

interface LanguageSelectorProps {
  variant?: "standalone" | "navbar";
  onLanguageChange?: (isRTL: boolean) => void;
}

const LanguageSelector = ({ variant = "standalone", onLanguageChange }: LanguageSelectorProps) => {
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const languages = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "ar", label: "العربية" },
  ];

  const handleLanguageChange = (languageCode: string) => {
    const isRTL = languageCode === "ar";
    setLanguageValue(languageCode);
    setSelectedLanguage(languageCode);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    localStorage.setItem("selectedLanguage", languageCode);
    onLanguageChange?.(isRTL);
  };

  useEffect(() => {
    const storedLanguage = localStorage.getItem("selectedLanguage") || "en";
    const isRTL = storedLanguage === "ar";
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    setSelectedLanguage(storedLanguage);
    onLanguageChange?.(isRTL);
  }, [onLanguageChange]);

  const getCurrentLanguageLabel = () => {
    return languages.find(lang => lang.code === selectedLanguage)?.label || "English";
  };

  if (variant === "navbar") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger className="flex  items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 focus:outline-none">
          <div className="flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>{getCurrentLanguageLabel()}</span>
          </div>
          <ChevronRight className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="start" 
          className="w-25  py-2 bg-white   origin-[var(--radix-dropdown-menu-content-transform-origin)]"
          // className="appearance-none w-25 px-3 py-2 border-2 border-gray-300 rounded-md bg-white text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"

        >
          {languages.map((language) => (
            <DropdownMenuItem
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`${
                selectedLanguage === language.code ? " bg-gray-100" : ""
              } cursor-pointer  ease-in-out hover:text-primary`}
            >
              {language.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className=" fixed top-4 right-4 z-50">
      <div className="relative inline-block">
        <select
          onChange={(e) => handleLanguageChange(e.target.value)}
          value={selectedLanguage}
          className="appearance-none w-25 px-3 py-2 border-2 border-gray-300 rounded-md bg-white text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          {languages.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label}
            </option>
          ))}
        </select>
        <div className="absolute right-1 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg
            className="w-2 h-2 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector;