import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Campagne } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import { Template } from "@/types/templateType";

interface CampagneFormProps {
  campagne?: Campagne;
  closeModal: () => void;
  onSubmit: (campagneData: Campagne) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
  templates: Template[];
}

export default function CampagneForm({
  campagne,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  templates,
}: CampagneFormProps) {
  const [formData, setFormData] = useState<Campagne>({
    name: campagne?.name || "",
    description: campagne?.description || "",
    template_id: campagne?.template_id,
    status: campagne?.status || "draft",
    scheduled_at: campagne?.scheduled_at || "",
  });

  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      await onSubmit(formData);
      toast({
        description: campagne ? "Campagne updated successfully" : "Campagne created successfully",
        className: "bg-green-500 text-white",
      });
      closeModal();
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
          <DialogTitle>{campagne ? "Edit Campagne" : "Create Campagne"}</DialogTitle>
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
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              className="w-full p-2 border rounded-md"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="template">Template</Label>
            <Select
              value={formData.template_id?.toString()}
              onValueChange={(value) => setFormData({ ...formData, template_id: Number(value) })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id?.toString() || ""}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!campagne && (
            <div>
              <Label htmlFor="scheduled_at">Schedule</Label>
              <Input
                id="scheduled_at"
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
              />
            </div>
          )}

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
              {loading ? "Saving..." : campagne ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}