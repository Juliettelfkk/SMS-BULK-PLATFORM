"use client";

import React, { useEffect, useState } from "react";
import {
  StandardVariablesResponse,
  templateApi,
  TemplateVariable,
} from "@/services/api/template";
import { Spinner } from "@nextui-org/react";

// const StandardVariablesButton = (handleDragStart : (e: React.DragEvent, keyword: string) => void , 
// handleKeywordClick : (keyword: string) => void) => {


const StandardVariablesButton = ({
  handleDragStart,
  handleKeywordClick
}: {
  handleDragStart: (e: React.DragEvent, keyword: string) => void;
  handleKeywordClick: (keyword: string) => void;
}) => {
  const [standardVariables, setStandardVariables] = useState<
    TemplateVariable[]
  >([]);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const fetchStandardVariables = async () => {
    try {
      const response: StandardVariablesResponse =
        await templateApi.getStandardVariables();
      setStandardVariables(response.data);
      setMessage(response.message);
    } catch (error) {
      // If the backend returns an error message, use it; otherwise use a default.
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
   fetchStandardVariables();

    
  }, []);


  return (
    <div className="relative inline-block">
      <button
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  }}
  aria-label={isOpen ? "Close variables menu" : "Open variables menu"}
        className="ml-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200"
      >
        ℹ️ Standard Variables
      </button>

      {isOpen && (
        <div className="absolute right-0 z-10 mt-2 min-w-[16rem] max-w-full bg-white border rounded-lg shadow-lg p-4">
        {error && <p className="text-sm text-red-500">{error}</p>}

          {loading ? (
            <div className="flex justify-center items-center">
              <Spinner color="primary" />
            </div>
            
          ) : (
            <div className="flex flex-wrap gap-2 mb-2">
              {standardVariables.map((variable) => (
                <div
                  key={variable.name}
                  draggable
                  onDragStart={(e) => handleDragStart(e, variable.name)}
                  className="group flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm transition-colors"
                  title={variable.description }
                  
                >
                  <span
                    onClick={() => handleKeywordClick(variable.name)}
                    className="cursor-pointer hover:text-green-600 flex items-center gap-1"
                  >
                    <span className="opacity-50 group-hover:opacity-100">
                      ⋮
                    </span>
                    {variable.name}
                  </span>
                </div>
              ))}
              {message && <p className="text-sm text-gray-500">{message}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StandardVariablesButton;
