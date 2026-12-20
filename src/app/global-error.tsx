"use client";

import { GeistSans } from "geist/font/sans";
import { RotateCw } from "lucide-react";
import { useEffect } from "react";

import { LostPage } from "@/components/bento/lost-page";
import { profile } from "@/content/site";
import "./globals.css";

/**
 * Shown when the root layout itself fails. It replaces the whole document, so it brings its own
 * <html>, styles and font.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={GeistSans.variable}>
      <body>
        <title>{`Something went wrong — ${profile.name}`}</title>
        <LostPage
          title="Something went wrong."
          text="The site didn't load."
          next="Try again, or come back in a moment."
          help="Still not working?"
          action={
            <button type="button" className="pill mt-6" onClick={() => retry()}>
              Try again
              <RotateCw className="again" strokeWidth={2} aria-hidden="true" />
            </button>
          }
        />
      </body>
    </html>
  );
}
