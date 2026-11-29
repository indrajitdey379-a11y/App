
import type { Media } from "@/types/media";
import SectionHeading from "@/components/common/SectionHeading";
import MediaGrid from "@/components/media/MediaGrid";

interface HomeMediaSectionProps {
  title: string;
  subtitle?: string;
  items: Media[];
  viewAllHref?: string;
  emptyMessage?: string;
}

export default function HomeMediaSection({
  title,
  subtitle,
  items,
  viewAllHref,
  emptyMessage,
}: HomeMediaSectionProps) {
  return (
    <section className="container py-8">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        viewAllHref={viewAllHref}
      />

      <MediaGrid
        items={items}
        emptyMessage={
          emptyMessage || `No ${title.toLowerCase()} available yet.`
        }
      />
    </section>
  );
}
