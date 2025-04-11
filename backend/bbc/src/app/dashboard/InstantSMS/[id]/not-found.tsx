// app/not-found.tsx or app/dashboard/InstantSMS/[id]/not-found.tsx
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <h1 className="text-3xl font-bold mb-2">SMS Not Found</h1>
      <p className="text-gray-500 mb-6">
        The SMS you’re looking for doesn’t exist or has been deleted.
      </p>
      <Link href="/dashboard/InstantSMS">
        <Button className="text-white flex items-center">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to InstantSMS
        </Button>
      </Link>
    </div>
  );
}
