import { type ReactNode, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Button, PageHeader } from "../../ui";

type Props = {
  back: { to: string; label: string };
  title: string;
  icon?: ReactNode;
  description: ReactNode;
  /** Điều phải biết trước khi gửi, nằm ngay trên nút. */
  note: ReactNode;
  submitLabel: string;
  sendingLabel: string;
  /** Trả về false khi còn trường sai. Ném lỗi khi mất kết nối. */
  onSubmit: () => Promise<boolean>;
  children: ReactNode;
};

export function FormPage({ back, title, icon, description, note, submitLabel, sendingLabel, onSubmit, children }: Props) {
  const navigate = useNavigate();
  const form = useRef<HTMLFormElement>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    setError("");
    setIsSending(true);
    try {
      if (await onSubmit()) return;
      // Chờ câu lỗi hiện ra rồi mới đưa con trỏ tới trường sai đầu tiên.
      setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    } catch {
      setError("Chưa gửi được. Kiểm tra kết nối rồi thử lại, nội dung đã nhập vẫn còn.");
    }
    setIsSending(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pt-3 pb-8 sm:px-6">
      <PageHeader back={back} icon={icon} title={title}>{description}</PageHeader>
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!isSending) void send();
        }}
        className="mt-8"
      >
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">{children}</div>
        <p className="mt-8">{note}</p>
        {error && <p role="alert" className="mt-3 text-error">{error}</p>}
        <div className="mt-4 flex gap-2">
          <Button type="submit" variant="primary" disabled={isSending}>{isSending ? sendingLabel : submitLabel}</Button>
          <Button onClick={() => navigate(back.to)} disabled={isSending}>Huỷ</Button>
        </div>
      </form>
    </div>
  );
}
