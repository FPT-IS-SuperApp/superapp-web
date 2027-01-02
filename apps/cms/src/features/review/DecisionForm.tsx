import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../ui";
import { submitDecision } from "./api";
import { ReasonField, reasonError } from "./ReasonField";
import { approvalBlockers, approvalNeedsReason, hasRealSecret, isReasonValid, type Resolutions } from "./rules";
import type { Outcome, Review } from "./types";

const actions = {
  approved: { title: "Duyệt gói này?", confirm: "Xác nhận duyệt", done: "Đã duyệt" },
  rejected: { title: "Từ chối gói này?", confirm: "Xác nhận từ chối", done: "Đã từ chối" },
  recheck: { title: "Yêu cầu kiểm lại?", confirm: "Gửi yêu cầu", done: "Đã yêu cầu kiểm lại" },
} satisfies Record<Outcome, unknown>;

export function DecisionForm({ review, resolutions, readFiles }: { review: Review; resolutions: Resolutions; readFiles: string[] }) {
  const navigate = useNavigate();
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const blockers = approvalBlockers(review, resolutions, readFiles);
  const isSecret = hasRealSecret(resolutions);
  const missing = isSecret ? "Gói có bí mật thật nên không duyệt được." : blockers.length > 0 ? `Còn thiếu: ${blockers.join(", ")}.` : "";

  // Mở ô lý do rồi mà sửa lại phát hiện thì việc duyệt phải dừng.
  if (!outcome || (outcome === "approved" && missing) || (outcome === "recheck" && isSecret)) {
    return (
      <>
        <h2 className="text-base leading-6 font-semibold">Quyết định</h2>
        <p id="approval-missing" role="status" className="mt-1 empty:hidden">{missing}</p>
        <Button variant="primary" className="mt-3 w-full" disabled={missing !== ""} aria-describedby="approval-missing" onClick={() => setOutcome("approved")}>
          Duyệt
        </Button>
        <div className="mt-2 flex gap-2">
          <Button className="flex-1" onClick={() => setOutcome("rejected")}>Từ chối</Button>
          {!isSecret && <Button className="flex-1" onClick={() => setOutcome("recheck")}>Kiểm lại</Button>}
        </div>
      </>
    );
  }

  const { title, confirm, done } = actions[outcome];
  const needsReason = outcome !== "approved" || approvalNeedsReason(review);
  const close = () => {
    setOutcome(null);
    setReason("");
    setError("");
  };
  const send = async () => {
    if (needsReason && !isReasonValid(reason)) return setError(reasonError(reason));
    setError("");
    setIsSending(true);
    try {
      await submitDecision(review, outcome, reason);
      navigate("/review", { state: `${done} ${review.app} ${review.version}.` });
    } catch {
      setIsSending(false);
      setError("Chưa gửi được quyết định. Kiểm tra kết nối rồi thử lại.");
    }
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); void send(); }}>
      <h2 className="text-base leading-6 font-semibold">{title}</h2>
      {needsReason && <ReasonField label="Lý do" value={reason} onChange={(next) => { setReason(next); setError(""); }} error={error} autoFocus />}
      {!needsReason && error && <p role="alert" className="mt-2 text-error">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="submit" variant="primary" className="flex-1" disabled={isSending}>{isSending ? "Đang gửi" : confirm}</Button>
        <Button onClick={close} disabled={isSending}>Huỷ</Button>
      </div>
    </form>
  );
}
