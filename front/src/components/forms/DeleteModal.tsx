"use client";

import React from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description: string;
  title? : string

}

export default function DeleteModal({ isOpen, onClose, onConfirm , description }: DeleteModalProps) {
  return (
    <Dialog   aria-describedby="" open={isOpen} onOpenChange={onClose}>
      <DialogContent id="dialog content">
        <DialogHeader id="dialog header">
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        
        {description && <div>{description}</div>}
       
        <DialogFooter id="dialog footer">
          <Button className="bg-black text-white" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-red-700 text-white  hover:bg-red-500" onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
