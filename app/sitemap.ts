import type { MetadataRoute } from "next";
import { studies } from "../graphics/studies";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.SITE_URL;
  if (!origin) return [];
  return ["/", "/work/fleetmind", "/work/bankintel-ai", "/lab", "/resume", ...studies.map(study => "/experiments/" + study.slug)]
    .map(path => ({ url: new URL(path, origin).href }));
}
