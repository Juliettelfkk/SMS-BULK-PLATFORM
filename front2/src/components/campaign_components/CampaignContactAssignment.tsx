import React, { useState, useEffect, useCallback } from 'react';
import { Check, Search, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Contact, ContactGroup } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import contactService from '@/services/api/contactService';

interface Props {
  campaignId?: number;
  onContactsSelected: (selectedIds: number[]) => void;
  initialSelectedContacts?: number[] | Contact[];
}

const CampaignContactAssignment = ({
  campaignId,
  onContactsSelected,
  initialSelectedContacts = []
}: Props) => {
  // Process initialSelectedContacts to ensure we always have a number[]
  const processedInitialContacts = Array.isArray(initialSelectedContacts)
    ? initialSelectedContacts.map(contact => 
        typeof contact === 'number' ? contact : (contact as Contact).id || 0
      ).filter(id => id !== 0)
    : [];

  const [selectedContacts, setSelectedContacts] = useState<number[]>(processedInitialContacts);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);

  // Update parent component when selectedContacts changes
  useEffect(() => {
    // Make sure we're sending an array of numbers to the parent
    const validSelectedContacts = selectedContacts.filter(id => typeof id === 'number' && id > 0);
    onContactsSelected(validSelectedContacts);
    
    // Debug log for verification
    console.log("Sending to parent:", validSelectedContacts);
  }, [selectedContacts, onContactsSelected]);

  // Update our state when initialSelectedContacts changes (editing a different campaign)
  useEffect(() => {
    const newProcessedContacts = Array.isArray(initialSelectedContacts)
      ? initialSelectedContacts.map(contact => 
          typeof contact === 'number' ? contact : (contact as Contact).id || 0
        ).filter(id => id !== 0)
      : [];
    
    // Only update if the arrays are different
    if (JSON.stringify(newProcessedContacts) !== JSON.stringify(selectedContacts)) {
      setSelectedContacts(newProcessedContacts);
    }
  }, [initialSelectedContacts]);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await contactService.getContacts(currentPage, searchTerm, filters);
      setContacts(response.data);
      setTotalPages(response.pagination.last_page);
      setError('');
    } catch (err) {
      setError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, filters]);

  // Fetch contacts on mount and when dependencies change
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const toggleContact = useCallback((contactId: number) => {
    if (!contactId) return;
    
    setSelectedContacts(prev => {
      const newSelection = prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId];
      
      return newSelection;
    });
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Assign Contacts</h3>
        <div className="text-sm text-gray-500">
          {selectedContacts.length} selected
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Search contacts..."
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

      {/* Debug info - uncomment for troubleshooting */}
      <div className="text-xs text-gray-500">
        Selected contacts: {selectedContacts.join(', ')}
      </div>

      {/* Contacts list */}
      <div className="max-h-64 overflow-y-auto space-y-2 border rounded-md p-2">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : contacts.length > 0 ? (
          contacts.map(contact => (
            <div
              key={contact.id}
              className="flex items-center justify-between p-2 border rounded hover:bg-gray-50 cursor-pointer"
              onClick={() => contact.id && toggleContact(contact.id)}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                  <Users className="h-4 w-4 text-gray-500" />
                </div>
                <div>
                  <p className="font-medium">{contact.phone_number}</p>
                  <p className="text-sm text-gray-500">{contact.email}</p>
                </div>
              </div>
              {contact.id && selectedContacts.includes(contact.id) && (
                <Check className="h-5 w-5 text-green-500" />
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-4">
            No contacts found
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
      </div>
    </div>
  );
};

export default CampaignContactAssignment;