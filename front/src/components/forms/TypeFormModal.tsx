import { CampagneType } from "@/types/types";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@nextui-org/react";
import { Label } from "@radix-ui/react-label";
import { useEffect, useState } from "react";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";

interface TypeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CampagneType) => void;
  initialValues?: CampagneType | null;
  isSubmitting?: boolean;
  errors?: Record<string, string[]>;
}

export const TypeFormModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialValues,
  isSubmitting = false,
  errors = {}
}: TypeFormModalProps) => {
  const [formValues, setFormValues] = useState<CampagneType>({
    id: 0,
    name: '',
    description: '',
    created_at: '',
    updated_at: ''
  });
  
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialValues) {
      setFormValues(initialValues);
    } else {
      setFormValues({
        id: 0,
        name: '',
        description: '',
        created_at: '',
        updated_at: ''
      });
    }
    // Reset touched state when form opens/changes
    setTouched({});
  }, [initialValues, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched when submitting
    const allTouched: Record<string, boolean> = {};
    Object.keys(formValues).forEach(key => {
      allTouched[key] = true;
    });
    setTouched(allTouched);
    
    onSubmit(formValues);
  };

  const handleInputChange = (field: keyof CampagneType, value: string) => {
    setFormValues(prev => ({ ...prev, [field]: value }));
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: string): string => {
    if (touched[field] && errors[field]?.length > 0) {
      return errors[field][0];
    }
    return '';
  };

  return (
    <Modal 
    className="  border  bg-white"
    isOpen={isOpen} onOpenChange={onClose} size="md">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              {initialValues?.id ? `Edit Type: ${initialValues.name}` : 'Create New Type'}
            </ModalHeader>
            <ModalBody>
              <form id="type-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name" className="block mb-1">Name</Label>
                  <Input
                    id="name"
                    value={formValues.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    required
                    className={getFieldError('name') ? 'border-red-500' : ''}
                  />
                  {getFieldError('name') && (
                    <p className="text-red-500 text-sm mt-1">{getFieldError('name')}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="description" className="block mb-1">Description</Label>
                  <Textarea
                    id="description"
                    value={formValues.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    onBlur={() => handleBlur('description')}
                    className={getFieldError('description') ? 'border-red-500' : ''}
                  />
                  {getFieldError('description') && (
                    <p className="text-red-500 text-sm mt-1">{getFieldError('description')}</p>
                  )}
                </div>
              </form>
            </ModalBody>
            <ModalFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                form="type-form"
                disabled={isSubmitting}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {initialValues?.id ? 'Updating...' : 'Creating...'}
                  </span>
                ) : (
                  initialValues?.id ? 'Update' : 'Create'
                )}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};