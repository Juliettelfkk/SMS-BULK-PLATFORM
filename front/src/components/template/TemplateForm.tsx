"use client";

import React, { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Template } from "@/types/templateType";
import { Signal, Wifi, Battery, ChevronLeft } from "lucide-react";
import { formatDate, set } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DevicePhoneMobileIcon } from "@heroicons/react/24/outline";
import StandardVariablesButton from "./StandardVariablesButton";
interface TemplateFormProps {
  template?: Template | null;
  closeModal: () => void;
  onSubmit: (templateData: Template) => void;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
}

const TemplateForm: React.FC<TemplateFormProps> = ({
  template = null,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
}) => {

  const { toast } = useToast();
  const textAreaRef = useRef(null);
  const keywordTimeoutRef = useRef<number | null>(null);
  const languages = [ "English", "French", "Arabic" , "Amazigh"];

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
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (template) {
      setFormData({
        id: template.id,
        name: template.name,
        content: template.content,
        type: template.type,
        language: template.language,
        character_count: template.character_count,
        created_at: template.created_at,        
      });
    }
  }, [template]);

  // Scan content for variables when it changes
  useEffect(() => {
    const matches = formData.content.match(/\{([^}]+)\}/g) || [];
    const extractedVariables = matches.map((match) => match.slice(1, -1));

    // Add any new variables found in content
    const newVariables = extractedVariables.filter(
      (variable) => !formData.variables?.includes(variable)
    );

    if (newVariables.length > 0) {
      setFormData((prev) => ({
        ...prev,
        variables: Array.isArray(prev.variables)
          ? [...prev.variables, ...newVariables]
          : [...newVariables],
      }));
    }
  }, [formData.content]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    // Clear existing timeout
    if (keywordTimeoutRef.current !== null) {
      clearTimeout(keywordTimeoutRef.current);
    }

    // Set new timeout
    keywordTimeoutRef.current = window.setTimeout(() => {
      if (value.trim() && !formData.variables?.includes(value.trim())) {
        setFormData((prev) => ({
          ...prev,
          variables: Array.isArray(prev.variables)
            ? [...prev.variables, value.trim()]
            : [value.trim()],
        }));
        setInputValue("");
      }
    }, 1000); // 1 second delay
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      if (!formData.variables?.includes(inputValue.trim())) {
        setFormData((prev) => ({
          ...prev,
          variables: Array.isArray(prev.variables)
            ? [...prev.variables, inputValue.trim()]
            : [inputValue.trim()],
        }));
      }
      setInputValue("");
      // Clear the timeout when Enter is pressed
      if (keywordTimeoutRef.current !== null) {
        clearTimeout(keywordTimeoutRef.current);
      }
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (keywordTimeoutRef.current !== null) {
        clearTimeout(keywordTimeoutRef.current);
      }
    };
  }, []);

  const findUsedVariables = () => {
    const matches = formData.content.match(/\{([^}]+)\}/g) || [];
    return matches.map((match) => match.slice(1, -1));
  };

  const removeKeyword = (indexToRemove: number) => {
    const usedVariables = findUsedVariables();
    const variableToRemove = formData.variables?.[indexToRemove];

    // Check if the variable is used in content
    if (usedVariables.includes(variableToRemove)) {
      setError(`Cannot remove variable {${variableToRemove}} as it is used in the content.`);
      return;
    }

    setError('');
    setFormData((prev) => ({
      ...prev,
      variables:
        prev.variables?.filter(
          (_: string, index: number) => index !== indexToRemove
        ) || [],
    }));
  };

  const handleDragStart = (e: React.DragEvent, keyword: string) => {
    e.dataTransfer.setData("text/plain", `{${keyword}}`);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const keyword = e.dataTransfer.getData("text/plain");
    insertKeywordAtCursor(keyword);
  };

  const insertKeywordAtCursor = (keywordText: string) => {
    const textarea = textAreaRef.current as unknown as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;
    const newText =
      currentText.substring(0, start) +
      keywordText +
      currentText.substring(end);

    setFormData((prev) => ({
      ...prev,
      content: newText,
    }));

    window.setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + keywordText.length,
        start + keywordText.length
      );
    }, 0);
  };

  const handleKeywordClick = (keyword: string) => {
    insertKeywordAtCursor(`{${keyword}}`);
  };

  const getPreviewMessages = () => {
    if (!formData.content) return [];
    return formData.content.split("\n").filter((text) => text.trim());
  };

  const formatMessageText = (text: string) => {
    let formattedText = text;
    formData.variables?.forEach((keyword: string) => {
      const regex = new RegExp(`{${keyword}}`, "g");
      formattedText = formattedText.replace(
        regex,
        `<span class="text-green-700 font-semibold">{${keyword}}</span>`
      );
    });
    return formattedText;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // Validation checks
    if (!formData.name) {
      setError("Please enter a name");
      return;
    }
    if (error) {
      return;
    }
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
    } catch (error: any) {
      setError(error.message || "something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };
  const currentDate = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg p-6 w-full max-w-6xl flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto">
        {/* Form Section */}
        <div className="flex-1">
          <h2 className="text-xl font-semibold mb-4">
            {template ? "Edit Template" : "Create Template"}
          </h2>
          {successMessage && (
            <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
              {successMessage}
            </div>
          )}
          {error && (
            <div className="bg-red-100 text-red-800 p-2 rounded-md mb-4">
              {error}
            </div>
          )}
  
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="mt-1 p-2 w-full border rounded-md"
                required
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="type"
                className="block text-sm font-medium text-gray-700"
              >
                Type
              </label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => {
                  const type = e.target.value as "static" | "dynamic";
                  if (type === "static" || type === "dynamic") {
                    setFormData((prev) => ({ ...prev, type }));
                  }
                }}
                className="mt-1 p-2 w-full border rounded-md"
                required
              >
                <option value="static">Static</option>
                <option value="dynamic">Dynamic</option>
              </select>
            </div>
            {formData.type === "dynamic" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Variables
                </label>
                <div className="border rounded-lg p-2 min-h-24 bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.variables?.map(
                      (keyword: string, index: number) => (
                        <div
                          key={index}
                          draggable
                          onDragStart={(e) => handleDragStart(e, keyword)}
                          className="group flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm transition-colors"
                        >
                          <span
                            onClick={() => handleKeywordClick(keyword)}
                            className="cursor-pointer hover:text-blue-600 flex items-center gap-1"
                          >
                            <span className="opacity-50 group-hover:opacity-100">
                              ⋮
                            </span>
                            {keyword}
                          </span>
                          <button
                            type="button" // Explicitly prevents the button from submitting the form
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeKeyword(index);
                            }}
                            className="hover:text-blue-600 font-bold ml-1"
                          >
                            ×
                          </button>
                        </div>
                      )
                    )}
                  </div>
  
                  <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a keyword and wait or press Enter..."
                    className="w-full border-none focus:outline-none p-1"
                  />
                </div>
              </div>
            )}
            <div className="mb-4">
              <div className="flex justify-between ">
              <label
                htmlFor="content"
                className="block  text-sm font-medium text-gray-700"
              >
                Content (drag or click keywords to add) 

              </label> 

              <div className=" ">
  {<StandardVariablesButton handleDragStart={handleDragStart} handleKeywordClick={handleKeywordClick}/>}
