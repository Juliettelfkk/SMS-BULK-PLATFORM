import { CampagneType } from "@/types/types";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "../ui/button";

interface TypeFormProps {
  type?: CampagneType;
  closeModal: () => void;
  onSubmit: (type: CampagneType) => void;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
}
export default function TypeFormModal({
  type,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
}: TypeFormProps) {
  const [formatData, setFormatData] = useState<Partial<CampagneType>>({
    name: type?.name || "",
    description: type?.description || "",
    created_at: type?.created_at || "",
    updated_at: type?.updated_at || "",
    campagnes: type?.campagnes || [],
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");
    try {
      await onSubmit(formatData as CampagneType);
    
    } catch (error: any) {
  
      setError(error.response?.data?.message || "An error occurred");
      setLoading(false); 
  }};
  
 

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-lg mx-auto my-6 h-[calc(100vh-3rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none max-h-[90vh]">
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-blueGray-200">
            <h3 className="text-xl font-semibold">
              {type ? "Edit type" : "Create type"}{" "}
            </h3>
            <button
              className="float-right p-1 ml-auto bg-transparent border-0 text-black opacity-50 text-2xl leading-none font-semibold outline-none focus:outline-none"
              onClick={closeModal}
            >
              ×
            </button>
          </div>
          <div className="relative p-6 flex-auto max-h-[70vh] overflow-y-auto scrollable-hidden">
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
                  value={formatData.name}
                  onChange={(e) =>
                    setFormatData({ ...formatData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="w-full p-2 border rounded-md"
                  value={formatData.description}
                  onChange={
                    (e) =>
                      setFormatData({...formatData , description: e.target.value })
                  }
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={loading}
                  className="hover:bg-gray-100"
                >
                  Cancel
                </Button>
                <Button type="submit" className="text-white">
                  {loading ? "Saving..." : type ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
