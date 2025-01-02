"use client";
import TableSearch from "@/components/TableSearch";
import DropDownMenu from "@/components/ui/DropDownMenu";
import { PlusIcon } from "lucide-react";

export default function Template() {
  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
      {/* Top  */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        {/* Title and Total Elements left side */}
        <div className="flex flex-col">
          <h1 className="hidden md:block text-lg font-semibold">Template</h1>
          <span className="hidden md:block text-default-400 text-small">
            Total  records
          </span>
        </div>

        {/* right side top */}
        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80">
            <TableSearch
              placeholder="Search..."
              onSearch={(term: string) => console.log(term)}
            />
          </div>

          {/* Dropdown */}
          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <DropDownMenu />
            </div>
          </div>

          <button
            onClick={() => {}}
            className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <PlusIcon className="w-6 h-6 text-black-600" />
          </button>
        </div>
  </div>
  </div>
  );
  
}