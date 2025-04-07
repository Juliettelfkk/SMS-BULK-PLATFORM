// hooks/useFetchContactsAndGroups.ts
import { useEffect, useState } from "react";
import { Contact, ContactGroup } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import contactService from "@/services/api/contactService";
import { contactGroupService } from "@/services/api/contactGroupService";


export const useFetchContactsAndGroups = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [contactsLoading, SetcontactsLoading] = useState(false);
  const { toast } = useToast();


  useEffect(() => {
    const fetchData = async () => {
      try {
        SetcontactsLoading(true);
           const contactsResponse = await contactService.getContacts(1, "", []);
              const groupsResponse = await contactGroupService.getGroups(1, "", []);

              setContacts(contactsResponse.data || []);
              setGroups(groupsResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load contacts and groups",
          className: "bg-red-500 text-white",
        });
      } finally {
        SetcontactsLoading(false);
      }
    };

    fetchData();
  }, []);

  return { contacts, groups, contactsLoading };
};
