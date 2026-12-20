import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";

import { preIntroScript } from "@/components/bento/bento-grid";
import { Toaster } from "@/components/ui/sonner";
import { contact, profile } from "@/content/site";
import { share } from "@/lib/share";
import "./globals.css";

const title = `${profile.name} — ${profile.role}`;
const description = `${profile.name}, ${profile.role.toLowerCase()} in ${contact.city}, ${contact.country.name}. ${profile.headline}`;

export const metadata: Metadata = {
  // Lets canonical links, the icons and the link previews resolve to full addresses on your domain.
  metadataBase: new URL(profile.url),
  title,
  description,
  ...share(title, description, "/"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `intro` is added by the inline script before paint, so <html> may differ from the server render.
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
