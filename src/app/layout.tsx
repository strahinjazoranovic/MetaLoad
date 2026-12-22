import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./ui/globals.css";
import Image from "next/image";

export const metadata = {
  title: "MetaLoad",
  description: "Call Of Duty Warzone Loadouts",
};

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.className} relative min-h-screen`}>
        {/* Background Image */}
        <div className="fixed inset-0 pointer-events-none">
          <Image
            src="/images/mw4.avif"
            alt="Metaload"
            fill
            priority
            sizes="100vw"
            className="object-cover blur-xs"
          />
        </div>

        {children}

        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
