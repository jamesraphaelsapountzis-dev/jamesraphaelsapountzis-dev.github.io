import type { Metadata } from "next";

import { LostPage } from "@/components/bento/lost-page";
import { profile } from "@/content/site";

export const metadata: Metadata = {
  title: `Page not found — ${profile.name}`,
};

export default function NotFound() {
  return (
    <LostPage code="404" title="Page not found." text="The link may be out of date, or the address mistyped." />
  );
}
