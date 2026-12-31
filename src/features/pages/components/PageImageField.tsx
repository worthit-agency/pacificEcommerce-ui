import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { showPageError, uploadPageImage } from "../services/page.api";
import { storageUrl } from "../utils/storageUrl";

interface PageImageFieldProps {
  pageId: number;
  label: string;
  value: string | null;
  disabled?: boolean;
  onChange: (path: string) => void;
}

export function PageImageField({ pageId, label, value, disabled = false, onChange }: PageImageFieldProps) {
  const inputId = useId();
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    try {
      onChange(await uploadPageImage(pageId, file));
    } catch (error) {
      showPageError(error);
    }
    setIsUploading(false);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-sm font-medium">{label}</label>
      {value && <img src={storageUrl(value)} alt="" className="max-h-32 rounded border border-gray-200 bg-white p-1" />}
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          disabled={disabled || isUploading}
          onChange={(event) => handleFile(event.target.files?.[0])}
          className="text-sm"
        />
        {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
      </div>
      <p className="text-xs text-gray-500">JPG, PNG, GIF or WEBP, up to 2 MB.</p>
    </div>
  );
}
