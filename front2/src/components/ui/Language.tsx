// components/LanguageSelector.tsx
'use client';

import { useState } from 'react';

export default function Language() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLocale, setCurrentLocale] = useState('en');

  return (
    <div className="relative inline-block text-left">
      <div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <span className="font-medium">{currentLocale.toUpperCase()}</span>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-20 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
          <div className="py-1">
            {['fr', 'ar', 'en'].map((locale) => (
              <button
                key={locale}
                onClick={() => {
                  setCurrentLocale(locale);
                  setIsOpen(false);
                }}
                className={`${
                  currentLocale === locale ? 'bg-gray-100' : ''
                } w-full text-left px-4 py-2 text-sm hover:bg-gray-100`}
              >
                {locale.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}