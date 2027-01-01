import { Link, useLocation } from "@tanstack/react-router";
import { AvailabilityNote } from "@/components/AvailabilityNote";
import { primaryNav } from "@/lib/navigation";
import { profile } from "@/lib/profile";

/**
 * 全ページ共通のフッター。冒頭と同じ緑の面でページを閉じる。
 * 末尾に Contact セクションがあるページ（/ と /about）では、連絡先の重複と上の余白を省く。
 */
export function Footer() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const hasContactSection = pathname === "/" || pathname === "/about";
  const { email, links } = profile.contact;

  return (
    <footer className={hasContactSection ? "site-footer" : "site-footer site-footer--spaced"}>
      <div className="site-footer-inner">
        {profile.availability && (
          <div className="site-footer-availability">
            <AvailabilityNote />
          </div>
        )}
        <div className="site-footer-bar">
          <p>
            © {new Date().getFullYear()} koshikai ·{" "}
            <Link to="/engineering" hash="pipeline" className="site-footer-inline focus-ring">
              自宅の Proxmox から配信
            </Link>
          </p>
          <div className="site-footer-groups">
            <nav aria-label="フッターナビゲーション" className="site-footer-nav">
              {primaryNav.map((item) => (
                <Link key={item.href} to={item.href} className="site-footer-link focus-ring">
                  {item.label}
                </Link>
              ))}
              <Link to="/cases" className="site-footer-link focus-ring">
                Cases
              </Link>
            </nav>
            {!hasContactSection && (
              <ul role="list" aria-label="連絡先" className="site-footer-links">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="site-footer-link focus-ring">
                      Email
                    </a>
                  </li>
                )}
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="site-footer-link focus-ring"
                    >
                      {link.label}
                      <span className="sr-only">（{link.handle}、新しいタブで開く）</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
