import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";
const apiVersion = process.env.SANITY_API_VERSION || "2024-01-01";

export const sanityClient = createClient({
  projectId: projectId ?? "placeholder",
  dataset,
  apiVersion,
  useCdn: process.env.NODE_ENV === "production",
  token: process.env.SANITY_READ_TOKEN,
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

// ── Marketing page queries ─────────────────────────────────────────────────────

export async function getHomePage() {
  return sanityClient.fetch(`*[_type == "homePage"][0]{
    hero,
    featureBlocks,
    testimonials,
    cta
  }`);
}

export async function getPricingPage() {
  return sanityClient.fetch(`*[_type == "pricingPage"][0]{
    plans,
    faq
  }`);
}

export async function getSiteSettings() {
  return sanityClient.fetch(`*[_type == "siteSettings"][0]{
    siteName,
    tagline,
    logo,
    nav,
    footer,
    social
  }`);
}

export async function getLegalPage(slug: string) {
  return sanityClient.fetch(
    `*[_type == "legalPage" && slug.current == $slug][0]{
      title,
      slug,
      body,
      updatedAt
    }`,
    { slug }
  );
}

export async function getBlogPosts() {
  return sanityClient.fetch(`*[_type == "post"] | order(publishedAt desc){
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    "coverImageUrl": coverImage.asset->url
  }`);
}

export async function getBlogPost(slug: string) {
  return sanityClient.fetch(
    `*[_type == "post" && slug.current == $slug][0]{
      _id,
      title,
      "slug": slug.current,
      body,
      publishedAt,
      "coverImageUrl": coverImage.asset->url
    }`,
    { slug }
  );
}
