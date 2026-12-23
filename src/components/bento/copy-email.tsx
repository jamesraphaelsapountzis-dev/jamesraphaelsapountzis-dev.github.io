"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { contact } from "@/content/site";
import { cue } from "@/lib/feedback";

/** The address as a link, with a button that copies it. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mail">
      <a href={`mailto:${contact.email}`}>{contact.email}</a>
      <button
        type="button"
        aria-label={copied ? "Email address copied" : "Copy the email address"}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(contact.email);
          } catch {
            return; // No clipboard access: the address is still there to select.
          }
          cue("copy");
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
      >
        {copied ? <Check strokeWidth={2} aria-hidden="true" /> : <Copy strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
  );
}
