import { Link } from "@tanstack/react-router";
import { homelab } from "@/lib/engineering";
import "@/styles/page-figures.css";

type Item = (typeof homelab.units)[number]["items"][number];

function RackItem({ item }: { item: Item }) {
  if (!item.href) return <span>{item.name}</span>;
  const [path, hash] = item.href.split("#");
  return (
    <Link to={path} hash={hash}>
      {item.name}
    </Link>
  );
}

/**
 * 自宅サーバーの構成図。トップの図と同じラックを大きくし、段ごとに動いているものを書く。
 * 左の線は外から入る経路、右の線は GPU マシンへ送る処理。
 */
export function HomelabRack() {
  return (
    <ul className="rack">
      <li className="rack-side rack-side--in">
        <p className="rack-name">{homelab.entry.name}</p>
        <p className="rack-role">{homelab.entry.role}</p>
        <span className="rack-wire" aria-hidden="true" />
      </li>

      {homelab.units.map((unit) => (
        <li key={unit.id} className="rack-unit" data-unit={unit.id}>
          <p className="rack-layer">{unit.layer}</p>
          <p className="rack-items">
            {unit.items.map((item) => (
              <RackItem key={item.name} item={item} />
            ))}
          </p>
          <span className="rack-leds" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </li>
      ))}

      <li className="rack-side rack-side--out">
        <span className="rack-wire" aria-hidden="true" />
        <div className="rack-box">
          <p className="rack-name">{homelab.offload.name}</p>
          <p className="rack-role">{homelab.offload.role}</p>
        </div>
      </li>
    </ul>
  );
}
