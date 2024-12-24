"use client";

import { useEffect, useState } from "react";
import setLanguageValue from "@/hooks/language";

const LanguageSelector = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");

  const handleLanguageChange = (selectedLanguage: string) => {
    setLanguageValue(selectedLanguage);
    setSelectedLanguage(selectedLanguage); // Save the selected language

    // Set the text direction based on the selected language
    document.documentElement.dir = selectedLanguage === "ar" ? "rtl" : "ltr";
    
    // Store the selected language for future visits
    localStorage.setItem("selectedLanguage", selectedLanguage);
  };

  // Set the initial language and direction based on the user's preference or browser language
  useEffect(() => {
    const storedLanguage = localStorage.getItem("selectedLanguage"); // Check if there's a stored language
    const defaultLanguage = storedLanguage || navigator.language || "en"; // Use stored language or browser default

    // Set the text direction
    document.documentElement.dir = defaultLanguage.startsWith("ar") ? "rtl" : "ltr";
    setSelectedLanguage(defaultLanguage); // Set the language in state

    console.log("defaultLanguage", defaultLanguage);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="relative inline-block">
        <select
          onChange={(e) => handleLanguageChange(e.target.value)}
          value={selectedLanguage} // Controlled component to reflect the selected language
          className="appearance-none w-25 px-3 py-2 border-2 border-gray-300 rounded-md bg-white text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          <option value="en" className="flex items-center">
            English
          </option>
          <option value="fr" className="flex items-center">
            Français
          </option>
          <option value="ar" className="flex items-center">
            العربية
          </option>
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
