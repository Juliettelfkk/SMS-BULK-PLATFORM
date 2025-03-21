import Link from "next/link";
export default function CampagneNotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold mb-4">Campagne not found</h1>
      <div>
        <Link
          href="/dashboard/campagne"
          className="mt-4 rounded-md bg-blue-500 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-400"
        >
          Go Back
        </Link>
      </div>
    </div>
  );
}
