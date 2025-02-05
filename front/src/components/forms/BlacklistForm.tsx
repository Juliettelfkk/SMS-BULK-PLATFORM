"use client"

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Blacklist, Contact } from "@/types/types";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

interface BlacklistFormProps {
  contact: Contact;
  campagneId?: number;
  closeModal: () => void;
  onSubmit: (data: Partial<Blacklist>) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
}

export default function BlacklistForm({
  contact,
  campagneId,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
}: BlacklistFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Blacklist>>({
    contact_id: contact.id,
    campagne_id: campagneId,
    reason: "",
    block_all_campaigns: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (!formData.reason) {
      setError("Please provide a reason for blacklisting");
      setLoading(false);
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={closeModal}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to Blacklist</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="bg-red-100 text-red-800 p-2 rounded-md mb-4">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Contact</Label>
            <div className="text-sm text-gray-700">
              {contact.full_name} ({contact.phone_number})
            </div>
          </div>

          <div>
            <Label htmlFor="reason">Reason *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Enter reason for blacklisting"
              required
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="block_all_campaigns"
              checked={formData.block_all_campaigns}
              onCheckedChange={(checked) => 
                setFormData({ ...formData, block_all_campaigns: checked as boolean })
              }
            />
            <Label htmlFor="block_all_campaigns">
              Block from all campaigns
            </Label>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add to Blacklist"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}