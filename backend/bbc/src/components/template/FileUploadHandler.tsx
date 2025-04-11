import React, { useState, useEffect } from 'react';
import { Upload, ChevronDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import contactService from '@/services/api/contactService';
import { contactGroupService } from '@/services/api/contactGroupService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ContactGroup } from '@/types/types';

export default function FileUploadHandler({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<ContactGroup[]>([]);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  const [groupSearchTerm, setGroupSearchTerm] = useState("");
  const { toast } = useToast();

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await contactGroupService.getGroups(1, "", []);
        setGroups(response.data);
      } catch (error) {
        console.error("Failed to fetch groups:", error);
      }
    };
    fetchGroups();
  }, []);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setError('');
  
    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (!fileExtension || !['csv', 'xlsx', 'xls'].includes(fileExtension)) {
        throw new Error('Please upload a CSV or Excel file');
      }
  
      // Extract group IDs for upload
      const groupIds = selectedGroups.map(group => group.id);
      await contactService.uploadContactFile(file, groupIds);
      
      toast({
        description: "File uploaded successfully",
        className: "bg-green-500 text-white",
      });
      
      onUploadSuccess();
    } catch (err: any) {
      setError(err.message || 'Error uploading file');
      toast({
        title: "Error",
        description: err.message || 'Error uploading file',
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]);
  };

  const toggleGroupSelection = (group: ContactGroup) => {
    setSelectedGroups(prev => {
      const isSelected = prev.some(g => g.id === group.id);
      return isSelected
        ? prev.filter(g => g.id !== group.id)
        : [...prev, group];
    });
  };

  // Filter groups based on search term
  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(groupSearchTerm.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Import Contacts</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => document.getElementById('file-upload')?.click()}
          disabled={isProcessing}
        >
          Upload
        </Button>
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
          className="hidden"
          id="file-upload"
          disabled={isProcessing}
        />
      </div>

      {/* Group selection dropdown */}
      <div className="relative">
        <div
          className="flex items-center justify-between border rounded-md p-2 cursor-pointer text-sm"
          onClick={() => setIsGroupDropdownOpen(!isGroupDropdownOpen)}
        >
          <span>
            {selectedGroups.length
              ? selectedGroups.map(g => g.name).join(", ")
              : "Select groups for imported contacts"}
          </span>
          <ChevronDown className="w-4 h-4" />
        </div>

        {isGroupDropdownOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg">
            <div className="p-2 border-b">
              <Input
                placeholder="Search groups..."
                value={groupSearchTerm}
                onChange={(e) => setGroupSearchTerm(e.target.value)}
                className="text-sm"
              />
            </div>
            <div className="max-h-[150px] overflow-y-auto">
              {filteredGroups.map((group) => (
                <div
                  key={group.id}
                  className={`p-2 cursor-pointer hover:bg-gray-100 flex items-center text-sm ${
                    selectedGroups.some((g) => g.id === group.id) ? "bg-blue-50" : ""
                  }`}
                  onClick={() => toggleGroupSelection(group)}
                >
                  <input
                    type="checkbox"
                    checked={selectedGroups.some((g) => g.id === group.id)}
                    readOnly
                    className="mr-2"
                  />
                  {group.name}
                </div>
              ))}
            </div>
            <div className="flex justify-end p-2 border-t">
              <Button
                type="button"
                className="text-white"
                size="sm"
                onClick={() => setIsGroupDropdownOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`
          border-2 border-dashed rounded-lg p-3
          ${isProcessing ? 'bg-gray-50' : 'hover:bg-gray-50'}
          transition-colors duration-200
          ${error ? 'border-red-300' : 'border-gray-300 hover:border-gray-400'}
          text-center
        `}
      >
        <Upload className="mx-auto h-6 w-6 text-gray-400" />
        <p className="text-xs text-gray-600 mt-1">
          {isProcessing ? 'Processing...' : 'Drag file or click upload'}
        </p>
        <p className="text-xs text-gray-500">
          CSV, XLSX, XLS with <code className="bg-gray-100 px-1 rounded">phone_number</code> column
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="py-1">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}