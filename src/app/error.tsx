"use client";

import { RotateCw } from "lucide-react";
import { useEffect } from "react";

import { LostPage } from "@/components/bento/lost-page";
import { profile } from "@/content/site";

/** Shown in place of a page that failed to render. Try again renders the page again. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <title>{`Something went wrong — ${profile.name}`}</title>
      <LostPage
        title="Something went wrong."
        text="This page didn't load."
        next="Try again, or come back in a moment."
        help="Still not working?"
        action={
          <button type="button" className="pill mt-6" onClick={() => retry()}>
            Try again
            <RotateCw className="again" strokeWidth={2} aria-hidden="true" />
          </button>
        }
      />
    </>
  );
}
