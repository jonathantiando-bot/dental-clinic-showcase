import type { MetadataRoute } from "next";
import { getPublishedServices } from "@/lib/clinic-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/cabinet",
    "/soins",
    "/equipe",
    "/galerie",
    "/rendez-vous",
    "/contact",
    "/mentions-legales",
    "/politique-de-confidentialite",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1 : route === "/rendez-vous" || route === "/soins" ? 0.9 : 0.7,
  }));

  try {
    const services = await getPublishedServices();
    const serviceRoutes = services.map((svc) => ({
      url: `${baseUrl}/soins/${svc.slug}`,
      lastModified: new Date(svc.updated_at || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...serviceRoutes];
  } catch {
    return staticRoutes;
  }
}
