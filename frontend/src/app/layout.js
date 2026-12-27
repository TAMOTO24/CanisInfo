import Header from "@/components/Header/Header";
import "../globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="h-dvh overflow-hidden">
        <Header />
        <main className="pt-[72px] h-full overflow-hidden flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
