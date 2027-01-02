import { CircleCheck } from "lucide-react";
import { useId } from "react";
import { bad, neutral } from "../../badges";
import { Button } from "../../ui";
import { markLabel, severityLabel } from "./parts";
import { ReasonField } from "./ReasonField";
import { isReasonValid, marksFor } from "./rules";
import type { Draft, Finding } from "./types";

type Props = {
  finding: Finding;
  isCurrent: boolean;
  isDone: boolean;
  /** null khi phát hiện chỉ để xem: dưới mức Cao, hoặc gói của đội mình. */
  draft: Draft | null;
  onDraft: (draft: Draft) => void;
  onOpen: () => void;
};

export function FindingItem({ finding, isCurrent, isDone, draft, onDraft, onOpen }: Props) {
  const titleId = useId();
  const isHigh = finding.severity === "high";
  return (
    <li aria-labelledby={titleId} className={`px-4 py-4 sm:px-5 ${isCurrent ? "bg-low" : ""}`}>
      <div className="flex items-start gap-2">
        <span className={`shrink-0 rounded-md px-1.5 text-xs leading-5 font-semibold ${isHigh ? bad : neutral}`}>
          {finding.source === "secret" ? "Bí mật" : severityLabel[finding.severity]}
        </span>
        <h3 id={titleId} className="min-w-0 flex-1 font-semibold">{finding.title}</h3>
        {isDone && !draft?.isLocked && (
          <span className="flex shrink-0 items-center gap-1 text-xs leading-5 font-semibold text-on-ok">
            <CircleCheck className="size-3.5" aria-hidden />Đã xử lý
          </span>
        )}
      </div>
      <button type="button" onClick={onOpen} aria-describedby={titleId} className="mt-1 min-h-6 text-left text-xs text-soft hover:text-ink">
        <span className="font-mono wrap-anywhere">{finding.file}:{finding.line}</span>{" "}
        <span className="whitespace-nowrap underline underline-offset-2">Xem mã</span>
      </button>
      <p className="mt-1">{finding.detail}</p>
      {draft && (draft.isLocked ? (
        <div className="mt-3">
          <p className="font-semibold text-error">{markLabel.real_secret}</p>
          <p className="wrap-anywhere">{draft.reason}</p>
        </div>
      ) : (
        <ResolveForm finding={finding} draft={draft} titleId={titleId} onDraft={onDraft} />
      ))}
    </li>
  );
}

type FormProps = { finding: Finding; draft: Draft; titleId: string; onDraft: (draft: Draft) => void };

function ResolveForm({ finding, draft, titleId, onDraft }: FormProps) {
  const isSecret = finding.source === "secret";
  return (
    <div className="mt-2">
      <div role="radiogroup" aria-labelledby={titleId} className="flex flex-wrap gap-x-6">
        {marksFor(finding).map((mark) => (
          <label key={mark} className="flex min-h-10 items-center gap-2">
            <input
              type="radio"
              name={`mark-${finding.id}`}
              checked={draft.mark === mark}
              onChange={() => onDraft({ ...draft, mark })}
              className="size-5 cursor-pointer appearance-none rounded-full border border-outline bg-white checked:border-[6px]"
            />
            {markLabel[mark]}
          </label>
        ))}
      </div>
      {isSecret && <p className="text-xs text-soft">Chọn "Bí mật thật" sẽ khoá duyệt. Xác nhận rồi thì không đổi lại được.</p>}
      <ReasonField label="Lý do" value={draft.reason} onChange={(reason) => onDraft({ ...draft, reason })} error="" />
      {draft.mark === "real_secret" && (
        <Button className="mt-3" disabled={!isReasonValid(draft.reason)} onClick={() => onDraft({ ...draft, isLocked: true })}>
          Xác nhận bí mật thật
        </Button>
      )}
    </div>
  );
}
