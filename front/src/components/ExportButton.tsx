import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Download } from 'lucide-react';
import ExportService from '@/services/api/exportService';

interface ExportButtonProps {
  value?: string; // 'users' or other dynamic values can be passed
  onExport?: () => void; // Optional callback for when export is complete
}

export function ExportButton({ value = '', onExport }: ExportButtonProps) {
  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const blob = await ExportService.exportData({ value, format });  // Call the export service

      const url = window.URL.createObjectURL(blob);  // Create a temporary URL for the file
      const a = document.createElement('a');  // Create an anchor tag
      a.href = url;  // Set href to the Blob URL
      a.download = `${value}-export.${format}`;  // Name the file dynamically based on `value`
      document.body.appendChild(a);
      a.click();  // Trigger the file download
      window.URL.revokeObjectURL(url);  // Clean up the URL after download
      document.body.removeChild(a);  // Remove the anchor tag from the DOM

      if (onExport) {
        onExport();  // Call the onExport callback, if provided
      }
    } catch (error) {
      console.error('Export failed:', error);  // Log any errors during the fetch or download
    }
  };
  return (
    <div className="relative inline-block text-left">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <Download className="h-4 w-4  text-black " />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="center" className="bg-white w-[160px]">
          <div className="p-2 ">
            <DropdownMenuLabel>Export Options</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              onClick={() => handleExport('csv')}
              className="cursor-pointer hover:bg-gray-100"
            >
              Export as CSV
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => handleExport('xlsx')}
              className="cursor-pointer hover:bg-gray-100"
            >
              Export as Excel
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default ExportButton;
