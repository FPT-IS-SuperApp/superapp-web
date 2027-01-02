import { useState } from "react";
import { useNavigate } from "react-router";
import { FileField, TextField } from "../../fields";
import { myTeams } from "../../session";
import { registerApp } from "./api";
import { FormPage } from "./FormPage";
import { codeError, iconError } from "./rules";

const noErrors = { name: "", code: "", description: "", icon: "" };

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<File | null>(null);
  const [errors, setErrors] = useState(noErrors);
  const clear = (field: keyof typeof noErrors) => setErrors((all) => ({ ...all, [field]: "" }));

  const submit = async () => {
    const found = {
      name: name.trim() ? "" : "Nhập tên mini-app.",
      code: codeError(code.trim()),
      description: description.trim() ? "" : "Nhập mô tả.",
      icon: iconError(icon),
    };
    setErrors(found);
    if (!icon || Object.values(found).some(Boolean)) return false;
    const result = await registerApp({ name: name.trim(), code: code.trim(), description: description.trim(), icon });
    if (!result.ok) {
      setErrors({ ...noErrors, [result.field]: result.message });
      return false;
    }
    navigate(`/apps/${code.trim()}`, { replace: true, state: `Đã đăng ký ${name.trim()}. Tải gói đầu tiên lên để gửi duyệt.` });
    return true;
  };

  return (
    <FormPage
      back={{ to: "/apps", label: "Danh sách mini-app" }}
      title="Đăng ký mini-app"
      submitLabel="Đăng ký"
      sendingLabel="Đang đăng ký…"
      onSubmit={submit}
      description={`Mini-app sẽ thuộc đội ${myTeams()[0]}.`}
      note="Cả bốn mục không đổi được sau khi đăng ký."
    >
      <TextField label="Tên" hint="Tên người dùng thấy trên app" error={errors.name} value={name} onChange={(next) => { setName(next); clear("name"); }} />
      <TextField
        label="Mã"
        hint="Chữ thường không dấu, số và dấu chấm, ví dụ vn.fpt.demo.leave"
        error={errors.code}
        value={code}
        spellCheck={false}
        autoCapitalize="none"
        className="font-mono"
        onChange={(next) => { setCode(next); clear("code"); }}
        onBlur={() => code && setErrors((all) => ({ ...all, code: codeError(code.trim()) }))}
      />
      <TextField label="Mô tả" hint="Một câu nói mini-app dùng để làm gì" error={errors.description} value={description} onChange={(next) => { setDescription(next); clear("description"); }} />
      <FileField
        isWide
        label="Biểu tượng"
        hint="Ảnh vuông PNG hoặc JPEG, tối đa 1 MB"
        error={errors.icon}
        accept="image/png,image/jpeg"
        isImage
        file={icon}
        onChange={(file) => { setIcon(file); setErrors((all) => ({ ...all, icon: iconError(file) })); }}
      />
    </FormPage>
  );
}
