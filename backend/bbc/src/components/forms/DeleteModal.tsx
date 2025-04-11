"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description: string;
  title?: string;
}

export default function DeleteModal({ isOpen, onClose, onConfirm, description, title = "Confirm Deletion" }: DeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    
    try {
      await onConfirm();
    } finally {
      // In case onConfirm doesn't close the modal
      setTimeout(() => {
        setIsDeleting(false);
      }, 1000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isDeleting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        
        {description && (
          <div className="py-3 text-gray-500">{description}</div>
        )}
       
        <DialogFooter className="flex flex-row gap-2 sm:justify-end">
          <Button 
            variant="outline"
            className="border-gray-200 transition-all duration-200 active:scale-95" 
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button 
            className="bg-red-600 text-white transition-all duration-200 hover:bg-red-700 active:bg-red-800 active:scale-95 focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 disabled:bg-red-400"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}