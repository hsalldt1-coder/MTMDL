import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FileText,
  FileUp,
  Loader2,
  Printer,
  QrCode,
  WifiOff,
  Link2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import type { GuidanceDocument, UnitProfile, WeeklyDirective } from "../types/directive";
import { formatSlashDate } from "../utils/dateFormula";
import {
  convertUploadedDocxToPdf,
  exportMergedFourWeeksPdf,
  exportSingleWeekPdf,
} from "../utils/pdfExporter";
import {
  type GeneratedQrCard,
  type QrContentMode,
  generateAllWeeksQrCards,
  generatePrintableA4QrSheet,
} from "../utils/qrHelper";

interface QrPdfWorkspaceTabProps {
  profile: UnitProfile;
  guidance: GuidanceDocument;
  qrMode: QrContentMode;
  onQrModeChange: (mode: QrContentMode) => void;
  onPreviewQrReader: (week: WeeklyDirective) => void;
  onNotify: (msg: string) => void;
}

interface ConvertedPdfResult {
  sourceName: string;
  outputFilename: string;
  pageCount: number;
  sizeKb: number;
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function QrPdfWorkspaceTab({
  profile,
  guidance,
  qrMode,
  onQrModeChange,
  onPreviewQrReader,
  onNotify,
}: QrPdfWorkspaceTabProps) {
  const docxInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingDocx, setIsDraggingDocx] = useState(false);
  const [isConvertingDocx, setIsConvertingDocx] = useState(false);
  const [docxConvertError, setDocxConvertError] = useState<string | null>(null);
  const [convertedResult, setConvertedResult] = useState<ConvertedPdfResult | null>(null);

  const [exportingPdfTarget, setExportingPdfTarget] = useState<string | null>(null);

  const [cards, setCards] = useState<GeneratedQrCard[]>([]);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [isGeneratingSheet, setIsGeneratingSheet] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsGeneratingQr(true);

    generateAllWeeksQrCards(profile, guidance, qrMode)
      .then((nextCards) => {
        if (!cancelled) setCards(nextCards);
      })
      .finally(() => {
        if (!cancelled) setIsGeneratingQr(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile, guidance, qrMode]);

  const handleExportMergedPdf = async () => {
    setExportingPdfTarget("merged");
    try {
      const filename = await exportMergedFourWeeksPdf(profile, guidance);
      onNotify(`Đã xuất PDF gộp 4 tuần: ${filename}`);
    } finally {
      setExportingPdfTarget(null);
    }
  };

  const handleExportSinglePdf = async (week: WeeklyDirective) => {
    const key = `week-${week.weekNumber}`;
    setExportingPdfTarget(key);
    try {
      const filename = await exportSingleWeekPdf(profile, guidance, week);
      onNotify(`Đã xuất PDF Tuần ${week.weekNumber}: ${filename}`);
    } finally {
      setExportingPdfTarget(null);
    }
  };

  const handleDocxFile = async (file: File) => {
    if (!/\.docx$/i.test(file.name)) {
      setDocxConvertError("Vui lòng chọn đúng tệp định dạng Word (.docx).");
      return;
    }

    setDocxConvertError(null);
    setIsConvertingDocx(true);
    try {
      const result = await convertUploadedDocxToPdf(file);
      setConvertedResult({
        sourceName: file.name,
        outputFilename: result.filename,
        pageCount: result.pageCount,
        sizeKb: result.sizeKb,
      });
      onNotify(`Đã chuyển đổi xong sang PDF: ${result.filename}`);
    } catch (err) {
      setDocxConvertError(
        err instanceof Error ? err.message : "Không thể chuyển đổi tệp Word sang PDF."
      );
    } finally {
      setIsConvertingDocx(false);
    }
  };

  const handleDropDocx = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingDocx(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleDocxFile(file);
    }
  };

  const handleDownloadCard = (card: GeneratedQrCard) => {
    const partSuffix = card.totalParts > 1 ? `_Phan${card.partIndex}` : "";
    const monthStr = String(guidance.month).padStart(2, "0");
    const filename = `QR_C${profile.company || "Y"}_Tuan${card.week.weekNumber}${partSuffix}_T${monthStr}_${guidance.year}.png`;
    triggerDownload(card.dataUrl, filename);
  };

