// File path: src/components/campaign_components/ContactFilesComponent.tsx

import React from 'react';
import { Download, Trash2, FileText, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import campagneService from '@/services/api/campagneService';

interface ContactFile {
  id: number;
  name: string;
  original_filename: string;
  type: string;
  mime_type: string;
  size: number;
  total_contacts: number;
  imported_count: number;
  error_message: string | null;
  download_url: string;
  user_id: number;
  created_at: string;
}

interface ContactFilesProps {
  files: ContactFile[];
  onFileDeleted?: () => void;
  showDeleteButton?: boolean;
  campaignId?: number;
}

const ContactFilesComponent: React.FC<ContactFilesProps> = ({
  files,
  onFileDeleted,
  showDeleteButton = true,
  campaignId
}) => {
  const { toast } = useToast();

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('csv')) {
      return <FileText className="h-5 w-5 text-green-500" />;
    } else if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
      return <FileText className="h-5 w-5 text-green-600" />;
    }
    return <File className="h-5 w-5 text-blue-500" />;
  };

  const handleDownload = async (file: ContactFile) => {
    try {
      await campagneService.downloadContactFile(file.download_url);
      toast({
        description: `Downloading ${file.original_filename}`,
        className: "bg-green-500 text-white",
      });
    } catch (error) {
      toast({
        title: "Download Error",
        description: "Failed to download the file",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
    }
  };

  const handleDelete = async (fileId: number) => {
    if (!confirm('Are you sure you want to delete this file?')) {
      return;
    }
    
    try {
      // Check if campaignId is provided
      if (!campaignId) {
        toast({
          title: "Error",
          description: "Cannot delete file - campaign ID is missing",
          variant: "destructive",
          className: "bg-red-500 text-white",
        });
        return;
      }
      
      // Pass both campaignId and fileId
      await campagneService.deleteContactFile(campaignId, fileId);
      
      toast({
        description: "File deleted successfully",
        className: "bg-green-500 text-white",
      });
      
      if (onFileDeleted) {
        onFileDeleted();
      }
    } catch (error) {
      toast({
        title: "Delete Error",
        description: "Failed to delete the file",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500">
        No contact files available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700">Contact Files ({files.length})</h3>
      <div className="border rounded-md overflow-hidden">
        <div className="divide-y">
          {files.map((file) => (
            <div 
              key={file.id} 
              className="p-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                {getFileIcon(file.mime_type)}
                <div>
                  <p className="font-medium text-sm">{file.original_filename}</p>
                  <div className="flex items-center space-x-3 text-xs text-gray-500">
                    <span>{formatFileSize(file.size)}</span>
                    <span>{formatDate(file.created_at)}</span>
                    <span className="text-green-600">{file.imported_count} of {file.total_contacts} contacts</span>
                  </div>
                  {file.error_message && (
                    <p className="text-xs text-red-500 mt-1">{file.error_message}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(file)}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
                {showDeleteButton && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(file.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContactFilesComponent;