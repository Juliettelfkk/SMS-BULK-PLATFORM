import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ContactGroup } from "@/types/types";
import { Textarea } from "@/components/ui/textarea";

interface ContactGroupFormProps {
  group?: ContactGroup | null;
  isOpen: boolean;
  closeModal: () => void;
  onSubmit: (groupData: Partial<ContactGroup>) => Promise<void>;
  error: string;
  successMessage: string;
  setError: (error: string) => void;
  setSuccessMessage: (message: string) => void;

}

export default function ContactGroupForm({
  group,
  isOpen,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
}: ContactGroupFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<ContactGroup>>({
    name: group?.name || "",
    description: group?.description || "",
  });

  useEffect(() => {
    // Reset form when modal opens/closes or group changes
    setFormData({
      name: group?.name || "",
      description: group?.description || "",
    });

    // Clear previous error/success messages
    setError("");
    setSuccessMessage("");
  }, [isOpen, group, setError, setSuccessMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (!formData.name) {
      setError("Group name is required");
      setLoading(false);
      return;
    }

    try {
      await onSubmit(formData);
      // Reset form after successful submission
      setFormData({
        name: "",
        description: "",
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything if not open
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-lg mx-auto my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none">
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-blueGray-200">
            <h3 className="text-xl font-semibold">
              {group ? "Edit Group" : "Create Group"}
            </h3>
            <button
              className="float-right p-1 ml-auto bg-transparent border-0 text-black opacity-50 text-2xl leading-none font-semibold outline-none focus:outline-none"
              onClick={closeModal}
            >
              ×
            </button>
          </div>

          <div className="relative p-6 flex-auto">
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
                <Label htmlFor="name">Group Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter group name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter group description"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={loading}
                  className="text-gray-700" // Optional: explicit text color for cancel
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200"
                >
                  {loading ? "Saving..." : group ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
