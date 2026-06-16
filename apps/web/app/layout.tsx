import "@repo/ui/styles.css";
import "./globals.css";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { UserProvider } from "../context/UserContext";

export const metadata: Metadata = {
  title: "DeployLite | Deploy Apps in under 2 minutes",
  description: "A Vercel-like deployment platform focused on freelancers, agencies, small startups, and indie hackers. Simple flat monthly fee hosting.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={GeistSans.className}>
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
