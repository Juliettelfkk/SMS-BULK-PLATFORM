"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { InstantSMS, InstantSmsService } from "@/services/api/instantSmsService";
import { Loader2 } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function InstantSMSView() {
  const { id } = useParams();
  const router = useRouter();
  const [sms, setSms] = useState<InstantSMS | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchSms = async () => {
      try {
        const data = await InstantSmsService.getById(Number(id));
        setSms(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch SMS.");
      } finally {
        setLoading(false);
      }
    };

    fetchSms();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-6 w-6 text-gray-500" />
        <span className="ml-2">Loading SMS...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-center mt-10">
        <p>{error}</p>
      </div>
    );
  }

  if (!sms) {
    return <div className="text-center mt-10">SMS not found.</div>;
  }

  return (
    <div>
      <Breadcrumb pageName="SMS Detail" />
      <Card className="p-6 mt-4 shadow-md">
        <CardContent>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Message</h2>
            <p className="text-gray-700">{sms.message}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <Badge>{sms.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500">Sent At</p>
                <p>{sms.sent_at || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Recipients</p>
                <p>{sms.total_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p>{sms.completed_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Failed</p>
                <p>{sms.failed_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created By</p>
                <p>{sms.created_by || "N/A"}</p>
              </div>
            </div>

            {(sms.contacts && sms.contacts.length > 0) && (
              <div className="mt-6">
                <h3 className="font-semibold">Individual Contacts</h3>
                <ul className="list-disc list-inside">
                  {sms.contacts.map((contact, idx) => (
                    <li key={idx}>{contact.full_name} - {contact.phone_number}</li>
                  ))}
                </ul>
              </div>
            )}

            {(sms.groups && sms.groups.length > 0) && (
              <div className="mt-6">
                <h3 className="font-semibold">Groups</h3>
                <ul className="list-disc list-inside">
                  {sms.groups.map((group, idx) => (
                    <li key={idx}>{group.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
