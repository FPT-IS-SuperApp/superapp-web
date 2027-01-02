import { type RefObject, useLayoutEffect, useRef } from "react";
import { selectStyle } from "../../fields";
import type { Review } from "./types";

/** Chỗ trong gói đang xem. `line` null là xem cả file. */
export type Target = { path: string; line: number | null };

type Props = { review: Review; target: Target; lineRef: RefObject<HTMLLIElement | null>; onOpen: (path: string) => void };

/** Mã trong gói luôn hiện dưới dạng chữ, không bao giờ chèn vào trang như HTML. */
export function CodePanel({ review, target, lineRef, onOpen }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const content = review.files.find((f) => f.path === target.path)?.content ?? "";
  const found = new Set(review.findings.filter((f) => f.file === target.path).map((f) => f.line));

  // Chỉ cuộn trong khung mã, trang đứng yên.
  useLayoutEffect(() => {
    if (!box.current) return;
    const line = lineRef.current;
    box.current.scrollTop = line ? line.offsetTop - box.current.clientHeight / 2 : 0;
  }, [target, lineRef]);

  return (
    <>
      <label className="flex items-center gap-2">
        <span className="font-mono text-xs">file:</span>
        <select value={target.path} onChange={(event) => onOpen(event.target.value)} className={`${selectStyle} min-w-0 flex-1 font-mono md:text-xs`}>
          {review.files.map(({ path }) => <option key={path}>{path}</option>)}
        </select>
      </label>
      <div ref={box} tabIndex={0} role="region" aria-label={`Mã nguồn ${target.path}`} className="relative mt-3 max-h-[60vh] overflow-y-auto border border-line bg-white py-2">
        <ol className="font-mono text-xs leading-[18px]">
          {content.split("\n").map((text, index) => {
            const line = index + 1;
            const isCurrent = line === target.line;
            return (
              <li
                key={line}
                ref={isCurrent ? lineRef : undefined}
                data-line={line}
                aria-current={isCurrent || undefined}
                className={`flex ${isCurrent ? "bg-warn" : found.has(line) ? "bg-container" : ""}`}
              >
                <span className="w-12 shrink-0 pr-3 text-right text-soft tabular-nums select-none">{isCurrent && <b className="text-ink">&gt;</b>}{line}</span>
                <code className="min-w-0 flex-1 pr-3 wrap-anywhere whitespace-pre-wrap">{text || " "}</code>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
