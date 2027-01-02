import { useEffect, useId, useRef } from "react";
import { MIN_REASON, reasonLength } from "./rules";

export const reasonError = (reason: string) => `Lý do cần ít nhất ${MIN_REASON} ký tự, hiện có ${reasonLength(reason)}.`;

type Props = { label: string; value: string; onChange: (value: string) => void; error: string; autoFocus?: boolean };

export function ReasonField({ label, value, onChange, error, autoFocus = false }: Props) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);
  return (
    <div className="mt-2">
      <label htmlFor={id}>{label} (tối thiểu {MIN_REASON} ký tự)</label>
      <textarea
        ref={input}
        id={id}
        rows={2}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== ""}
        aria-describedby={`${id}-hint`}
        className="mt-1 block w-full resize-y rounded-md border border-outline bg-white px-3 py-2 max-md:text-base aria-invalid:border-error"
      />
      <p id={`${id}-hint`} role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-error" : "text-soft"}`}>
        {error || `Đã nhập: ${reasonLength(value)}/${MIN_REASON} ký tự, không tính khoảng trắng`}
      </p>
    </div>
  );
}
