import Explorer from "@/components/Explorer";
import { resources } from "@/lib/data";
import { homeJsonLd, jsonLdString } from "@/lib/seo";

export default function Home() {
  const years = [...new Set(resources.map((r) => r.year).filter((y): y is number => !!y))].sort((a, b) => b - a);
  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-20 pt-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd(resources)) }} />
      <Explorer resources={resources} years={years} />
    </div>
  );
}
