/** Public base URL, used for canonical links, the sitemap and Open Graph. Set NEXT_PUBLIC_SITE_URL when deploying. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Where feedback goes. Shown on the contact page and used for mailto links. */
export const CONTACT_EMAIL = "harshvardhanchauhanharshvardha@gmail.com";
export const SITE_NAME = "Fruitful";

/** A mailto: link with a prefilled subject and body. Nothing is sent until the visitor presses send in their own email app. */
export function mailto(subject: string, body = "") {
  const q = new URLSearchParams();
  q.set("subject", subject);
  if (body) q.set("body", body);
  return `mailto:${CONTACT_EMAIL}?${q.toString().replace(/\+/g, "%20")}`;
}

export const TOPICS = [
  { id: "love", label: "I like the website", subject: "I like Fruitful" },
  { id: "idea", label: "I have an idea or improvement", subject: "Idea for Fruitful" },
  { id: "error", label: "I found a wrong number or a broken page", subject: "Correction for Fruitful" },
  { id: "fruit", label: "Please add a fruit", subject: "Please add a fruit to Fruitful" },
  { id: "other", label: "Something else", subject: "Hello from a Fruitful visitor" },
] as const;