</div>   
              </div>
             <textarea
                ref={textAreaRef}
                id="content"
                value={formData.content}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, content: e.target.value }))
                }
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="mt-1 p-2 w-full border rounded-md min-h-32"
                required
              />
              <span>Characters: {formData.content.length}</span>
              
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Language
              </label>
              <Select
                value={formData.language}
                onValueChange={(value: string) => setFormData((prev) => ({ ...prev, language: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a language">
                    {formData.language}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {languages.map((language) => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                {isSubmitting
                  ? "Saving..."
                  : template
                  ? "Save Changes"
                  : "Create Template"}
              </button>
            </div>
          </form>
        </div>
  
        {/* Preview Section */}
        <div className="flex-1 flex justify-center">
          <div className="mx-auto border-8 border-black rounded-3xl shadow-lg w-80 h-auto relative">
            {/* Status Bar */}
            <div className="bg-slate-700 text-white px-4 py-2 flex justify-between items-center text-xs rounded-t-3xl">
              <div>{currentDate}</div>
              <div className="flex items-center gap-3">
                <Signal className="h-4 w-4" />
                <Wifi className="h-4 w-4" />
                <Battery className="h-4 w-4" />
              </div>
            </div>
  
            {/* Messages Container */}
            <div className="p-4 space-y-3 h-96 overflow-y-auto bg-zinc-100">
              {getPreviewMessages().map((message, index) => (
                <div key={index} className="flex justify-start">
                  <div className="relative max-w-[80%] bg-blue-100 text-gray-700 px-4 py-2 rounded-2xl">
                    <div
                      className="text-sm"
                      dangerouslySetInnerHTML={{
                        __html: formatMessageText(message),
                      }}
                    />
                    <div className="text-xs text-gray-400 mt-1">Delivered</div>
                  </div>
                </div>
              ))}
            </div>
  
            {/* Message Input */}
            <div className="mb-0 px-2 py-7 flex items-center gap-2 border-t rounded-b-3xl">
              <input
                type="text"
                placeholder="iMessage"
                className="flex-1 bg-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 outline-none"
              />
              <button className="bg-blue-500 text-white px-3 py-2 rounded-full text-sm">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

};


export default TemplateForm;
