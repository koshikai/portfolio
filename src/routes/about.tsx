import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { AvailabilityNote } from "@/components/AvailabilityNote";
import { SectionHead } from "@/components/rdx";
import { pageHead } from "@/lib/metadata";
import { profile } from "@/lib/profile";
import { courses, publications } from "@/lib/research";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About",
      description: "koshikai の経歴・開発方針・連絡先。",
      path: "/about",
    }),
  component: AboutPage,
});

const principles = [
  {
    title: "日常の課題をツール化する",
    body: "手作業や不便なフローを見つけ、継続して使えるソフトウェアとして設計・実装します。",
  },
  {
    title: "運用・保守まで含めて設計する",
    body: "自動デプロイ・バックアップ・復旧手順まで整備し、長期稼働できる構成にします。",
  },
  {
    title: "移行しやすいデータ構造を保つ",
    body: "長期運用でも参照・移行・拡張しやすいスキーマと保存形式を選びます。",
  },
];

/**
 * 経歴・方針・連絡先。トップと同じ部品（`.rdx`）で組む。
 * 所属・受賞・講座名はトップには出さず、このページの経歴欄に置く。
 * 連絡先は `#contact` で、ほかのページから飛んでくる。
 */
function AboutPage() {
  // 受賞と講座の修了を1本の年表にまとめ、新しい順に並べる（日付は "YYYY.MM"）
  const timeline = [
    ...publications
      .filter((pub) => pub.award)
      .map((pub) => ({ date: pub.date, title: pub.award!, detail: pub.venue })),
    ...courses.map((course) => ({ date: course.completedAt, title: `${course.name} 修了`, detail: course.org })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const rows = [
    ...profile.education.map((item) => ({ date: item.period, title: item.title, detail: item.detail })),
    ...timeline,
  ];
  const { email, links } = profile.contact;

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="プロフィールと経歴" />
        {profile.availability && (
          <div className="rdx-about-note">
            <AvailabilityNote />
          </div>
        )}
        <p className="rdx-about-lead">
          日常の不便や手作業をソフトウェアで解決することから開発を始めました。いまは Web
          アプリの開発、自宅サーバーの構築と運用、大学院での数理モデル研究に取り組んでいます。
        </p>
        <p className="rdx-about-more">
          最近は、LLM
          やエージェント技術を単発の検証にとどめず、実際のサービス運用や研究ワークフローに組み込む設計に関心を持っています。
        </p>
      </div>

      <section className="rdx-wrap rdx-section" aria-labelledby="principles-heading">
        <SectionHead id="principles-heading" title="作るときの方針" />
        <ul className="rdx-rules">
          {principles.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="background-heading">
        <SectionHead id="background-heading" title="経歴" />
        <ul className="rdx-pubs">
          {rows.map((row) => (
            <li key={row.title}>
              <span className="rdx-pub-date">{row.date}</span>
              <div>
                <h3>{row.title}</h3>
                {row.detail && <p>{row.detail}</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="rdx-foot">
          <Link to="/research" hash="publications-heading" className="rdx-more">
            学会での発表を見る
          </Link>
        </div>
      </section>

      <section id="contact" className="rdx-contact" aria-labelledby="contact-heading">
        <div className="rdx-wrap">
          <SectionHead id="contact-heading" title="連絡先" />
          {email && (
            <a href={`mailto:${email}`} className="rdx-mail">
              {email}
            </a>
          )}
          <div className="rdx-contact-links">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rdx-more"
              >
                {link.label} {link.handle}
                <span className="sr-only">（新しいタブで開く）</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
