import React, { useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import contactService from '@/services/api/contactService';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Contact } from '@/types/types';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

export default function FileUploadHandler({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setError('');
  
    // Log file information for debugging
    console.log('File details:', {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: new Date(file.lastModified).toISOString()
    });
  
    try {
      // Check file extension
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (!fileExtension || !['csv', 'xlsx', 'xls'].includes(fileExtension)) {
        throw new Error('Please upload a CSV or Excel file (csv, xlsx, xls)');
      }
  
      // Use the uploadContactFile method from contactService
      const result = await contactService.uploadContactFile(file, selectedGroups);
      
      toast({
        description: "File uploaded successfully. Processing contacts...",
        className: "bg-green-500 text-white",
      });
      
      onUploadSuccess();
    } catch (err: any) {
      // Enhanced error logging
      console.error('File upload error:', err);
      if (err.response) {
        console.error('Response data:', err.response.data);
      }
      
      // Handle error from the API or from validation
      const errorMessage = err.message || 'Error uploading file';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Import Contacts</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => document.getElementById('file-upload')?.click()}
          disabled={isProcessing}
        >
          Upload File
        </Button>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`
          relative border-2 border-dashed rounded-lg p-6
          ${isProcessing ? 'bg-gray-50' : 'hover:bg-gray-50'}
          transition-colors duration-200
          ${error ? 'border-red-300' : 'border-gray-300 hover:border-gray-400'}
        `}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
          disabled={isProcessing}
        />

        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  Processing...
                  <span className="inline-block animate-spin">⌛</span>
                </span>
              ) : (
                'Drag and drop your file here or click the upload button'
              )}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Supported formats: CSV, Excel (XLSX, XLS)
            </p>
          </div>
        </div>

        {error ? (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <Alert className="mt-4">
            <AlertTitle>File Requirements</AlertTitle>
            <AlertDescription>
              The file should include the following columns:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li><code className="text-sm bg-gray-100 px-1 rounded">phone_number</code> (required)</li>
                <li><code className="text-sm bg-gray-100 px-1 rounded">full_name</code> (optional)</li>
                <li><code className="text-sm bg-gray-100 px-1 rounded">email</code> (optional)</li>
                <li><code className="text-sm bg-gray-100 px-1 rounded">address</code> (optional)</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}