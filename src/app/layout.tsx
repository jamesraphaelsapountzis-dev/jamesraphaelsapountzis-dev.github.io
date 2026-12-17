import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";

import { preIntroScript } from "@/components/bento/bento-grid";
import { Toaster } from "@/components/ui/sonner";
import { profile } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  // Lets canonical links and the icons resolve to full addresses on your domain.
  metadataBase: new URL(profile.url),
  title: `${profile.name} — ${profile.role}`,
  description: `${profile.name}, ${profile.role.toLowerCase()}. ${profile.headline}`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `pre` is added by the inline script before paint, so <html> may differ from the server render.
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preIntroScript }} />
      </head>
      <body>
        {children}
        <Toaster
          position="bottom-right"
          offset="1.5rem"
          duration={2400}
          toastOptions={{ unstyled: true, classNames: { toast: "toast-card" } }}
        />
      </body>
    </html>
  );
}
