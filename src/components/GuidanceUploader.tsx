import { AlertCircle, FileText, Loader2, Sparkles, Trash2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import type { DragEvent } from "react";
import type { PreparedUploadFile } from "../utils/fileReader";
import { prepareUploadedFiles } from "../utils/fileReader";

interface GuidanceUploaderProps {
  files: PreparedUploadFile[];
  onFilesChange: (files: PreparedUploadFile[]) => void;
  onAnalyze: (hint: string) => Promise<void>;
  onLoadSample: () => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
}

export function GuidanceUploader({
  files,
  onFilesChange,
  onAnalyze,
  onLoadSample,
  isAnalyzing,
  errorMessage,
}: GuidanceUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [hint, setHint] = useState("");

  const handleFiles = async (selected: FileList | File[]) => {
    setReadError(null);
    try {
      const prepared = await prepareUploadedFiles(selected);
      onFilesChange([...files, ...prepared]);
    } catch (err) {
      setReadError(err instanceof Error ? err.message : "Không thể đọc tệp đã chọn.");
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  const activeError = readError || errorMessage;

  return (
    <section aria-labelledby="upload-guidance-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 id="upload-guidance-heading" className="text-sm font-semibold text-[#16201A]">
            02. Tài liệu hướng dẫn đầu vào
          </h2>
          <p className="text-xs text-[#55635B]">
            Tải nhiều ảnh chụp trang hướng dẫn hoặc tệp Word (.docx), PDF, TXT
          </p>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`cursor-pointer rounded-md border border-dashed p-5 text-center transition-colors ${
          isDragging
            ? "border-[#153322] bg-[#EAF0EC]"
            : "border-[#B8C4BA] bg-white hover:border-[#153322] hover:bg-[#FAFBF9]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.docx,.pdf,.txt,.md"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void handleFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />
        <Upload className="w-6 h-6 mx-auto text-[#153322] mb-2" />
        <p className="text-sm font-medium text-[#16201A]">
          Kéo thả hoặc bấm để chọn ảnh / tệp hướng dẫn
        </p>
        <p className="text-xs text-[#55635B] mt-1">
          Hỗ trợ chọn nhiều ảnh cùng lúc (JPG, PNG, WEBP) · Word (.docx) · PDF · TXT
        </p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#55635B]">
            <span className="tabular-nums font-medium">
              Đã nạp {files.length} tệp / trang tài liệu
            </span>
            <button
              type="button"
              onClick={() => onFilesChange([])}
              className="inline-flex items-center gap-1 text-[#B91C1C] hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa tất cả</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
            {files.map((file, idx) => (
              <div
                key={file.id}
                className="relative group border border-[#D5DDD6] rounded-md bg-white overflow-hidden"
              >
                {file.previewUrl ? (
                  <img
                    src={file.previewUrl}
                    alt={`Trang tài liệu ${idx + 1}: ${file.name}`}
                    className="w-full h-24 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-24 flex flex-col items-center justify-center px-2 bg-[#F3F5F2] text-[#2F3D35]">
                    <FileText className="w-5 h-5 mb-1 text-[#153322]" />
                    <span className="text-[11px] font-medium truncate w-full text-center">
                      {file.name}
                    </span>
                  </div>
                )}
                <div className="px-2 py-1 border-t border-[#E6EBE7] flex items-center justify-between gap-1 bg-white">
                  <span className="text-[11px] text-[#55635B] truncate tabular-nums">
                    Trang {idx + 1} · {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file.id);
                    }}
                    aria-label={`Xóa ${file.name}`}
                    className="p-0.5 text-[#55635B] hover:text-[#B91C1C] shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="analysis-hint" className="block text-xs font-medium text-[#2F3D35] mb-1">
          Ghi chú hướng dẫn thêm cho AI (tùy chọn)
        </label>
        <input
          id="analysis-hint"
          type="text"
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          placeholder="Ví dụ: Năm thực hiện 2026, ảnh trang 2 bị xoay ngang..."
          className="w-full h-10 px-3 text-sm bg-white border border-[#CFD8D0] rounded-md text-[#16201A] focus:outline-none focus:border-[#153322]"
        />
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 rounded-md border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          disabled={isAnalyzing || files.length === 0}
          onClick={() => void onAnalyze(hint)}
          className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-semibold text-white bg-[#153322] hover:bg-[#173726] disabled:bg-[#95A79C] disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang phân tích & tạo tài liệu...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Phân tích và tạo tài liệu</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isAnalyzing}
          onClick={onLoadSample}
          className="inline-flex items-center justify-center h-11 px-4 text-xs font-semibold text-[#153322] bg-[#FAFBF9] hover:bg-[#EEF2ED] border border-[#CFD8D0] rounded-md transition-colors whitespace-nowrap"
        >
          Nạp mẫu Tháng 12/2026
        </button>
      </div>
    </section>
  );
}
