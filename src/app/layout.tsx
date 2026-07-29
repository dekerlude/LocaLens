import type { Metadata } from "next";
import "@/styles/globals.css";
import "@/styles/tokens.css";

export const metadata: Metadata = {
  title: "LocalLens - AI-Powered Neighborhood Scoring",
  description: "Find your perfect neighborhood with personalized AI insights",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
        {children}
      </body>
    </html>
  );
}
