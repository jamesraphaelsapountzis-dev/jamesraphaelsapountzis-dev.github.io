import { about, contact, elsewhere, experience, profile, type Project } from "@/content/site";

// Structured data (schema.org JSON-LD) tells search engines and AI tools who the site is
// about and what each project is. Validate it with https://validator.schema.org.

const PERSON_ID = `${profile.url}/#person`;

/** You, as search engines should know you. */
const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: profile.name,
  jobTitle: profile.role,
  description: `${profile.role} in ${contact.city}, ${contact.country.name}. ${experience.focus} ${about.fact}`,
  url: profile.url,
  image: `${profile.url}${profile.avatar}`,
  address: { "@type": "PostalAddress", addressLocality: contact.city, addressCountry: contact.country.code },
  knowsAbout: about.stack,
  sameAs: elsewhere.map((l) => l.href),
};

/** The home page: the site, and the profile page it is about. */
export const homeData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${profile.url}/#website`,
      url: profile.url,
      name: profile.name,
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${profile.url}/#profile`,
      url: profile.url,
      name: `${profile.name} — ${profile.role}`,
      isPartOf: { "@id": `${profile.url}/#website` },
      mainEntity: { "@id": PERSON_ID },
    },
    person,
  ],
};

/** A project page: the work, made by you. */
export function projectData(p: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${profile.url}/work/${p.slug}/#work`,
    url: `${profile.url}/work/${p.slug}/`,
    name: p.title,
    description: p.summary,
    genre: p.kind,
    dateCreated: String(p.year),
    keywords: p.stack.join(", "),
    creator: { "@type": "Person", "@id": PERSON_ID, name: profile.name, url: profile.url },
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no text can close the tag. */
export function toJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