  const handleDownloadA4Sheet = async () => {
    if (cards.length === 0) return;
    setIsGeneratingSheet(true);
    try {
      const sheetDataUrl = await generatePrintableA4QrSheet(profile, guidance, cards, qrMode);
      const monthStr = String(guidance.month).padStart(2, "0");
      triggerDownload(
        sheetDataUrl,
        `BangQR_A4_C${profile.company || "Y"}_T${monthStr}_${guidance.year}.png`
      );
      onNotify("Đã tải xuống tờ A4 tổng hợp mã QR.");
    } finally {
      setIsGeneratingSheet(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Context Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 pb-5 border-b border-[#CDD7CE]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#16201A] tracking-tight">
            Chuyển đổi Word → PDF &amp; Tạo mã QR (ME-QR.com)
          </h1>
          <p className="text-xs sm:text-sm text-[#4D5B53] mt-1">
            Xuất file PDF biên bản thuần để tải lên ME-QR.com tạo mã QR văn bản, hoặc tải bộ mã QR có sẵn cho 4 tuần. File Word (.docx) giữ nguyên bản chuẩn, không nhúng QR.
          </p>
        </div>
        <div className="text-xs text-[#4D5B53] tabular-nums">
          <span>Tháng {guidance.month}/{guidance.year}</span>
          <span aria-hidden="true"> · </span>
          <strong className="text-[#153322]">
            Tiểu đoàn {profile.battalion || "..."} · Đại đội {profile.company || "..."}
          </strong>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: PDF Exports & Word->PDF Converter */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card 1: Direct PDF export from current 4-week guidance */}
          <section
            aria-labelledby="export-pdf-heading"
            className="p-5 bg-white border border-[#CDD7CE] rounded-md space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="export-pdf-heading" className="text-sm font-bold text-[#153322]">
                  01. Xuất PDF từ biên bản đang soạn
                </h2>
                <p className="text-xs text-[#4D5B53] mt-0.5">
                  Xuất trực tiếp file PDF phông chữ chuẩn tiếng Việt để tải lên ME-QR.com hoặc in ấn
                </p>
              </div>
              <FileText className="w-5 h-5 text-[#B57F0C] shrink-0" />
            </div>

            <button
              type="button"
              disabled={exportingPdfTarget !== null}
              onClick={() => void handleExportMergedPdf()}
              className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-semibold text-white bg-[#153322] hover:bg-[#10271A] disabled:opacity-60 rounded transition-colors"
            >
              {exportingPdfTarget === "merged" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4 text-[#F2C94C]" />
              )}
              <span>Tải PDF gộp cả 4 tuần (.pdf)</span>
            </button>

            <div className="pt-3 border-t border-[#E4EAE4]">
              <p className="text-xs font-semibold text-[#2F3D35] mb-2">
                Hoặc xuất PDF riêng từng tuần (nếu tạo 4 mã QR tách rời trên ME-QR):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {guidance.weeks.map((week) => {
                  const key = `week-${week.weekNumber}`;
                  const busy = exportingPdfTarget === key;
                  return (
                    <button
                      key={week.weekNumber}
                      type="button"
                      disabled={exportingPdfTarget !== null}
                      onClick={() => void handleExportSinglePdf(week)}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 text-left bg-[#FAFBF9] hover:bg-[#EEF2EC] border border-[#CDD7CE] rounded transition-colors disabled:opacity-60"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#153322] tabular-nums">
                          PDF Tuần {week.weekNumber}
                        </p>
                        <p className="text-[11px] text-[#55635B] truncate tabular-nums">
                          {formatSlashDate(week.startDateISO)} – {formatSlashDate(week.endDateISO)}
                        </p>
                      </div>
                      {busy ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#153322] shrink-0" />
                      ) : (
                        <Download className="w-4 h-4 text-[#153322] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Card 2: Arbitrary .docx -> .pdf converter */}
          <section
            aria-labelledby="docx-to-pdf-heading"
            className="p-5 bg-white border border-[#CDD7CE] rounded-md space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="docx-to-pdf-heading" className="text-sm font-bold text-[#153322]">
                  02. Chuyển đổi file Word (.docx) sang PDF
                </h2>
                <p className="text-xs text-[#4D5B53] mt-0.5">
                  Chọn file Word đã chỉnh sửa từ máy tính để đổi nhanh sang PDF trước khi đưa lên ME-QR.com
                </p>
              </div>
              <FileUp className="w-5 h-5 text-[#153322] shrink-0" />
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingDocx(true);
              }}
              onDragLeave={() => setIsDraggingDocx(false)}
              onDrop={handleDropDocx}
              onClick={() => docxInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  docxInputRef.current?.click();
                }
              }}
              className={`cursor-pointer rounded border border-dashed p-5 text-center transition-colors ${
                isDraggingDocx
                  ? "border-[#153322] bg-[#EAF0EC]"
                  : "border-[#B8C4BA] bg-[#FAFBF9] hover:border-[#153322] hover:bg-white"
              }`}
            >
              <input
                ref={docxInputRef}
                type="file"
                accept=".docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void handleDocxFile(file);
                    e.target.value = "";
                  }
                }}
              />
              {isConvertingDocx ? (
                <div className="py-2 space-y-2">
                  <Loader2 className="w-6 h-6 mx-auto animate-spin text-[#153322]" />
                  <p className="text-xs font-semibold text-[#153322]">
                    Đang chuyển đổi tệp Word sang PDF...
                  </p>
                </div>
              ) : (
                <>
                  <FileUp className="w-6 h-6 mx-auto text-[#153322] mb-2" />
                  <p className="text-sm font-semibold text-[#16201A]">
                    Bấm để chọn hoặc kéo thả file Word (.docx)
                  </p>
                  <p className="text-xs text-[#55635B] mt-1">
                    Xử lý trực tiếp trên trình duyệt · Tự động tải file PDF về máy
                  </p>
                </>
              )}
            </div>

            {docxConvertError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{docxConvertError}</span>
              </div>
            )}

            {convertedResult && (
              <div className="p-3 rounded border border-[#BBF7D0] bg-[#F0FDF4] flex items-start gap-2.5 text-xs text-[#14532D]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D]" />
                <div className="min-w-0">
                  <p className="font-semibold truncate">
                    Đã tải xong: {convertedResult.outputFilename}
                  </p>
                  <p className="text-[11px] text-[#166534] mt-0.5 tabular-nums">
                    Nguồn: {convertedResult.sourceName} · {convertedResult.pageCount} trang A4 ·{" "}
                    {convertedResult.sizeKb} KB
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: ME-QR Portal & Instant Built-in QR Generator */}
        <div className="lg:col-span-7 space-y-5">
          {/* ME-QR.com Launch Card */}
          <section
            aria-labelledby="meqr-portal-heading"
            className="p-5 bg-white border border-[#CDD7CE] rounded-md space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B57F0C]">
                  Cổng tạo mã QR trực tuyến
                </p>
                <h2 id="meqr-portal-heading" className="text-base font-bold text-[#153322]">
                  Tạo và tải ảnh mã QR từ file PDF trên ME-QR.com
                </h2>
                <p className="text-xs text-[#4D5B53]">
                  Trang me-qr.com áp dụng chính sách bảo mật chặn nhúng khung (iframe), vì vậy hệ thống mở trang chính thức của ME-QR trong tab trình duyệt mới để thao tác tải PDF và nhận ảnh QR đầy đủ tính năng.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-[#FAFBF9] border border-[#DCE4DC] rounded">
                <p className="font-bold text-[#153322] tabular-nums">Bước 1 · Chuẩn bị PDF</p>
                <p className="text-[#4D5B53] mt-1">
                  Xuất PDF biên bản hoặc chuyển file Word sang PDF ở cột bên trái.
                </p>
              </div>
              <div className="p-3 bg-[#FAFBF9] border border-[#DCE4DC] rounded">
                <p className="font-bold text-[#153322] tabular-nums">Bước 2 · Tải lên ME-QR</p>
                <p className="text-[#4D5B53] mt-1">
                  Bấm nút bên dưới để mở trang tạo QR cho file PDF trên ME-QR.com.
                </p>
              </div>
              <div className="p-3 bg-[#FAFBF9] border border-[#DCE4DC] rounded">
                <p className="font-bold text-[#153322] tabular-nums">Bước 3 · Tải ảnh QR</p>
                <p className="text-[#4D5B53] mt-1">
                  Đặt tên tuần, tạo mã và tải ảnh PNG/SVG về in bảng tin đơn vị.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://me-qr.com/qr-code-generator/pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-[#153322] bg-[#E5B842] hover:bg-[#D7AA33] border border-[#B57F0C] rounded transition-colors whitespace-nowrap"
              >
                <QrCode className="w-4 h-4" />
                <span>Mở ME-QR.com (Tạo QR từ PDF)</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <a
                href="https://me-qr.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 text-xs font-semibold text-[#153322] bg-[#FAFBF9] hover:bg-[#EEF2EC] border border-[#CDD7CE] rounded transition-colors whitespace-nowrap"
              >
                <span>Mở trang chủ me-qr.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>

          {/* Instant Built-in QR Generator (4 Weeks Ready) */}
          <section
            aria-labelledby="instant-qr-heading"
            className="p-5 bg-white border border-[#CDD7CE] rounded-md space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E4EAE4]">
              <div>
                <h2 id="instant-qr-heading" className="text-sm font-bold text-[#153322]">
                  03. Bộ mã QR tạo sẵn tức thì cho 4 tuần
                </h2>
                <p className="text-xs text-[#4D5B53] mt-0.5">
                  Tạo ngay mã QR tách rời không cần upload, tải từng ảnh PNG hoặc tờ A4 tổng hợp để in
                </p>
              </div>

              <button
                type="button"
                disabled={isGeneratingSheet || cards.length === 0}
                onClick={() => void handleDownloadA4Sheet()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-white bg-[#153322] hover:bg-[#10271A] disabled:opacity-60 rounded transition-colors whitespace-nowrap"
              >
                {isGeneratingSheet ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Printer className="w-3.5 h-3.5 text-[#F2C94C]" />
                )}
                <span>Tải tờ A4 tổng hợp mã QR</span>
              </button>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onQrModeChange("link")}
                className={`p-3 rounded border text-left transition-colors ${
                  qrMode === "link"
                    ? "bg-[#EAF0EC] border-[#153322] text-[#153322]"
                    : "bg-[#FAFBF9] border-[#CDD7CE] text-[#4D5B53] hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Link2 className="w-4 h-4 shrink-0" />
                  <span>Liên kết mở đọc &amp; tải Word (4 mã QR)</span>
                </div>
                <p className="text-[11px] mt-1 opacity-85">
                  Quét để mở trang đọc đầy đủ trên điện thoại và tải file Word / PDF của tuần đó.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onQrModeChange("text")}
                className={`p-3 rounded border text-left transition-colors ${
                  qrMode === "text"
                    ? "bg-[#EAF0EC] border-[#153322] text-[#153322]"
                    : "bg-[#FAFBF9] border-[#CDD7CE] text-[#4D5B53] hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>Văn bản thuần Offline (tự tách phần)</span>
                </div>
                <p className="text-[11px] mt-1 opacity-85">
                  Đọc trực tiếp nội dung điều luật không cần Internet; bài dài tự tách Phần 1/2, 2/2.
                </p>
              </button>
            </div>

            {isGeneratingQr ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#4D5B53]">
                <Loader2 className="w-4 h-4 animate-spin text-[#153322]" />
                <span>Đang dựng mã QR cho 4 tuần...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    className="p-3.5 bg-[#FAFBF9] border border-[#CDD7CE] rounded flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#153322] uppercase">
                          {card.label}
                        </p>
                        <p className="text-[11px] text-[#55635B] tabular-nums">
                          {formatSlashDate(card.week.startDateISO)} –{" "}
                          {formatSlashDate(card.week.endDateISO)}
                        </p>
                      </div>
                      {qrMode === "link" && (
                        <button
                          type="button"
                          onClick={() => onPreviewQrReader(card.week)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#153322] bg-white hover:bg-[#EAF0EC] border border-[#CDD7CE] rounded whitespace-nowrap"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Xem trang đọc</span>
                        </button>
                      )}
                    </div>

                    <p className="text-xs font-medium text-[#16201A] line-clamp-2">
                      {card.week.articleTitle}
                    </p>

                    <div className="flex justify-center p-2.5 bg-white border border-[#DCE4DC] rounded">
                      <img
                        src={card.dataUrl}
                        alt={`Mã QR ${card.label}`}
                        className="w-40 h-40 object-contain"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownloadCard(card)}
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-semibold text-[#153322] bg-white hover:bg-[#EAF0EC] border border-[#B8C4BA] rounded transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải ảnh QR (.png)</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
