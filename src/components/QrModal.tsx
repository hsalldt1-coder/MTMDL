import { Download, ExternalLink, FileImage, Loader2, QrCode, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { GuidanceDocument, UnitProfile, WeeklyDirective } from "../types/directive";
import { formatSlashDate } from "../utils/dateFormula";
import {
  type GeneratedQrCard,
  type QrContentMode,
  generateAllWeeksQrCards,
  generatePrintableA4QrSheet,
} from "../utils/qrHelper";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UnitProfile;
  guidance: GuidanceDocument;
  qrMode: QrContentMode;
  onQrModeChange: (mode: QrContentMode) => void;
  onPreviewQrReader: (week: WeeklyDirective) => void;
}

export function QrModal({
  isOpen,
  onClose,
  profile,
  guidance,
  qrMode,
  onQrModeChange,
  onPreviewQrReader,
}: QrModalProps) {
  const [cards, setCards] = useState<GeneratedQrCard[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingSheet, setIsExportingSheet] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsGenerating(true);

    generateAllWeeksQrCards(profile, guidance, qrMode)
      .then((res) => {
        if (!cancelled) setCards(res);
      })
      .finally(() => {
        if (!cancelled) setIsGenerating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, profile, guidance, qrMode]);

  if (!isOpen) return null;

  const downloadQrPng = (card: GeneratedQrCard) => {
    const link = document.createElement("a");
    link.href = card.dataUrl;
    const monthStr = String(guidance.month).padStart(2, "0");
    const partSuffix = card.totalParts > 1 ? `_Phan${card.partIndex}-${card.totalParts}` : "";
    const modeSuffix = qrMode === "link" ? "Link" : "Offline";
    link.download = `QR_${modeSuffix}_C${profile.company || "X"}_Tuan${card.week.weekNumber}${partSuffix}_T${monthStr}_${guidance.year}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadA4Sheet = async () => {
    if (cards.length === 0) return;
    setIsExportingSheet(true);
    try {
      const sheetDataUrl = await generatePrintableA4QrSheet(profile, guidance, cards, qrMode);
      const link = document.createElement("a");
      link.href = sheetDataUrl;
      const monthStr = String(guidance.month).padStart(2, "0");
      const modeSuffix = qrMode === "link" ? "Link" : "Offline";
      link.download = `BangMaQR_A4_${modeSuffix}_C${profile.company || "X"}_T${monthStr}_${guidance.year}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExportingSheet(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="bg-white border border-[#CFD8D0] rounded-md w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-[#D5DDD6]">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-[#1E4631] shrink-0" />
            <div>
              <h2 id="qr-modal-title" className="text-base font-bold text-[#16201A]">
                Xuất mã QR tách rời cho 4 tuần — Tháng {guidance.month}/{guidance.year}
              </h2>
              <p className="text-xs text-[#55635B]">
                File Word (.docx) giữ nguyên hoàn toàn không nhúng QR · Tải ảnh QR từng tuần hoặc tờ A4 tổng hợp để in bảng tin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isGenerating || isExportingSheet || cards.length === 0}
              onClick={() => void handleDownloadA4Sheet()}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-white bg-[#1E4631] hover:bg-[#173726] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
            >
              {isExportingSheet ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileImage className="w-3.5 h-3.5" />
              )}
              <span>Tải tờ A4 tổng hợp mã QR</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ xuất mã QR"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#55635B] hover:text-[#16201A] hover:bg-[#F3F5F2]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Selector Bar */}
        <div className="px-5 py-3 bg-[#FAFBF9] border-b border-[#E6EBE7] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#2F3D35]">
            <span className="font-semibold">Chế độ mã hóa QR:</span>{" "}
            <span className="text-[#55635B]">
              {qrMode === "link"
                ? "Phương án 1 — Tạo 4 mã QR chứa liên kết đọc di động & tải Word tuần"
                : "Phương án 2 — Mã hóa văn bản thuần quét trực tiếp không cần Internet (tự tách Phần 1/2 nếu dài)"}
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E9ECE7] rounded-md shrink-0">
            <button
              type="button"
              onClick={() => onQrModeChange("link")}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                qrMode === "link"
                  ? "bg-white text-[#1E4631] font-semibold"
                  : "text-[#4D5B53] hover:text-[#16201A]"
              }`}
            >
              Liên kết đọc & tải Word
            </button>
            <button
              type="button"
              onClick={() => onQrModeChange("text")}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                qrMode === "text"
                  ? "bg-white text-[#1E4631] font-semibold"
                  : "text-[#4D5B53] hover:text-[#16201A]"
              }`}
            >
              Văn bản thuần Offline
            </button>
          </div>
        </div>

        {/* QR Cards Grid */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#F6F7F5]">
          {isGenerating ? (
            <div className="py-16 text-center text-sm text-[#55635B]">
              Đang tạo mã QR cho các tuần...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className="border border-[#D5DDD6] rounded-md bg-white p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1E4631] tabular-nums">
                        {card.label}
                      </span>
                      <span className="text-[11px] text-[#55635B] tabular-nums whitespace-nowrap">
                        {formatSlashDate(card.week.startDateISO).slice(0, 5)} –{" "}
                        {formatSlashDate(card.week.endDateISO).slice(0, 5)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#16201A] line-clamp-2 min-h-[32px]">
                      {card.week.articleTitle}
                    </p>
                  </div>

                  <div className="p-2 bg-white border border-[#E6EBE7] rounded flex items-center justify-center">
                    <img
                      src={card.dataUrl}
                      alt={`Mã QR ${card.label}`}
                      className="w-40 h-40 object-contain"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => downloadQrPng(card)}
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-semibold text-white bg-[#1E4631] hover:bg-[#173726] rounded transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải ảnh QR (.png)</span>
                    </button>

                    {qrMode === "link" && (
                      <button
                        type="button"
                        onClick={() => {
                          onPreviewQrReader(card.week);
                          onClose();
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-medium text-[#1E4631] bg-[#FAFBF9] hover:bg-[#EEF2ED] border border-[#CFD8D0] rounded transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Xem giao diện khi quét</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
