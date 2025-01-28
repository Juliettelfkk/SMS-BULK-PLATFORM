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
import { Badge } from '@/components/ui/badge';

interface ExportButtonProps {
  value?: string;
  onExport?: () => void;
}

export function ExportButton({ value = 'users', onExport }: ExportButtonProps) {
  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const response = await fetch(`/export?type=${format}&value=${value}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${value}-export.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      if (onExport) {
        onExport();
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <Download className="h-4 w-4 text-black" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-[200px]">
          <div className="p-2">
            <DropdownMenuLabel>Export Options</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              onClick={() => handleExport('csv')}
              className="cursor-pointer"
            >
              Export as CSV
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => handleExport('xlsx')}
              className="cursor-pointer"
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