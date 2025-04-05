import React, { useEffect } from "react";
import { Campagne, CampagneType } from "@/types/campagne";
import { Clock, FileSpreadsheet, Users } from "lucide-react";

interface CampaignSummaryProps {
  formData: Campagne;
  types: CampagneType[];
  selectedOption: "contact" | "group" | "file" | "";
  contactFiles: File[];
  getTemplateName: (templateId?: string | number) => string;
}

const CampaignSummary: React.FC<CampaignSummaryProps> = ({
  formData,
  types,
  selectedOption,
  contactFiles,
  getTemplateName
}) => {

  useEffect(() => {
    console.log("formData:", formData);
    console.log("formData.template:", formData.template);
    console.log("formData.template?.content:", formData.template?.content);
  }, [formData]);
  
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <h3 className="text-lg font-medium mb-4 text-gray-800">Campaign Summary</h3>

      <div className="space-y-6">
        {/* Campaign Info */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-medium">Name:</span>
            <span className="text-gray-700">{formData.name || "Untitled Campaign"}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-medium">Type:</span>
            <span className="text-gray-700">
              {types.find((t) => t.id === formData.type_id)?.name || "Not selected"}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-medium">Content</span>
            <span className="text-gray-700">
            {formData.content  || "No Campaign Content"}


            </span>
            </div>

          <div className="flex justify-between items-center">
            <span className="font-medium">Template:</span>
            <span className="text-gray-700">{getTemplateName()}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-medium">Schedule:</span>
            <span className="text-gray-700">
              {formData.schedule_type === "date" ? (
                formData.scheduled_at ? new Date(formData.scheduled_at).toLocaleString() : "Not scheduled"
              ) : (
                `Recurring: ${formData.cron_expression || "Not configured"}`
              )}
            </span>
          </div>
        </div>

        {/* Recipients */}
        <div className="border-t border-gray-200 pt-3">
          <h4 className="font-medium mb-2">Recipients</h4>

          {selectedOption === "contact" && (
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="w-4 h-4" />
              <span>
                {formData.contacts && formData.contacts.length > 0
                  ? `${formData.contacts.length} contacts selected`
                  : "No contacts selected"}
              </span>
            </div>
          )}

          {selectedOption === "group" && (
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="w-4 h-4" />
              <span>
                {formData.contact_groups && formData.contact_groups.length > 0
                  ? `${formData.contact_groups.length} groups selected`
                  : "No groups selected"}
              </span>
            </div>
          )}

          {selectedOption === "file" && (
            <div className="flex items-center gap-2 text-gray-700">
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                {contactFiles.length > 0
                  ? `${contactFiles.length} file(s) selected`
                  : "No files selected"}
              </span>
            </div>
          )}

          {selectedOption === "" && (
            <div className="text-amber-600 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Please select a recipient method</span>
            </div>
          )}
        </div>

        {/* Important Notes */}
        <div className="border-t border-gray-200 pt-3">
          <h4 className="font-medium mb-2">Important Notes</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold mt-0.5">•</span>
              <span>Contact list is required to create a campaign</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold mt-0.5">•</span>
              <span>Template selection is optional</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold mt-0.5">•</span>
              <span>You can compose or edit your message after creating the campaign</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CampaignSummary;
