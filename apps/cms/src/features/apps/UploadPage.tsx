import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AppIcon, statuses } from "../../badges";
import { FileField, TextField } from "../../fields";
import { LoadError, PageHeader, Skeleton, useLoad } from "../../ui";
import { getApp, uploadPackage } from "./api";
import { FormPage } from "./FormPage";
import { highestApproved, packageError, versionError, waitingVersion } from "./rules";
import type { MiniApp } from "./types";

export function UploadPage() {
  const { code = "" } = useParams();
  const [load, reload] = useLoad(useCallback(() => getApp(code), [code]));
  const app = load.kind === "ready" ? load.data : null;
  const blocked = app && blockedReason(app);

  if (app && !blocked) return <UploadForm app={app} />;
  return (
    <div className="px-4 pt-3 pb-6 sm:px-6">
      <PageHeader back={{ to: `/apps/${code}`, label: app?.name ?? "Mini-app" }} title="Tải gói lên">{null}</PageHeader>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={3} />}
        {load.kind === "error" && <LoadError what="mini-app" onRetry={reload} />}
        {load.kind === "ready" && <p className="border-y border-line py-8 text-soft">{blocked || "Không có mini-app này."}</p>}
      </div>
    </div>
  );
}

function blockedReason(app: MiniApp): string {
  if (!app.ownTeam) return `Chỉ đội ${app.team} tải được gói cho ${app.name}.`;
  const waiting = waitingVersion(app.versions);
  return waiting ? `Bản ${waiting.number} ${statuses[waiting.status].label.toLowerCase()}, chưa tải được gói mới.` : "";
}

const noErrors = { number: "", file: "" };

function UploadForm({ app }: { app: MiniApp }) {
  const navigate = useNavigate();
  const [number, setNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState(noErrors);
  const highest = highestApproved(app.versions);
  const published = app.versions.find((v) => v.status === "published");

  const submit = async () => {
    const found = { number: versionError(number.trim(), app.versions), file: packageError(file) };
    setErrors(found);
    if (!file || found.number || found.file) return false;
    const result = await uploadPackage(app.code, number.trim(), file);
    if (!result.ok) {
      setErrors({ ...noErrors, [result.field]: result.message });
      return false;
    }
    navigate(`/apps/${app.code}`, { replace: true, state: `Đã nhận gói ${number.trim()}.` });
    return true;
  };

  return (
    <FormPage
      back={{ to: `/apps/${app.code}`, label: app.name }}
      title={`Tải gói lên cho ${app.name}`}
      submitLabel="Tải gói lên"
      sendingLabel="Đang tải lên…"
      onSubmit={submit}
      icon={<AppIcon name={app.icon} isLarge />}
      description={published ? <>Đang phát hành bản <span className="font-mono text-xs">{published.number}</span>.</> : "Chưa phát hành bản nào."}
      note={<>Mã, tên và số phiên bản trong <code className="font-mono text-xs">manifest.json</code> phải khớp với mini-app này.</>}
    >
      <TextField
        label="Số phiên bản"
        hint={highest ? `Ba số, lớn hơn ${highest}` : "Ba số, ví dụ 1.0.0"}
        error={errors.number}
        value={number}
        className="font-mono"
        onChange={(next) => { setNumber(next); setErrors((all) => ({ ...all, number: "" })); }}
        onBlur={() => number && setErrors((all) => ({ ...all, number: versionError(number.trim(), app.versions) }))}
      />
      <FileField
        label="Gói"
        isWide
        hint="File .zip, tối đa 20 MB"
        error={errors.file}
        accept=".zip"
        file={file}
        onChange={(next) => { setFile(next); setErrors((all) => ({ ...all, file: packageError(next) })); }}
      />
    </FormPage>
  );
}
