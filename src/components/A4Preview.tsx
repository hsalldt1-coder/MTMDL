import { Download, Eye, FileText, QrCode } from "lucide-react";
import { useState } from "react";
import type { GuidanceDocument, UnitProfile, WeeklyDirective } from "../types/directive";
import { formatSlashDate, formatVietnameseDateLong } from "../utils/dateFormula";

interface A4PreviewProps {
  profile: UnitProfile;
  guidance: GuidanceDocument;
  activeWeekIndex: number;
  onSelectWeek: (index: number) => void;
  onDownloadSingleWeek: (week: WeeklyDirective) => Promise<void>;
  onDownloadSingleWeekPdf: (week: WeeklyDirective) => Promise<void>;
  onOpenQrPdfTab: () => void;
}

function formatBasis(prefix: string, raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^căn\s*cứ/i.test(trimmed)) return trimmed;
  return `${prefix} ${trimmed}`;
}

export function A4Preview({
  profile,
  guidance,
  activeWeekIndex,
  onSelectWeek,
  onDownloadSingleWeek,
  onDownloadSingleWeekPdf,
  onOpenQrPdfTab,
}: A4PreviewProps) {
  const [highlightDynamic, setHighlightDynamic] = useState(true);
  const [viewMode, setViewMode] = useState<"active" | "all">("active");

  const activeWeek = guidance.weeks[activeWeekIndex] ?? guidance.weeks[0];
  const weeksToRender = viewMode === "all" ? guidance.weeks : activeWeek ? [activeWeek] : [];

  const dynClass = highlightDynamic
    ? "bg-[#FEF2F2] text-[#991B1B] px-0.5 rounded-[2px]"
    : "";

  return (
    <section aria-labelledby="preview-heading" className="flex flex-col h-full">
      <div className="flex flex-col gap-3 pb-3 border-b border-[#CDD7CE]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="preview-heading" className="text-sm font-bold text-[#153322]">
              Bản xem trước A4 (Chuẩn thể thức Word)
            </h2>
            <p className="text-xs text-[#4D5B53] tabular-nums">
              {viewMode === "all"
                ? `Toàn bộ 4 tuần · Tháng ${guidance.month}/${guidance.year} · Times New Roman`
                : `Tuần ${activeWeek?.weekNumber ?? 1} (${formatSlashDate(
                    activeWeek?.startDateISO ?? ""
                  )} – ${formatSlashDate(activeWeek?.endDateISO ?? "")}) · Tháng ${
                    guidance.month
                  }/${guidance.year}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenQrPdfTab}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-semibold text-[#153322] bg-[#FAF1D6] hover:bg-[#F4E6B8] border border-[#D4A72C] rounded transition-colors whitespace-nowrap shrink-0"
            >
              <QrCode className="w-3.5 h-3.5 text-[#9A6A04]" />
              <span>Chuyển PDF &amp; Tạo QR</span>
            </button>

            <button
              type="button"
              onClick={() => setHighlightDynamic((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                highlightDynamic
                  ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                  : "bg-white text-[#2F3D35] border-[#CDD7CE] hover:bg-[#F3F5F2]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Đánh dấu chỗ thay thế</span>
            </button>

            {activeWeek && (
              <>
                <button
                  type="button"
                  onClick={() => void onDownloadSingleWeekPdf(activeWeek)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-[#153322] bg-white hover:bg-[#EEF2EC] border border-[#CDD7CE] rounded transition-colors whitespace-nowrap shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF tuần {activeWeek.weekNumber}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void onDownloadSingleWeek(activeWeek)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-semibold text-white bg-[#153322] hover:bg-[#10271A] rounded transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Word tuần {activeWeek.weekNumber}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Clean 4-week + All-weeks switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#DCE3DC] rounded overflow-x-auto">
          {guidance.weeks.map((w, idx) => {
            const selected = viewMode === "active" && idx === activeWeekIndex;
            return (
              <button
                key={w.weekNumber}
                type="button"
                onClick={() => {
                  setViewMode("active");
                  onSelectWeek(idx);
                }}
                className={`flex-1 min-w-[78px] px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap tabular-nums ${
                  selected
                    ? "bg-white text-[#153322] font-bold shadow-xs"
                    : "text-[#3E4C44] hover:text-[#16201A] hover:bg-white/60"
                }`}
              >
                Tuần {w.weekNumber}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === "all"
                ? "bg-[#153322] text-white font-semibold"
                : "text-[#3E4C44] hover:text-[#16201A] hover:bg-white/60"
            }`}
          >
            Xem cả 4 tuần
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-5 space-y-6">
        {weeksToRender.map((week) => {
          const bodyLines = week.articleBody
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

          return (
            <article
              key={week.weekNumber}
              className="doc-paper mx-auto w-full max-w-[780px] bg-white border border-[#CBD3CD] px-8 sm:px-14 py-10 sm:py-12 text-[15px] leading-[1.55]"
            >
              {/* Top 2-column header */}
              <div className="grid grid-cols-12 gap-2 items-start text-center">
                <div className="col-span-5 space-y-0.5">
                  <p className="text-[13.5px] uppercase tracking-tight">
                    TIỂU ĐOÀN{" "}
                    <span className={dynClass}>{(profile.battalion || "...").toUpperCase()}</span>
                  </p>
                  <p className="text-[13.5px] font-bold uppercase underline underline-offset-4 decoration-1">
                    ĐẠI ĐỘI{" "}
                    <span className={dynClass}>{(profile.company || "...").toUpperCase()}</span>
                  </p>
                </div>
                <div className="col-span-7 space-y-0.5">
                  <p className="text-[13px] font-bold uppercase tracking-tight">
                    CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                  </p>
                  <p className="text-[14px] font-bold underline underline-offset-4 decoration-1">
                    Độc lập – Tự do – Hạnh phúc
                  </p>
                </div>
              </div>

              {/* Date line */}
              <p className="text-right italic mt-4 mb-5">
                <span className={dynClass}>
                  {profile.province || "..."}, {formatVietnameseDateLong(week.headerDateISO)}
                </span>
              </p>

              {/* Document Title */}
              <div className="text-center mb-5 space-y-0.5">
                <p className="text-[16px] font-bold uppercase">NỘI DUNG</p>
                <p className="text-[16px] font-bold">Thực hiện “Mỗi tuần một điều luật”</p>
                <p className="text-[15px] font-bold">
                  (<span className={dynClass}>Tuần {week.weekNumber} tháng {guidance.month}</span>)
                </p>
              </div>

              {/* Legal Bases */}
              <div className="space-y-1.5 italic text-justify">
                {guidance.congVanRef && (
                  <p className="indent-8">{formatBasis("Căn cứ vào", guidance.congVanRef)}</p>
                )}
                {guidance.keHoachSuDoanRef && (
                  <p className="indent-8">
                    <span className={dynClass}>
                      {formatBasis("Căn cứ", guidance.keHoachSuDoanRef)}
                    </span>
                  </p>
                )}
                {guidance.huongDanTrungDoanRef && (
                  <p className="indent-8">
                    <span className={dynClass}>
                      {formatBasis("Căn cứ vào", guidance.huongDanTrungDoanRef)}
                    </span>
                  </p>
                )}
              </div>

              {/* Opening line */}
              <p className="indent-8 text-justify mt-2">
                <span className={dynClass}>Đại đội {profile.company || "..."}</span>, tổ chức thực
                hiện tốt nội dung “Mỗi tuần một điều luật”{" "}
                <span className={dynClass}>
                  tuần {week.weekNumber} tháng {guidance.month} năm {guidance.year}
                </span>
                . Tập trung phổ biến giáo dục:{" "}
                <span className={dynClass}>{week.legalDocumentTitle}</span>
              </p>

              {/* Time range */}
              <p className="indent-8 mt-1.5">
                <strong className="font-bold">* Thời gian: </strong>
                <span className={dynClass}>
                  Từ {formatSlashDate(week.startDateISO)} - {formatSlashDate(week.endDateISO)}.
                </span>
              </p>

              {/* Content */}
              <p className="indent-8 mt-1 font-bold">* Nội dung:</p>
              <p className="indent-8 mt-1 font-bold text-justify">
                <span className={dynClass}>{week.articleTitle}</span>
              </p>

              <div className="mt-1 space-y-1 text-justify">
                {bodyLines.length > 0 ? (
                  bodyLines.map((line, i) => {
                    const isSub = /^[a-zđ]\)/i.test(line);
                    return (
                      <p key={i} className={isSub ? "indent-12" : "indent-8"}>
                        <span className={dynClass}>{line}</span>
                      </p>
                    );
                  })
                ) : (
                  <p className="indent-8 italic text-[#991B1B]">
                    [Chưa có nội dung chi tiết điều luật]
                  </p>
                )}
              </div>

              {/* Method, Execution time, Participants */}
              <div className="mt-2 space-y-1">
                <p className="indent-8">
                  <strong className="font-bold">* Hình thức: </strong>
                  <span>{week.method || profile.defaultMethod}</span>
                </p>
                <p className="indent-8">
                  <strong className="font-bold">* Thời gian: </strong>
                  <span className={dynClass}>
                    {week.executionTime || profile.defaultTime}{" "}
                    {formatVietnameseDateLong(week.executionDateISO)}.
                  </span>
                </p>
                <p className="indent-8">
                  <strong className="font-bold">* Quân số tham gia: </strong>
                  <span>
                    {week.participantCount.trim() ? `${week.participantCount.trim()} đ/c` : "      đ/c"}
                  </span>
                </p>
              </div>

              {/* Signature block (100% pure Word layout, zero QR embedded) */}
              <div className="grid grid-cols-12 mt-8">
                <div className="col-span-5" />
                <div className="col-span-7 text-center">
                  <p className="font-bold uppercase">NGƯỜI TỔNG HỢP</p>
                  <p className="font-bold uppercase">
                    <span className={dynClass}>{profile.compilerRole}</span>
                  </p>
                  <div className="h-20" />
                  <p className="font-bold">
                    <span className={dynClass}>{profile.signerName || "..."}</span>
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
