"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Template } from "@/types/templateType";

interface TemplateFormProps {
  template?: Template | null;
  closeModal: () => void;
  onSubmit: (templateData: Template) => void;
  error: string;
  successMessage: string;
}

const TemplateForm: React.FC<TemplateFormProps> = ({
  template = null,
  closeModal,
  onSubmit,
  error,
  successMessage,
}) => {
  const { toast } = useToast();

  const [formData, setFormData] = useState<Template>({
    id: template?.id || 0,
    name: template?.name || "",
    content: template?.content || "",
    type: template?.type || "static",
    language: template?.language || "",
    character_count: template?.character_count || 0,
    variables: template?.variables || [],
    created_at: template?.created_at || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (template) {
      setFormData({
        id: template.id,
        name: template.name,
        content: template.content,
        type: template.type,
        language: template.language,
        character_count: template.character_count,
        variables: template.variables || [],
        created_at: template.created_at,
      });
    }
  }, [template]);

  // Automatically generate content based on variables
  useEffect(() => {
    if (formData.type === "dynamic" && formData.variables?.length > 0) {
      // Clean up the variables input (split by commas, trim spaces, and remove empty values)
      const cleanedVariables = formData.variables
      ?.map((variable: string) => variable.trim()) // Trim spaces
      .filter((variable: string) => variable.length > 0);
  
      // Create placeholders from the cleaned variables
      const placeholders = cleanedVariables
      .map((variable: string) => `{${variable}}`) // Wrap each variable with {}
      .join(" ");// Ensure spaces between placeholders, not commas
  
      setFormData((prevData) => ({
        ...prevData,
        content: prevData.content
          .replace(/{.*?}/g, "") // Remove all previous placeholders from content
          .trim() // Remove leading/trailing spaces
          + ` ${placeholders}`, // Add the new placeholders with a space in between
      }));
    }
  }, [formData.variables]);
  
  

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      closeModal();
    } catch (error: any) {
      toast({
        open: true,
        description: "Error occurred while saving template",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: id === "variables" ? value.split(", ").map((item) => item.trim()) : value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">
          {template ? "Edit Template" : "Create Template"}
        </h2>
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
        {successMessage && <div className="text-green-600 text-sm mb-2">{successMessage}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 p-2 w-full border rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="type" className="block text-sm font-medium text-gray-700">
              Type
            </label>
            <select
              id="type"
              value={formData.type}
              onChange={handleChange}
              className="mt-1 p-2 w-full border rounded-md"
              required
            >
              <option value="static">Static</option>
              <option value="dynamic">Dynamic</option>
            </select>
          </div>
          {formData.type === "dynamic" && (
            <div className="mb-4">
              <label htmlFor="variables" className="block text-sm font-medium text-gray-700">
                Variables
              </label>
              <input
                type="text"
                id="variables"
                value={formData.variables?.join(", ")}
                onChange={handleChange}
                className="mt-1 p-2 w-full border rounded-md"
              />
              <small className="text-gray-500">Enter variables separated by commas</small>
            </div>
          )}
          <div className="mb-4">
            <label htmlFor="content" className="block text-sm font-medium text-gray-700">
              Content
            </label>
            <textarea
              id="content"
              value={formData.content}
              onChange={handleChange}
              className="mt-1 p-2 w-full border rounded-md"
              required
            />
            <span>Characters: {formData.content.length}</span>
          </div>
          <div className="mb-4">
            <label htmlFor="language" className="block text-sm font-medium text-gray-700">
              Language
            </label>
            <input
              type="text"
              id="language"
              value={formData.language}
              onChange={handleChange}
              className="mt-1 p-2 w-full border rounded-md"
              required
            />
          </div>
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={closeModal}
              className="py-2 px-4 bg-gray-400 text-white rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="py-2 px-4 bg-blue-600 text-white rounded-md"
            >
              {isSubmitting ? "Saving..." : template ? "Save Changes" : "Create Template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TemplateForm;
