import type { Metadata } from "next";
import "./globals.css";

import { AppProviders } from "@/components/AppProviders";
import { TopNav } from "@/components/TopNav";
import { CreatePostModalProvider } from "@/components/CreatePostModalProvider";

export const metadata: Metadata = {
  title: "r/Sports",
  description: "A Reddit-style community clone for sports discussions",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <CreatePostModalProvider>
            <div className="min-h-screen">
              <TopNav />
              <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
            </div>
          </CreatePostModalProvider>
        </AppProviders>
      </body>
    </html>
  );
}


