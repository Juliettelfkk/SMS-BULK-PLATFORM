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
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setError('');

    try {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        throw new Error('Please upload a CSV file');
      }

      await contactService.importContactsFromCSV(file);
      
      toast({
        description: "Contacts imported successfully",
        className: "bg-green-500 text-white",
      });
      
      onUploadSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error processing CSV file';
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
          Upload CSV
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
          accept=".csv"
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
                'Drag and drop your CSV file here or click the upload button'
              )}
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
              The CSV file should include the following columns:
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