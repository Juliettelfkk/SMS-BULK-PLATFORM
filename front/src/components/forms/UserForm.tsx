// components/forms/UserForm.tsx
import { useState, useEffect, ChangeEvent } from "react";
import { Dialog } from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import userService from "@/services/api/userService";
import { Checkbox } from "../ui/checkbox";
import { Button } from "../ui/button";



export default function UserForm({ user, closeModal, onSubmit }: {
  user: {
    id?: number;
    name?: string;
    email?: string;
    role_id?: number;
  } | null;
  closeModal: () => void;
  onSubmit: (data: {
    name: string;
    email: string;
    role_id: string;
    password?: string;
    password_confirmation?: string;
  }) => Promise<void>;
}) {
  const [roles, setRoles] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [changePassword, setChangePassword] = useState<boolean>(false);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role_id: string;
    password?: string;
    password_confirmation?: string;
  }>({
    name: user?.name || "",
    email: user?.email || "",
    role_id: user?.role_id?.toString() || "",
    password: "",
    password_confirmation: "",
  });

  

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await userService.getRoles();
        setRoles(response.data || []);
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      }
    };
    fetchRoles();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRoleChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      role_id: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // If editing and not changing password, remove password fields
    const submitData = { ...formData };
    if (user && !changePassword) {
      // Make the password fields optional
      delete submitData.password;
      delete submitData.password_confirmation;
    }

    try {
      await onSubmit(submitData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={closeModal}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-md">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">
              {user ? "Edit User" : "Create User"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name" 
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={formData.role_id}
                  onValueChange={handleRoleChange}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {user && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="changePassword"
                    checked={changePassword}
                    onCheckedChange={(checked) => setChangePassword(checked === true)}
                    />
                  <Label htmlFor="changePassword">Change Password</Label>
                </div>
              )}

              {(!user || changePassword) && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!user || changePassword}
                      minLength={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password_confirmation">Confirm Password</Label>
                    <Input
                      id="password_confirmation"
                      name="password_confirmation"
                      type="password"
                      value={formData.password_confirmation}
                      onChange={handleInputChange}
                      required={!user || changePassword}
                      minLength={6}
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="submit"
                  variant="outline"
                  onClick={closeModal}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
