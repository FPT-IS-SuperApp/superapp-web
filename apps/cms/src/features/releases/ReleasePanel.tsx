import { Check } from "lucide-react";
import { useState } from "react";
import { Button, Panel } from "../../ui";
import { compare } from "../apps/rules";
import type { MiniApp, Version } from "../apps/types";
import { ReasonField, reasonError } from "../review/ReasonField";
import { isReasonValid } from "../review/rules";
import { publish, revoke } from "./api";
import type { Group } from "./types";

type Props = {
  app: MiniApp;
  version: Version;
  published: Version | undefined;
  groups: Group[];
  onReload: () => void;
  /** `next` là bản cần chọn sau khi xong, bỏ trống thì để trang tự chọn. */
  onDone: (message: string, next?: string) => void;
};

const OFFLINE = "Chưa gửi được. Kiểm tra kết nối rồi thử lại.";

export function ReleasePanel(props: Props) {
  const { version, published } = props;
  const [isRevoking, setIsRevoking] = useState(false);

  if (isRevoking) return <Panel title={`Thu hồi ${version.number}?`}><RevokeForm {...props} onCancel={() => setIsRevoking(false)} /></Panel>;
  if (version.status === "revoked") {
    return <Panel title={`${version.number} đã thu hồi`}><p className="mt-4">Bản này không phát hành lại được. Cần dùng tiếp thì đội {props.app.team} nộp phiên bản mới.</p></Panel>;
  }
  if (version.status === "published") {
    return (
      <Panel title={`${version.number} đang phát hành`}>
        <p className="mt-4">Muốn quay lại bản cũ, chọn một bản "Đã duyệt" trong danh sách rồi phát hành.</p>
        <Button className="mt-4 w-full" onClick={() => setIsRevoking(true)}>Thu hồi</Button>
      </Panel>
    );
  }
  const isOlder = published && compare(version.number, published.number) < 0;
  return (
    <Panel title={isOlder ? `Quay lại ${version.number}` : `Phát hành ${version.number}`}>
      <PublishForm {...props} />
      <Button className="mt-2 w-full" onClick={() => setIsRevoking(true)}>Thu hồi</Button>
    </Panel>
  );
}

function PublishForm({ app, version, published, groups, onReload, onDone }: Props) {
  // Giữ nhóm của bản đang chạy, để thay bản mới không làm ai mất mini-app.
  const [chosen, setChosen] = useState(published?.release?.groups ?? version.release?.groups ?? []);
  const [error, setError] = useState<{ text: string; isStale: boolean } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const isMissing = chosen.length === 0;
  const losing = groups.filter((g) => published?.release?.groups.includes(g.id) && !chosen.includes(g.id)).map((g) => g.name);

  const send = async () => {
    setError(null);
    setIsSending(true);
    try {
      const result = await publish(app.code, version.number, chosen, published?.number ?? null);
      if (result.ok) return onDone(`Đã phát hành ${app.name} ${version.number}.`, version.number);
      setError({ text: result.message, isStale: true });
    } catch {
      setError({ text: OFFLINE, isStale: false });
    }
    setIsSending(false);
  };

  return (
    <form className="mt-4" onSubmit={(event) => { event.preventDefault(); void send(); }}>
      <fieldset>
        <legend className="font-semibold">Nhóm được dùng</legend>
        {groups.length === 0 && <p className="mt-1">Chưa có nhóm người dùng nào.</p>}
        <ul className="mt-1">
          {groups.map(({ id, name, people }) => (
            <li key={id}>
              <label className="flex min-h-10 items-center gap-2.5">
                <span className="relative grid size-5 shrink-0 place-items-center">
                  <input
                    type="checkbox"
                    checked={chosen.includes(id)}
                    onChange={(event) => setChosen((all) => (event.target.checked ? [...all, id] : all.filter((g) => g !== id)))}
                    className="peer absolute inset-0 cursor-pointer appearance-none rounded-md border border-outline bg-white checked:bg-outline"
                  />
                  <Check className="pointer-events-none relative size-4 text-on-ink opacity-0 peer-checked:opacity-100" aria-hidden />
                </span>
                {name}
                <span className="text-xs text-soft tabular-nums">{people} người</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {published && <p className="mt-3">Bản {published.number} đang chạy sẽ về "Đã duyệt".</p>}
      {losing.length > 0 && <p className="mt-1 font-semibold">Nhóm {losing.join(", ")} sẽ không còn thấy mini-app này.</p>}
      <p id="publish-missing" role="status" className="mt-3 empty:hidden">{isMissing && "Còn thiếu: chọn ít nhất một nhóm."}</p>
      {error && <Failure {...error} onReload={onReload} />}
      <Button type="submit" variant="primary" className="mt-3 w-full" disabled={isMissing || isSending} aria-describedby="publish-missing">
        {isSending ? "Đang phát hành" : "Phát hành"}
      </Button>
    </form>
  );
}

function RevokeForm({ app, version, onReload, onDone, onCancel }: Props & { onCancel: () => void }) {
  const [reason, setReason] = useState("");
  const [reasonIssue, setReasonIssue] = useState("");
  const [error, setError] = useState<{ text: string; isStale: boolean } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const send = async () => {
    if (!isReasonValid(reason)) return setReasonIssue(reasonError(reason));
    setError(null);
    setIsSending(true);
    try {
      const result = await revoke(app.code, version.number, reason);
      if (result.ok) return onDone(`Đã thu hồi ${app.name} ${version.number}.`, version.number);
      setError({ text: result.message, isStale: true });
    } catch {
      setError({ text: OFFLINE, isStale: false });
    }
    setIsSending(false);
  };

  return (
    <form className="mt-4" noValidate onSubmit={(event) => { event.preventDefault(); void send(); }}>
      <p>
        {version.status === "published" && "Người dùng không mở được mini-app nữa. Máy có mạng đóng mini-app trong khoảng 1 phút. "}
        Thu hồi rồi thì không phát hành lại bản này được.
      </p>
      <ReasonField label="Lý do" value={reason} onChange={(next) => { setReason(next); setReasonIssue(""); }} error={reasonIssue} autoFocus />
      {error && <Failure {...error} onReload={onReload} />}
      <div className="mt-3 flex gap-2">
        <Button type="submit" variant="primary" className="flex-1" disabled={isSending}>{isSending ? "Đang thu hồi" : "Xác nhận thu hồi"}</Button>
        <Button onClick={onCancel} disabled={isSending}>Huỷ</Button>
      </div>
    </form>
  );
}

const Failure = ({ text, isStale, onReload }: { text: string; isStale: boolean; onReload: () => void }) => (
  <p role="alert" className="mt-3 text-error">
    {text} {isStale && <button type="button" onClick={onReload} className="font-semibold underline underline-offset-2">Tải lại</button>}
  </p>
);
