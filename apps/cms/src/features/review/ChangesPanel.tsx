import type { Change, Review } from "./types";

type Row = { sign: "+" | "-"; name: string; text: string };

/** Đổi lý do xin quyền hiện thành một dòng bỏ và một dòng thêm. */
function rowsOf({ kind, group, name, before, after }: Change): Row[] {
  if (group === "domain") return [{ sign: kind === "remove" ? "-" : "+", name: "domain", text: name }];
  if (kind === "add") return [{ sign: "+", name, text: after ?? "" }];
  if (kind === "remove") return [{ sign: "-", name, text: "Không còn dùng" }];
  return [{ sign: "-", name, text: before ?? "" }, { sign: "+", name, text: after ?? "" }];
}

export function ChangesPanel({ review }: { review: Review }) {
  const rows = review.changes.flatMap(rowsOf);
  return (
    <>
      {rows.length === 0 && <p>Quyền và domain giữ nguyên.</p>}
      <ul>
        {rows.map(({ sign, name, text }) => (
          <li key={sign + name + text} className={`flex gap-3 px-3 py-2 ${sign === "+" ? "bg-diff-add" : "bg-diff-remove"}`}>
            <span aria-hidden className={`font-mono font-bold ${sign === "+" ? "text-on-ok" : "text-error"}`}>{sign}</span>
            <span className="sr-only">{sign === "+" ? "Thêm" : "Bỏ"}</span>
            <span className="w-28 shrink-0 font-mono text-xs leading-5 wrap-anywhere">{name}</span>
            <span className={`min-w-0 wrap-anywhere ${name === "domain" ? "font-mono text-xs leading-5" : ""}`}>{text}</span>
          </li>
        ))}
      </ul>
      {review.unchanged.length > 0 && (
        <p className="mt-2 text-xs leading-5 text-soft">
          Giữ nguyên: <span className="font-mono wrap-anywhere">{review.unchanged.join(", ")}</span>
        </p>
      )}
    </>
  );
}
