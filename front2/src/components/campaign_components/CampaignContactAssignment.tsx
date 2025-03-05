import React, { useState, useEffect } from 'react';
import { Check, Search, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Contact, ContactGroup, Campagne } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import contactService from '@/services/api/contactService';

interface Props {
  campaignId?: number;
  onContactsSelected?: (contactIds: number[]) => void;
}





const CampaignContactAssignment: React.FC<Props> = ({ 
  campaignId,
  onContactsSelected 
}) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await contactService.getContacts(currentPage, searchTerm, filters);
      setContacts(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [currentPage, searchTerm]);

  useEffect(() => {
    if (onContactsSelected) {
      onContactsSelected(selectedContacts);
    }
  }, [selectedContacts, onContactsSelected]);

  const toggleContact = (contactId: number) => {
    if (!contactId) return;
    setSelectedContacts(prev => 
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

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