import { MetadataRoute } from "next";
import { ELEMENT_CATEGORIES } from "@/constants";
import { supabase } from "@/supabaseClient";
import { ROOMS, STYLES } from "@/lib/seoData";
import { STORE_PRODUCTS } from "@/lib/storeData";
import { ALL_TIPS } from "@/lib/tipsData";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://aihomedecorator.com";
  const siteLastModified = new Date("2026-12-22T00:00:00Z");
  const tipsLastModified = new Date("2026-11-26T00:00:00Z");
  const citiesLastModified = new Date("2026-11-26T00:00:00Z");
  const guidesLastModified = new Date("2026-11-18T00:00:00Z");
  const storeLastModified = new Date("2026-11-27T00:00:00Z");
  const legalLastModified = new Date("2026-06-15T00:00:00Z");

  // 1. High-Priority Primary Hubs
  const primaryRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/store`,
      lastModified: storeLastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tips`,
      lastModified: tipsLastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: citiesLastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/ideas`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/guide`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/usa`,
      lastModified: citiesLastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
  ];

  // 2. Legal / Policy Pages
  const legalRoutes: MetadataRoute.Sitemap = ["/terms", "/policy", "/disclaimer"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: legalLastModified,
    changeFrequency: "yearly",
    priority: 0.3,
  }));

  // 3. Design Category & Style Pages (Existing 98 Studio Routes)
  const designRoutes: MetadataRoute.Sitemap = ELEMENT_CATEGORIES.flatMap((category) =>
    category.choices.map((choice) => {
      const styleSlug = choice.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return {
        url: `${baseUrl}/design/${category.id}/${styleSlug}`,
        lastModified: citiesLastModified,
        changeFrequency: "monthly" as const,
        priority: 0.75,
      };
    })
  );

  // 4. Programmatic Local SEO: 50 US Metropolitan Cities
  const { data: citiesData } = await supabase.from("seo_cities").select("state, city");
  const cityRoutes: MetadataRoute.Sitemap = (citiesData || []).map((city) => ({
    url: `${baseUrl}/usa/${city.state.toLowerCase()}/${city.city.toLowerCase()}`,
    lastModified: citiesLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // 5. Programmatic SEO: 15 Definitive Style Guides
  const styleGuideRoutes: MetadataRoute.Sitemap = STYLES.map((style) => ({
    url: `${baseUrl}/guide/${style.slug}`,
    lastModified: guidesLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  // 6. Programmatic SEO: 120 Room × Style Idea Pages (8 rooms × 15 styles)
  const roomIdeaRoutes: MetadataRoute.Sitemap = ROOMS.flatMap((room) =>
    STYLES.map((style) => ({
      url: `${baseUrl}/ideas/${room.slug}/${style.slug}`,
      lastModified: guidesLastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  );

  // 7. Design Store: Digital Playbooks & Guides
  const storeProductRoutes: MetadataRoute.Sitemap = STORE_PRODUCTS.map((prod) => ({
    url: `${baseUrl}/store/${prod.slug}`,
    lastModified: storeLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // 8. Programmatic SEO: 30 Expert Home Improvement Playbooks (Lighting & Painting)
  const tipsRoutes: MetadataRoute.Sitemap = ALL_TIPS.map((tip) => ({
    url: `${baseUrl}/tips/${tip.slug}`,
    lastModified: tipsLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [
    ...primaryRoutes,
    ...tipsRoutes,
    ...cityRoutes,
    ...styleGuideRoutes,
    ...roomIdeaRoutes,
    ...storeProductRoutes,
    ...designRoutes,
    ...legalRoutes,
  ];
}
