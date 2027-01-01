import { Link } from "@tanstack/react-router";
import { SectionHead } from "@/components/rdx";
import { WorkItem } from "@/components/WorkItem";
import { featuredWorks } from "@/lib/works";
import "@/styles/featured-works.css";

/** トップの作品欄。先頭を大きく、残りを 2 列で並べる。詳細は /works に任せる */
export function FeaturedWorks() {
  return (
    <section id="works" className="rdx-wrap rdx-section" aria-labelledby="rdx-works-heading">
      <SectionHead id="rdx-works-heading" title="個人開発" />
      <div className="featured-works">
        {featuredWorks.map((work, i) => (
          <WorkItem key={work.slug} work={work} brief priority={i === 0} />
        ))}
      </div>
      <div className="rdx-foot">
        <Link to="/works" className="rdx-more">
          すべての作品を見る
        </Link>
      </div>
    </section>
  );
}
