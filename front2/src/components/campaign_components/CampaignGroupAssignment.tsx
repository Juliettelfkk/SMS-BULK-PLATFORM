import React, { useState, useEffect, useCallback } from 'react';
import { Check, Search, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ContactGroup } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import { contactGroupService } from '@/services/api/contactGroupService';

interface Props {
  campaignId?: number;
  onGroupsSelected: (selectedIds: number[]) => void;
  initialSelectedGroups?: number[] | ContactGroup[];
}

const CampaignGroupAssignment = ({
  campaignId,
  onGroupsSelected,
  initialSelectedGroups = []
}: Props) => {
  // Process initialSelectedGroups to ensure we always have a number[]
  const processedInitialGroups = Array.isArray(initialSelectedGroups)
    ? initialSelectedGroups.map(group => 
        typeof group === 'number' ? group : (group as ContactGroup).id || 0
      ).filter(id => id !== 0)
    : [];

  const [selectedGroups, setSelectedGroups] = useState<number[]>(processedInitialGroups);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);

  // Update parent component when selectedGroups changes
  useEffect(() => {
    // Make sure we're sending an array of numbers to the parent
    const validSelectedGroups = selectedGroups.filter(id => typeof id === 'number' && id > 0);
    onGroupsSelected(validSelectedGroups);
    
    // Debug log for verification
    console.log("Sending groups to parent:", validSelectedGroups);
  }, [selectedGroups, onGroupsSelected]);

  // Update our state when initialSelectedGroups changes (editing a different campaign)
  useEffect(() => {
    const newProcessedGroups = Array.isArray(initialSelectedGroups)
      ? initialSelectedGroups.map(group => 
          typeof group === 'number' ? group : (group as ContactGroup).id || 0
        ).filter(id => id !== 0)
      : [];
    
    // Only update if the arrays are different
    if (JSON.stringify(newProcessedGroups) !== JSON.stringify(selectedGroups)) {
      setSelectedGroups(newProcessedGroups);
    }
  }, [initialSelectedGroups]);

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const response = await contactGroupService.getGroups(currentPage, searchTerm, filters);
      setGroups(response.data);
      setTotalPages(response.pagination.last_page);
      setError('');
    } catch (err) {
      setError('Failed to fetch contact groups');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, filters]);

  // Fetch groups on mount and when dependencies change
  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const toggleGroup = useCallback((groupId: number) => {
    if (!groupId) return;
    
    setSelectedGroups(prev => {
      const newSelection = prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId];
      
      return newSelection;
    });
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Assign Contact Groups</h3>
        <div className="text-sm text-gray-500">
          {selectedGroups.length} selected
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Search groups..."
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
        Selected groups: {selectedGroups.join(', ')}
      </div>

      {/* Groups list */}
      <div className="max-h-64 overflow-y-auto space-y-2 border rounded-md p-2">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : groups.length > 0 ? (
          groups.map(group => (
            <div
              key={group.id}
              className="flex items-center justify-between p-2 border rounded hover:bg-gray-50 cursor-pointer"
              onClick={() => group.id && toggleGroup(group.id)}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                  <Users className="h-4 w-4 text-gray-500" />
                </div>
                <div>
                  <p className="font-medium">{group.name}</p>
                  <p className="text-sm text-gray-500">{group.description || `${group.contacts_count || 0} contacts`}</p>
                </div>
              </div>
              {group.id && selectedGroups.includes(group.id) && (
                <Check className="h-5 w-5 text-green-500" />
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-4">
            No contact groups found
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

export default CampaignGroupAssignment;