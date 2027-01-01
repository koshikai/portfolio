import { controlRun, liftComparison } from "@/lib/research";
import "@/styles/page-figures.css";

/**
 * 学習した方策による制御の実行例。列が時刻、行がエッジで、緑のマスがその時刻に遮断したエッジ。
 * 上の帯は目標までの距離で、0 になった時刻から先は緑でつながる。
 */
export function ControlRun() {
  const { distances, removals, deadline } = controlRun;
  const reachedAt = distances.indexOf(0);

  return (
    <figure className="run">
      <table className="run-grid">
        <caption className="sr-only">
          {`時刻ごとの目標までの距離と、遮断したエッジ。時刻 ${reachedAt} に目標へ着き、時刻 ${distances.length - 1} まで維持した。`}
        </caption>
        <thead>
          <tr>
            <th scope="col">時刻</th>
            {distances.map((_, t) => (
              <th key={t} scope="col">
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="run-distance">
            <th scope="row">距離</th>
            {distances.map((distance, t) => (
              <td key={t} data-reached={distance === 0 ? "" : undefined}>
                {distance}
              </td>
            ))}
          </tr>
          {removals.map((times, edge) => (
            <tr key={edge}>
              <th scope="row">e{edge + 1}</th>
              {distances.map((_, t) => (
                <td key={t} data-cut={times.includes(t) ? "" : undefined}>
                  {times.includes(t) && <span className="sr-only">遮断</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        1 つの初期状態から動かした例です。緑のマスが、その時刻に遮断したエッジ（遺伝子どうしのつながり）です。時刻{" "}
        {reachedAt} で目標に着き、期限の時刻 {deadline} を過ぎても離れていません。
      </figcaption>
    </figure>
  );
}

/** 同じ尺度の横棒。一番大きい値を全幅にする */
export function Bars({ rows }: { rows: { label: string; value: number; display: string }[] }) {
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <dl className="lift">
      {rows.map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>
            <span
              className="lift-bar"
              style={{ "--share": row.value / max } as React.CSSProperties}
              aria-hidden="true"
            />
            {row.display}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** 条件を絞ったときに不転換の割合がどれだけ上がるかの比較 */
export function LiftBars() {
  return <Bars rows={liftComparison} />;
}
