import { resources } from "@/lib/data";
import { resourceUrl } from "@/lib/seo";
import { absUrl, LAST_UPDATED_ISO, REPO_URL, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/** The whole index as JSON, for scripts and AI tools. */
export function GET() {
  const body = {
    name: SITE_NAME,
    url: absUrl("/"),
    source: REPO_URL,
    updated: LAST_UPDATED_ISO,
    count: resources.length,
    resources: resources.map((r) => ({ ...r, page: resourceUrl(r) })),
  };
  return Response.json(body);
}
