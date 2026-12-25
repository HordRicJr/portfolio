import { firstDye, NamePrint, printSize } from "@/components/cloth/NamePrint";
import { useEffect, useState } from "react";
import { newCanvas, pngFile, saveFile, svgImage } from "@/lib/browserImage";
import { pdf417, type Barcode } from "@/lib/boardingPass";
import type { NameLetter } from "@/lib/nameLetters";
import { PASS_COLORS, tallPass, widePass, type Face, type Item, type Layout, type Pass } from "@/lib/passLayout";

const { ink, band } = PASS_COLORS;
const CLOTH_SCALE = 0.62;

const FONTS: Record<Face, string> = {
  print: "var(--font-print), monospace",
  label: "var(--font-sans), sans-serif",
  display: "var(--display)",
};

/** Room around the words of the stamp, and its slant. */
const stampSize = (text: string, size: number) => ({ width: text.length * size * 0.56 + size * 1.3, height: size * 2 });
const STAMP_TURN = -7;

type CardProps = { layout: Layout; words: NameLetter[][]; dye: number; id: string; className: string };

/** The pass on the page. Its content is also given as text next to it. */
function PassCard({ layout, words, dye, id, className }: CardProps) {
  const { width, height, outline, items } = layout;
  const draw = (item: Item, key: number) => {
    switch (item.kind) {
      case "text":
        return (
          <text
            key={key}
            x={item.x}
            y={item.y}
            fontSize={item.size}
            fontWeight={item.bold ? 700 : 500}
            fill={item.color}
            textAnchor={item.end ? "end" : undefined}
            style={{ fontFamily: FONTS[item.face] }}
            xmlSpace="preserve"
          >
            {item.text}
          </text>
        );
      case "box": {
        const { x, y, width: w, height: h, fill = "none", stroke, line } = item;
        return <rect key={key} x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={line} />;
      }
      case "path":
        return (
          <path
            key={key}
            d={item.d}
            fill={item.fill}
            transform={`translate(${item.x} ${item.y}) scale(${item.scale}) rotate(${item.turn})`}
          />
        );
      case "cloth":
        return (
          <svg key={key} x={item.x} y={item.y} width={item.width} height={item.height}>
            <NamePrint
              words={words}
              dye={dye}
              id={id}
              {...printSize(item.width, item.height, CLOTH_SCALE)}
              scale={CLOTH_SCALE}
              className="pass__cloth"
            />
          </svg>
        );
      case "stamp": {
        const size = stampSize(item.text, item.size);
        return (
          <g key={key} transform={`translate(${item.x} ${item.y}) rotate(${STAMP_TURN})`}>
            <g className="pass__stamp" fill={band}>
              <rect
                x={-size.width / 2}
                y={-size.height / 2}
                {...size}
                rx={4}
                fill="none"
                stroke={band}
                strokeWidth={item.size / 7}
              />
              <text
                y={item.size * 0.35}
                fontSize={item.size}
                fontWeight={700}
                textAnchor="middle"
                style={{ fontFamily: FONTS.label }}
              >
                {item.text}
              </text>
            </g>
          </g>
        );
      }
      case "tear":
        return (
          <path
            key={key}
            d={`M${item.from}L${item.to}`}
            stroke={ink}
            strokeWidth={2}
            strokeDasharray="0 7"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <svg className={`pass ${className}`} viewBox={`-1 -1 ${width + 2} ${height + 2}`} aria-hidden focusable="false">
      <clipPath id={`${id}-card`}>
        <path d={outline} />
      </clipPath>
      <g clipPath={`url(#${id}-card)`}>{items.map(draw)}</g>
      <path d={outline} fill="none" stroke={ink} strokeWidth={1.5} />
    </svg>
  );
}

/** The same pass as an image. The cloth is copied from the one on the page. */
async function paintPass(layout: Layout, cloth: SVGSVGElement, zoom: number) {
  const { width, height, outline, items } = layout;
  const margin = 20;
  const { canvas, context } = newCanvas((width + margin * 2) * zoom, (height + margin * 2) * zoom);
  const body = getComputedStyle(document.body);
  const fonts: Record<Face, string> = {
    print: `${body.getPropertyValue("--font-print")}, monospace`,
    label: body.fontFamily,
    display: body.getPropertyValue("--font-display"),
  };
  const place = items.find((item) => item.kind === "cloth");
  const print = place ? await svgImage(cloth, place.width * zoom, place.height * zoom, zoom) : null;

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(zoom, zoom);
  context.translate(margin, margin);
  const card = new Path2D(outline);
  context.save();
  context.clip(card);
  for (const item of items) {
    context.save();
    switch (item.kind) {
      case "text":
        context.font = `${item.bold ? 700 : 500} ${item.size}px ${fonts[item.face]}`;
        context.textAlign = item.end ? "right" : "left";
        context.fillStyle = item.color;
        context.fillText(item.text, item.x, item.y);
        break;
      case "box":
        if (item.fill) {
          context.fillStyle = item.fill;
          context.fillRect(item.x, item.y, item.width, item.height);
        }
        if (item.stroke) {
          context.strokeStyle = item.stroke;
          context.lineWidth = item.line ?? 1;
          context.strokeRect(item.x, item.y, item.width, item.height);
        }
        break;
      case "path":
        context.translate(item.x, item.y);
        context.scale(item.scale, item.scale);
        context.rotate((item.turn * Math.PI) / 180);
        context.fillStyle = item.fill;
        context.fill(new Path2D(item.d));
        break;
      case "cloth":
        if (print) context.drawImage(print, item.x, item.y, item.width, item.height);
        break;
      case "stamp": {
        const size = stampSize(item.text, item.size);
        context.translate(item.x, item.y);
        context.rotate((STAMP_TURN * Math.PI) / 180);
        context.strokeStyle = context.fillStyle = band;
        context.lineWidth = item.size / 7;
        context.beginPath();
        context.roundRect(-size.width / 2, -size.height / 2, size.width, size.height, 4);
        context.stroke();
        context.font = `700 ${item.size}px ${fonts.label}`;
        context.textAlign = "center";
        context.fillText(item.text, 0, item.size * 0.35);
        break;
      }
      case "tear":
        context.strokeStyle = ink;
        context.lineWidth = 2;
        context.lineCap = "round";
        context.setLineDash([0, 7]);
        context.beginPath();
        context.moveTo(...item.from);
        context.lineTo(...item.to);
        context.stroke();
        break;
    }
    context.restore();
  }
  context.restore();
  context.strokeStyle = ink;
  context.lineWidth = 1.5;
  context.stroke(card);
  return canvas;
}

const NO_BARCODE: Barcode = { path: "", width: 158, height: 48 };

/** The bar code once it is drawn. The pass stays useful without it. */
export function useBarcode(coded: string): Barcode {
  const [barcode, setBarcode] = useState(NO_BARCODE);
  useEffect(() => {
    let isCurrent = true;
    pdf417(coded).then(
      (drawn) => isCurrent && setBarcode(drawn),
      () => isCurrent && setBarcode(NO_BARCODE),
    );
    return () => {
      isCurrent = false;
    };
  }, [coded]);
  return barcode;
}

/** Both shapes of a pass; the style sheet shows the one that fits. */
export function PassCards({ pass, words, id }: { pass: Pass; words: NameLetter[][]; id: string }) {
  const card = { words, dye: firstDye(words) };
  return (
    <>
      <PassCard layout={widePass(pass)} {...card} id={`${id}-wide`} className="pass--wide" />
      <PassCard layout={tallPass(pass)} {...card} id={`${id}-tall`} className="pass--tall" />
    </>
  );
}

/** Saves the pass as an image, in the shape it has on the screen: a card, or a phone. */
export async function savePass(container: HTMLElement, pass: Pass, fileName: string) {
  const shown = [...container.querySelectorAll<SVGSVGElement>("svg.pass")].find(
    (svg) => svg.getBoundingClientRect().width > 0,
  );
  const cloth = shown?.querySelector<SVGSVGElement>("svg.pass__cloth");
  if (!shown || !cloth) return;
  const isWide = shown.classList.contains("pass--wide");
  const image = await paintPass(isWide ? widePass(pass) : tallPass(pass), cloth, isWide ? 2 : 4);
  saveFile(await pngFile(image, fileName));
}
