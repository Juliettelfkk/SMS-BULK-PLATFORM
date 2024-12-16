// components/forms/UserForm.tsx
import { useState, useEffect, ChangeEvent, use } from "react";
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
import { User } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";





export default function UserForm({ user, closeModal, onSubmit, error, successMessage, setError, setSuccessMessage }: {
  user: User,
  closeModal: () => void;
  onSubmit: (data: User) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
}) {
  const { toast } = useToast();
  const [roles, setRoles] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [changePassword, setChangePassword] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false); //password visibility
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
    setError("");
    setSuccessMessage("");
    const fetchRoles = async () => {
      try {
        const response = await userService.getRoles();
        setRoles(response.data || []);
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      }
    };
    fetchRoles();
  }, [setError, setSuccessMessage]);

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
    setSuccessMessage('');
    const { password, password_confirmation } = formData;

    // Check if the password and password_confirmation match
    if (password !== password_confirmation) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);

    // If editing and not changing password, remove password fields
    const submitData = { ...formData };
    if (user && !changePassword) {
      // Make the password fields optional
      delete submitData.password;
      delete submitData.password_confirmation;
    }


    try {
      await onSubmit({
        ...submitData,
        role_id: parseInt(submitData.role_id, 10),
      });
      setSuccessMessage("");
    } catch (error: any) {
      console.error("Error occurred during form submission:", error); // Add this line
      setError(error.message || 'Something went wrong. Please try again later.');
    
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
            {(successMessage && !error) && (
              <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
                {successMessage}
              </div>
            )}
            {(error && !successMessage) && (
              <div className="bg-red-100 text-red-800 p-2 rounded-md mb-4">
                {error}
              </div>
            )}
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
                  <SelectContent className="bg-white">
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
                  <div className="space-y-2 relative">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!user || changePassword}
                      minLength={6}
                      className="pr-10"
                    />

                    <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute right-3 top-1/2 transform -translate-y-1 text-gray-500">
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>

                  <div className="space-y-2 relative">
                    <Label htmlFor="password_confirmation">Confirm Password</Label>
                    <Input
                      id="password_confirmation"
                      name="password_confirmation"
                      type={showPassword ? "text" : "password"}
                      value={formData.password_confirmation}
                      onChange={handleInputChange}
                      required={!user || changePassword}
                      minLength={6}
                      className="pr-10"


                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)} // Toggle visibility
                      className="absolute right-3 top-1/2 transform -translate-y-1 text-gray-500"

                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>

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
