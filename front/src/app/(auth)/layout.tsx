import LanguageSelector from "@/components/ui/LanguageSelector";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {" "}
      <LanguageSelector />
      {children}
    </div>
  );
}
