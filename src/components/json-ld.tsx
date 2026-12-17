import { toJsonLd } from "@/lib/structured-data";

/** Structured data for search engines and AI tools. Not shown on the page. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />;
}
