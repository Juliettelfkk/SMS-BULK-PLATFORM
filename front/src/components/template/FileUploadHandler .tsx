import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload } from 'lucide-react';

interface FileUploadHandlerProps {
  onVariablesExtracted: (variables: string[]) => void;
}

const FileUploadHandler: React.FC<FileUploadHandlerProps> = ({ onVariablesExtracted }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');

  const processCSV = async (file: File) => {
    setIsProcessing(true);
    setError('');

    try {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        throw new Error('Please upload a CSV file');
      }

      const text = await file.text();
      const rows = text.split('\n').filter(row => row.trim()); // Remove empty rows
      
      if (rows.length === 0) {
        throw new Error('File appears to be empty');
      }

      // Get headers and clean them
      const headers = rows[0].split(',')
        .map(header => header
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '_') // Replace invalid characters with underscore
          .replace(/^_+|_+$/g, '') // Remove leading/trailing underscores
          .replace(/"/g, '') // Remove any quotes
        )
        .filter(header => header); // Remove empty headers

      if (headers.length === 0) {
        throw new Error('No valid headers found in the CSV file');
      }

      // Preview the data (first row after headers)
      if (rows.length > 1) {
        const previewData = rows[1].split(',').map(cell => cell.trim());
        console.log('Preview of first row:', Object.fromEntries(
          headers.map((header, index) => [header, previewData[index]])
        ));
      }

      onVariablesExtracted(headers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error processing CSV file');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      processCSV(file).catch(err => {
        setError('Failed to process file');
        console.error(err);
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processCSV(file).catch(err => {
        setError('Failed to process file');
        console.error(err);
      });
    }
  };

  return (
    <Card className="p-4">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors duration-200"
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="w-full">
          <div className="flex flex-col items-center cursor-pointer">
            <Upload className="h-12 w-12 text-gray-400 mb-2" />
            <p className="text-sm text-gray-600">
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  Processing...
                  <span className="inline-block animate-spin">⌛</span>
                </span>
              ) : (
                'Drop your CSV file here or click to upload'
              )}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Supports CSV files only
            </p>
          </div>
        </label>
        {error && (
          <p className="text-red-500 text-sm mt-2">{error}</p>
        )}
      </div>
    </Card>
  );
};

export default FileUploadHandler;