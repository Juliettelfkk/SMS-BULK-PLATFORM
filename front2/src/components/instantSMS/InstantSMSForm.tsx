import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { X } from 'lucide-react';
import { Contact, ContactGroup } from '@/types/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InstantSMS, InstantSMSFormData } from '@/services/api/instantSmsService';
import { Input } from '../ui/Input';
import { zodResolver } from '@hookform/resolvers/zod';


const formSchema = z.object({
  message: z.string().min(1, 'Message is required'),
  contact_ids: z.array(z.number()).optional(),
  group_ids: z.array(z.number()).optional(),
  contact_file: z.any().optional(),
  contact_data: z.object({
    full_name: z.string().optional(),
    phone_number: z.string().optional(),
    email: z.string().email().optional().or(z.literal('')),
    address: z.string().optional(),
  }).optional(),
});

interface InstantSMSFormProps {
  sms: InstantSMS | null;
  isOpen: boolean;
  closeModal: () => void;
  onSubmit: (data: InstantSMSFormData) => Promise<void>;

  contacts: Contact[];
  groups: ContactGroup[];
    error: string;
    successMessage: string;
    setError: React.Dispatch<React.SetStateAction<string>>;
    setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
}

const InstantSMSForm: React.FC<InstantSMSFormProps> = ({
  sms,
  isOpen,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  contacts,
  groups,
}) => {
  const [selectedTab, setSelectedTab] = useState<string>('existing-contacts');
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [charactersLeft, setCharactersLeft] = useState(160);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: sms?.message || '',
      contact_ids: [],
      group_ids: [],
      contact_data: {
        full_name: '',
        phone_number: '',
        email: '',
        address: '',
      },
    },
  });

  useEffect(() => {
    if (sms) {
      form.reset({
        message: sms.message,
        contact_ids: sms.contacts?.map(contact => contact.id) || [],
        group_ids: sms.groups?.map(group => group.id) || [],
      });

      if (sms.contacts) {
        setSelectedContacts(sms.contacts.map(contact => contact.id!));
      }
      
      if (sms.groups) {
        setSelectedGroups(sms.groups.map(group => group.id!));
      }
    } else {
      form.reset({
        message: '',
        contact_ids: [],
        group_ids: [],
        contact_data: {
          full_name: '',
          phone_number: '',
          email: '',
          address: '',
        },
      });
      setSelectedContacts([]);
      setSelectedGroups([]);
      setFile(null);
    }
  }, [sms, form]);

  // Update characters left count
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'message' || name === undefined) {
        const messageLength = value.message?.length || 0;
        setCharactersLeft(160 - messageLength);
      }
    });
    
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const handleContactSelection = (contactId: number) => {
    setSelectedContacts(prev => {
      if (prev.includes(contactId)) {
        return prev.filter(id => id !== contactId);
      } else {
        return [...prev, contactId];
      }
    });
  };

  const handleGroupSelection = (groupId: number) => {
    setSelectedGroups(prev => {
      if (prev.includes(groupId)) {
        return prev.filter(id => id !== groupId);
      } else {
        return [...prev, groupId];
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleFormSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // Clear previous messages
      setError("");
      setSuccessMessage("");
      setIsSubmitting(true);

      // Validation: Either contacts or groups must be selected, not both
    if (selectedContacts.length > 0 && selectedGroups.length > 0) {
      setError('Please select either contacts or groups, but not both.');
      setIsSubmitting(false);
      return;
    }

    if (selectedContacts.length === 0 && selectedGroups.length === 0 && !file && !values.contact_data) {
      setError('At least one contact or group is required.');
      setIsSubmitting(false);
      return;
    }
      
      const formData: InstantSMSFormData = {
        message: values.message,
        contact_ids: selectedContacts,
        group_ids: selectedGroups,
      };
  
      // Only include contact_data if at least one field has a value
      if (values.contact_data?.phone_number || 
          values.contact_data?.full_name || 
          values.contact_data?.email || 
          values.contact_data?.address) {
        formData.contact_data = {
          ...values.contact_data,
          phone_number: values.contact_data?.phone_number ?? '',
        };
      }
  
      if (file) {
        formData.contact_file = file;
      }
      console.log("form data" , formData);
  
      await onSubmit(formData);
      
      // Only set success message after successful submission
      setSuccessMessage(sms ? 'SMS updated successfully!' : 'SMS created successfully!');
      
      // Reset form if it's a new SMS
      if (!sms) {
        form.reset();
        setSelectedContacts([]);
        setSelectedGroups([]);
        setFile(null);
      }
    } catch (error: any) {
      console.log("error message" , error.message);
      setError(error.message || 'Failed to create SMS');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{sms ? 'Edit SMS' : 'Create SMS'}</DialogTitle>
        </DialogHeader>

        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {successMessage && !error && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Type your message here..." 
                      className="min-h-[100px]" 
                      maxLength={160}
                      {...field} 
                    />
                  </FormControl>
                  <div className="text-xs text-gray-500 text-right">
                    {charactersLeft} characters left
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
              <TabsList className="grid grid-cols-2 mb-4">
                <TabsTrigger value="existing-contacts">Contacts</TabsTrigger>
                <TabsTrigger value="existing-groups">Groups</TabsTrigger>
              </TabsList>

              <TabsContent value="existing-contacts" className="space-y-4">
                <div className="border rounded-md p-4 h-[300px] overflow-y-auto">
                  <div className="grid grid-cols-1 gap-2">
                    {contacts.length > 0 ? (
                      contacts.map((contact) => (
                        <div key={contact.id} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`contact-${contact.id}`}
                            checked={selectedContacts.includes(contact.id!)}
                            onCheckedChange={() => handleContactSelection(contact.id!)}
                          />
                          <label htmlFor={`contact-${contact.id}`} className="flex-1 cursor-pointer">
                            <div className="flex justify-between">
                              <span>{contact.full_name || 'Unnamed'}</span>
                              <span className="text-sm text-gray-500">{contact.phone_number}</span>
                            </div>
                          </label>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-4">No contacts available</div>
                    )}
                  </div>
                </div>
                {selectedContacts.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Selected Contacts ({selectedContacts.length})</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedContacts.map(id => {
                        const contact = contacts.find(c => c.id === id);
                        return (
                          <Badge 
                            key={id} 
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
                            {contact?.full_name || contact?.phone_number || 'Unknown'}
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => handleContactSelection(id)}
                            />
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="existing-groups" className="space-y-4">
                <div className="border rounded-md p-4 h-[300px] overflow-y-auto">
                  <div className="grid grid-cols-1 gap-2">
                    {groups.length > 0 ? (
                      groups.map((group) => (
                        <div key={group.id} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`group-${group.id}`}
                            checked={selectedGroups.includes(group.id!)}
                            onCheckedChange={() => handleGroupSelection(group.id!)}
                          />
                          <label htmlFor={`group-${group.id}`} className="flex-1 cursor-pointer">
                            <div className="flex justify-between">
                              <span>{group.name}</span>
                              <span className="text-sm text-gray-500">
                                {group.contacts_count || 0} contacts
                              </span>
                            </div>
                          </label>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-4">No groups available</div>
                    )}
                  </div>
                </div>
                {selectedGroups.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Selected Groups ({selectedGroups.length})</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedGroups.map(id => {
                        const group = groups.find(g => g.id === id);
                        return (
                          <Badge 
                            key={id} 
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
                            {group?.name || 'Unknown Group'}
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => handleGroupSelection(id)}
                            />
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="import-contacts" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <FormLabel htmlFor="contact-file">Upload Contact File</FormLabel>
                    <Input 
                      id="contact-file"
                      type="file" 
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileChange}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Supported formats: CSV, Excel (.xlsx, .xls)
                    </p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm font-medium mb-2">Or add a single contact</p>
                    
                    <div className="grid grid-cols-1 gap-3">
                      <FormField
                        control={form.control}
                        name="contact_data.phone_number"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. 213712345678" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="contact_data.full_name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Contact name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="contact_data.email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Email address" type="email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" type="button" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}                   className="text-sm font-medium text-white bg-blue-600 "
              >
                {isSubmitting ? 'Sending...' : sms ? 'Update SMS' : 'Send SMS'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default InstantSMSForm;