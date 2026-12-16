import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/components/rdx";
import { WorkItem } from "@/components/WorkItem";
import { featuredWorks, works } from "@/lib/works";
import "@/styles/featured-works.css";

export function FeaturedWorks() {
  return (
    <section id="works" className="rdx-wrap rdx-section featured-works" aria-labelledby="rdx-works-heading">
      <SectionHead
        id="rdx-works-heading"
        label="01"
        title="個人開発"
        description="企画からデプロイまでひとりでやっています。"
      />
      <div className="featured-works__plates">
        {featuredWorks.map((work, i) => (
          <WorkItem key={work.slug} work={work} index={i + 1} compact={i > 0} priority={i === 0} />
        ))}
      </div>
      <div className="rdx-foot" data-rv>
        <span>
          全 {works.length} 作品のうち {featuredWorks.length} 作品を掲載
        </span>
        <Link to="/works" className="rdx-more">
          すべての作品
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
