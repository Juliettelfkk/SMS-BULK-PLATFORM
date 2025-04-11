import React, { useState, useCallback } from 'react';
import { Search, SearchIcon } from 'lucide-react';
import { Input } from '@nextui-org/react';

interface TableSearchProps {
  onSearch: (term: string) => void;
  placeholder?: string;
  debounceTime?: number;
  isLoading?: boolean
  
}

export default function TableSearch({ 
  onSearch, 
  placeholder = "Search...", 
  isLoading = false,
  

  
  debounceTime = 500 
}: TableSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const debouncedSearch = useCallback(
    debounce((term: string) => {
      onSearch(term);
    }, debounceTime),
    [onSearch, debounceTime]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    debouncedSearch(term);
  };

  return (
  <div className="flex flex-col gap-4 relative">
  <input 
    type="text"
    placeholder={placeholder}
    value={searchTerm}
    onChange={handleSearchChange}

    className="w-full pl-10 pr-4 py-2 bg-gray-100  rounded-md focus:outline-none focus:ring focus:ring-blue-500"
  />
  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
    <SearchIcon className="h-5 w-5 text-gray-400" />
  </div>
</div>
  );
}

// Debounce utility function
function debounce<F extends (...args: any[]) => any>(func: F, delay: number) {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<F>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}