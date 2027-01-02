import { FileArchive, ImageUp, Search } from "lucide-react";
import { type ComponentProps, useEffect, useId, useState } from "react";

const control = "mt-1 block w-full rounded-md border border-outline bg-white px-3 py-2 max-md:text-base aria-invalid:border-error";

function Hint({ id, hint, error }: { id: string; hint: string; error: string }) {
  return <p id={id} role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-error" : "text-soft"}`}>{error || hint}</p>;
}

type TextFieldProps = Omit<ComponentProps<"input">, "value" | "onChange"> & {
  label: string;
  hint: string;
  error: string;
  value: string;
  onChange: (value: string) => void;
};

export function TextField({ label, hint, error, onChange, className = "", ...props }: TextFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      <input
        id={id}
        autoComplete="off"
        aria-invalid={error !== ""}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
        className={`${control} min-h-10 ${className}`}
        {...props}
      />
      <Hint id={`${id}-hint`} hint={hint} error={error} />
    </div>
  );
}

const bytes = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
export const formatSize = (size: number) => (size < 1024 * 1024 ? `${bytes.format(Math.ceil(size / 1024))} KB` : `${bytes.format(size / 1024 / 1024)} MB`);

type FileFieldProps = {
  label: string;
  hint: string;
  error: string;
  accept: string;
  isImage?: boolean;
  /** Chiếm cả hai cột của form. */
  isWide?: boolean;
  file: File | null;
  onChange: (file: File) => void;
};

/** Kéo thả hoặc bấm để chọn. Ô file gốc vẫn còn, nên bàn phím và trình đọc màn hình dùng như thường. */
export function FileField({ label, hint, error, accept, isImage = false, isWide = false, file, onChange }: FileFieldProps) {
  const id = useId();
  const [isOver, setIsOver] = useState(false);
  const Icon = isImage ? ImageUp : FileArchive;
  return (
    <div className={isWide ? "md:col-span-2" : ""}>
      <span id={`${id}-label`} className="font-semibold">{label}</span>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          const dropped = event.dataTransfer.files[0];
          if (dropped) onChange(dropped);
        }}
        className={`mt-1 flex items-center gap-4 rounded-lg border border-dashed px-4 transition-colors duration-100 hover:bg-low has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${isImage ? "min-h-22" : "min-h-32"} ${isOver ? "border-ink bg-container" : "bg-surface"} ${error ? "border-error" : "border-outline"}`}
      >
        {isImage && file && !error ? <Preview file={file} /> : <Icon className="size-6 shrink-0 text-soft" aria-hidden />}
        <span className="min-w-0">
          <span className="block font-semibold wrap-anywhere">{file ? file.name : "Kéo file vào đây"}</span>
          <span className="block text-soft">
            {file ? `${formatSize(file.size)}, ` : "hoặc "}
            <span className="text-ink underline underline-offset-2">{file ? "chọn file khác" : "chọn từ máy"}</span>
          </span>
        </span>
        <input
          type="file"
          accept={accept}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-hint`}
          aria-invalid={error !== ""}
          onChange={(event) => {
            const picked = event.target.files?.[0];
            if (picked) onChange(picked);
            // Xoá giá trị để chọn lại đúng file vừa sửa vẫn nhận.
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>
      <Hint id={`${id}-hint`} hint={hint} error={error} />
    </div>
  );
}

function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url && <img src={url} alt="" className="size-14 shrink-0 rounded-lg object-cover" />;
}

export const selectStyle = "h-10 rounded-md border border-outline bg-white px-3 max-md:text-base";

type SearchFieldProps = { label: string; placeholder: string; value: string; onChange: (value: string) => void };

export const SearchField = ({ label, placeholder, value, onChange }: SearchFieldProps) => (
  <label className="relative w-full sm:w-72">
    <span className="sr-only">{label}</span>
    <Search className="pointer-events-none absolute top-3 left-3 size-4 text-soft" aria-hidden />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-10 w-full rounded-md border border-outline bg-white pr-3 pl-9 placeholder:text-outline max-md:text-base"
    />
  </label>
);
