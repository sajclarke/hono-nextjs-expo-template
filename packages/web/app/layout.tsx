import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";

export const metadata: Metadata = {
  title: "YOUR_APP_NAME Dashboard",
  description: "YOUR_ORGANIZATION field report management system",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <QueryProvider>{children}</QueryProvider>
        {process.env["NEXT_PUBLIC_UMAMI_URL"] && (
          <Script
            src={process.env["NEXT_PUBLIC_UMAMI_URL"]}
            data-website-id={process.env["NEXT_PUBLIC_UMAMI_WEBSITE_ID"]}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
