import { Bars, LiftBars } from "@/components/ResearchFigures";
import { WorkImage } from "@/components/WorkItem";
import { caseFlows, inlineFlows, recallSteps, type FlowFigure } from "@/lib/case-figures";
import { works } from "@/lib/works";
import "@/styles/page-figures.css";

/**
 * 段を太い線でつないだ流れ図。幅が足りれば横に、足りなければ縦に並ぶ。
 * 線は「隣り合う段のうち箱が多い方」の数だけ引き、箱の中央の高さに揃える。
 */
function Flow({ figure }: { figure: FlowFigure }) {
  const stages = figure.stages.map((stage) => (Array.isArray(stage) ? stage : [stage]));

  return (
    <figure className="flow" aria-label={figure.label}>
      <ol className="flow-stages" data-stages={stages.length}>
        {stages.map((boxes, i) => {
          const previous = stages[i - 1];
          const wires = previous && (previous.length > boxes.length ? previous : boxes);
          return (
            <li key={i}>
              {wires && (
                <span className="flow-wires" aria-hidden="true">
                  {wires.map((box, n) => (
                    <i key={n} data-aside={box.aside ? "" : undefined} />
                  ))}
                </span>
              )}
              <div className="flow-boxes">
                {boxes.map((box) => (
                  <div key={box.title} className="flow-box" data-aside={box.aside ? "" : undefined}>
                    <p className="flow-title">{box.title}</p>
                    {box.note && <p className="flow-note">{box.note}</p>}
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {figure.caption && <figcaption>{figure.caption}</figcaption>}
    </figure>
  );
}

/** 記事の途中に置く流れ図（MDX 用） */
export function CaseFlow({ name }: { name: keyof typeof inlineFlows }) {
  return <Flow figure={inlineFlows[name]} />;
}

/** MathKB の Recall@8 の比較（MDX 用） */
export function RecallBars() {
  return <Bars rows={recallSteps} />;
}

/** 記事の題のすぐ下に出す図。作品の事例は作品の画面、それ以外は仕組みの図にする */
export function CaseFigure({ slug }: { slug: string }) {
  const work = works.find((entry) => entry.links.caseSlug === slug && entry.image);
  if (work) {
    return (
      <div className="rdx-work-media">
        <WorkImage work={work} priority />
      </div>
    );
  }
  if (slug === "jr-hokkaido-pbl") return <LiftBars />;
  const figure = caseFlows[slug];
  return figure ? <Flow figure={figure} /> : null;
}
