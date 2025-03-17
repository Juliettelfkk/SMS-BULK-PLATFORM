// components/DropdownButton.js
import React, { useState } from "react";
import Image from "next/image";


const DropdownButton = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div className="relative inline-block text-left">
        <button onClick={toggleDropdown}
        className="btn btn-secondary dropdown-toggle w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">            
        <Image src='/images/filter.png' alt="filter" width={20} height={20} />
        </button>

      {isDropdownOpen && (
        <div
          className="origin-top-right absolute right-0 mt-2 w-48 text-black bg-white border rounded-md shadow-lg"
          aria-labelledby="dropdownMenuButton"
        >
          <select className="block w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            <option value="option1">Option 1</option>
            <option value="option2">Option 2</option>
            <option value="option3">Option 3</option>
          </select>
          
        </div>

       
      )}
    </div>
  );
};

export default DropdownButton;
