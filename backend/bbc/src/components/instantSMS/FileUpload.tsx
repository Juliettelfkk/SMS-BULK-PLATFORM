import React, { useRef, useState } from 'react';
import { Upload, FileX } from 'lucide-react';
import { Button } from '../ui/button';

interface FileUploadProps {
  onChange: (file: File | null) => void;
  accept?: string;
  maxSize?: number; // in MB
  label?: string;
  description?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onChange,
  accept = '*',
  maxSize = 10,
  label = 'Upload file',
  description
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    
    if (!file) {
      setSelectedFile(null);
      setError(null);
      onChange(null);
      return;
    }

    // Check file size
    const fileSizeInMB = file.size / (1024 * 1024);
    if (fileSizeInMB > maxSize) {
      setError(`File size must be less than ${maxSize}MB`);
      setSelectedFile(null);
      onChange(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
    onChange(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
    onChange(null);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium mb-1">{label}</label>
      
      <input
        type="file"
        ref={fileInputRef}
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      
      <div className="flex items-center space-x-2">
        <Button 
          type="button" 
          onClick={handleButtonClick}
          variant="outline"
          className="flex items-center space-x-2"
        >
          <Upload size={16} />
          <span>Select File</span>
        </Button>
        
        {selectedFile && (
          <div className="flex items-center space-x-2 border rounded px-3 py-1 bg-gray-50">
            <span className="text-sm truncate max-w-xs" title={selectedFile.name}>
              {selectedFile.name}
            </span>
            <button
              type="button"
              onClick={handleRemoveFile}
              className="text-gray-500 hover:text-red-500"
            >
              <FileX size={16} />
            </button>
          </div>
        )}
      </div>
      
      {description && <p className="text-sm text-gray-500">{description}</p>}
      
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default FileUpload;