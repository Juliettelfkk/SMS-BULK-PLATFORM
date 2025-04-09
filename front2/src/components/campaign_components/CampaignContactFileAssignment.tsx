import React, { useState, useEffect } from 'react';
import { Check, Search, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FilterCondition } from '@/components/Filtration';
import contactService from '@/services/api/contactService';

interface ContactFile {
  id: number;
  name: string;
  original_filename: string;
  type: string;
  total_contacts: number;
  imported_count: number;
  status: 'processing' | 'completed' | 'failed' | 'parial';
  error_message?: string;
  user_id: number;
  created_at: string;
  updated_at: string;
}

interface Props {
  campaignId?: number;
  onContactFilesSelected?: (fileIds: number[]) => void;
}

const CampaignContactFileAssignment: React.FC<Props> = ({ 
  campaignId,
  onContactFilesSelected 
}) => {
  const [contactFiles, setContactFiles] = useState<ContactFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  
  const fetchContactFiles = async () => {
    try {
      setLoading(true);
      const response = await contactService.getContactFiles(currentPage, searchTerm, filters);
      setContactFiles(response.data);
      setTotalPages(response.pagination.last_page);
      setError('');
    } catch (err) {
      setError('Failed to fetch contact files');
      console.error('Error fetching contact files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactFiles();
  }, [currentPage, searchTerm]);

  useEffect(() => {
    if (onContactFilesSelected) {
      onContactFilesSelected(selectedFiles);
    }
  }, [selectedFiles, onContactFilesSelected]);

  const toggleContactFile = (fileId: number) => {
    if (!fileId) return;
    setSelectedFiles(prev => 
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-500';
      case 'processing':
        return 'text-blue-500';
      case 'partial':
        return 'text-yellow-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Assign Contact Files</h3>
        <div className="text-sm text-gray-500">
          {selectedFiles.length} selected
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Search contact files..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Button 
          variant="outline"
          onClick={() => setCurrentPage(1)}
          disabled={loading}
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* Error message */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Contact Files list */}
      <div className="max-h-64 overflow-y-auto space-y-2 border rounded-md p-2">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : contactFiles.length > 0 ? (
          contactFiles.map(file => (
            <div
              key={file.id}
              className="flex items-center justify-between p-2 border rounded hover:bg-gray-50 cursor-pointer"
              onClick={() => toggleContactFile(file.id)}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                  <FileText className="h-4 w-4 text-gray-500" />
                </div>
                <div>
                  <p className="font-medium">{file.original_filename}</p>
                  <div className="flex text-sm text-gray-500 gap-2">
                    <span className={getStatusColor(file.status)}>{file.status}</span>
                    <span>•</span>
                    <span>{file.total_contacts} contacts</span>
                    <span>•</span>
                    <span>{formatDate(file.created_at)}</span>
                  </div>
                </div>
              </div>
              {selectedFiles.includes(file.id) && (
                <Check className="h-5 w-5 text-green-500" />
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-4">
            No contact files found
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1 || loading}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => p + 1)}
            disabled={currentPage >= totalPages || loading}
          >
            Next
          </Button>
        </div>
        <div className="text-sm text-gray-500">
          Page {currentPage} of {totalPages}
        </div>
      </div>
    </div>
  );
};

export default CampaignContactFileAssignment;