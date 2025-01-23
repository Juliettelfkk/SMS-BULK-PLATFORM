import { useState, useEffect, ChangeEvent } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "../ui/checkbox";
import { Button } from "../ui/button";
import { Role, User } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";

interface UserFormProps {
  user?: User;  // Made optional
  closeModal: () => void;
  onSubmit: (data: User) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
  roles: Role[];
}

export default function UserForm({
  user,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  roles,
}: UserFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [changePassword, setChangePassword] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role_id: string;
    password?: string;
    password_confirmation?: string;
  }>({
    name: user?.name || "",
    email: user?.email || "",
    role_id: user?.role?.id ? user.role.id.toString() : "",
    password: "",
    password_confirmation: "",
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
        role_id: user.role?.id ? user.role.id.toString() : "",
      }));
    }
  }, [user]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleRoleChange = (value: string) => {
    if (!value) {
      setError("Please select a role");
      return;
    }
    setFormData(prev => ({
      ...prev,
      role_id: value,
    }));
    // Clear error when role is selected
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage("");
    setError("");

    // Validation checks
    if (!formData.role_id) {
      setError("Please select a role");
      return;
    }

    const { password, password_confirmation } = formData;
    if ((!user || changePassword) && password !== password_confirmation) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    const submitData = { ...formData };
    if (user && !changePassword) {
      delete submitData.password;
      delete submitData.password_confirmation;
    }

    try {
     // Call onSubmit function passed as prop (create or update user)
      await onSubmit({
        ...submitData,
        role_id: parseInt(submitData.role_id, 10),
      });
    } catch (error: any) {
      console.log("Error occurred during form submission:", error.message);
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
            
            {successMessage && !error && (
              <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
                {successMessage}
              </div>
            )}
            
            {error && !successMessage && (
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
                  disabled={loading}
                  className="w-full"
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
                  disabled={loading}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={formData.role_id}
                  onValueChange={handleRoleChange}
                  required
                  disabled={loading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a role">
                      {roles.find(role => role.id.toString() === formData.role_id)?.name}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {roles.map(role => (
                      <SelectItem 
                        key={role.id} 
                        value={role.id.toString()}
                      >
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
                    disabled={loading}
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
                      className="pr-10 w-full"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3 top-1/2 transform -translate-y-1 text-gray-500"
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
                      className="pr-10 w-full"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3 top-1/2 transform -translate-y-1 text-gray-500"
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"  // Changed from "submit"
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