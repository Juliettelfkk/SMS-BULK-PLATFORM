import LanguageSelector from "@/components/ui/LanguageSelector";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-600 to-red-700">
      {" "}
      <LanguageSelector />
      {children}
    </div>
  );
}
