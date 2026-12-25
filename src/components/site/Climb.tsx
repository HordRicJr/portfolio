"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { PLANE_PATH } from "@/components/cloth/motifs";
import type { Step } from "@/lib/climb";
import { formatPartialDate } from "@/lib/dates";
import type { Dictionary, Locale } from "@/lib/i18n";

const KINDS = ["project", "event", "award"] as const;

type Props = { locale: Locale; copy: Dictionary["journey"]; steps: Step[] };

export function Climb({ locale, copy, steps }: Props) {
  const plot = useRef<HTMLDivElement>(null);
  const last = steps.length - 1;
  const [index, setIndex] = useState(last);
  if (last < 1) return null;

  const from = Math.floor(steps[0].at);
  const to = Math.ceil(steps[last].at);
  const top = Math.ceil(steps.length / 10) * 10;
  const points = steps.map((step, i) => ({
    x: ((step.at - from) / (to - from)) * 100,
    y: 100 - ((i + 1) / top) * 100,
  }));
  const line = points.map(({ x, y }) => `${x} ${y}`).join("L");
  const current = steps[index];
  const at = points[index];
  const place = ({ x, y }: { x: number; y: number }): CSSProperties => ({ left: `${x}%`, top: `${y}%` });

  function pick(event: PointerEvent) {
    const box = plot.current!.getBoundingClientRect();
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    let best = 0;
    let bestDistance = Infinity;
    points.forEach(({ x, y }, i) => {
      const distance = Math.hypot((x / 100) * box.width - px, (y / 100) * box.height - py);
      if (distance < bestDistance) [best, bestDistance] = [i, distance];
    });
    setIndex(best);
  }

  return (
    <div className="climb">
      <div className="climb__top">
        <p className="climb__now">
          <span>
            <i className="mark" data-kind={current.kind} /> {copy[current.kind]},{" "}
            {formatPartialDate(current.date, locale)}
          </span>
          <strong>{current.title[locale]}</strong>
        </p>
        <ul className="climb__legend">
          {KINDS.map((kind) => (
            <li key={kind}>
              <i className="mark" data-kind={kind} /> {copy[kind]}
            </li>
          ))}
        </ul>
      </div>
      <div className="climb__plot" onPointerMove={pick} onPointerDown={pick}>
        <input
          type="range"
          className="climb__range"
          min={0}
          max={last}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-label={copy.chartLabel}
          aria-valuetext={`${index + 1}. ${current.title[locale]}, ${copy[current.kind]}, ${formatPartialDate(current.date, locale)}`}
        />
        <div className="climb__area" ref={plot} aria-hidden>
          {Array.from({ length: top / 10 + 1 }, (_, i) => (
            <span key={i} className="climb__grid" style={{ top: `${100 - (i * 1000) / top}%` }}>
              {i * 10}
            </span>
          ))}
          {Array.from({ length: to - from }, (_, i) => (
            <span
              key={i}
              className="climb__year"
              data-odd={i % 2 === 1}
              style={{ left: `${((i + 0.5) / (to - from)) * 100}%` }}
            >
              {from + i}
            </span>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="climb__fill" d={`M${points[0].x} 100L${line}L${points[last].x} 100Z`} />
            <path className="climb__line" d={`M${line}`} vectorEffect="non-scaling-stroke" />
          </svg>
          {steps.map((step, i) => (
            <i
              key={`${step.kind}-${step.title.en}-${step.date}`}
              className="mark climb__mark"
              data-kind={step.kind}
              style={place(points[i])}
            />
          ))}
          <svg className="climb__plane" viewBox="-50 -50 100 100" style={place(at)}>
            <path d={PLANE_PATH} />
          </svg>
        </div>
      </div>
      <details className="climb__table">
        <summary>{copy.list}</summary>
        <p className="meta">{copy.listNote}</p>
        <ol>
          {steps.map((step) => (
            <li key={`${step.kind}-${step.title.en}-${step.date}`}>
              {step.title[locale]} ({copy[step.kind]}, {formatPartialDate(step.date, locale)})
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
