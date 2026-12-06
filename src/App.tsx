import { CheckCircle2, FileDown, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { A4Preview } from "./components/A4Preview";
import { GuidanceUploader } from "./components/GuidanceUploader";
import { HistoryView } from "./components/HistoryView";
import { QrPdfWorkspaceTab } from "./components/QrPdfWorkspaceTab";
import { QrReaderView } from "./components/QrReaderView";
import { UnitConfigPanel } from "./components/UnitConfigPanel";
import { UnitEmblem } from "./components/UnitEmblem";
import {
  DEFAULT_UNIT_PROFILE,
  createSampleDecember2026Guidance,
} from "./data/sampleGuidance";
import type {
  GuidanceDocument,
  SavedHistoryEntry,
  UnitProfile,
  WeeklyDirective,
} from "./types/directive";
import {
  computeExecutionTuesdayISO,
  computeHeaderSundayISO,
} from "./utils/dateFormula";
import { exportMergedFourWeeksDocx, exportSingleWeekDocx } from "./utils/docxExporter";
import type { PreparedUploadFile } from "./utils/fileReader";
import {
  clearAllLocalStorageData,
  deleteHistoryEntry,
  loadSavedHistory,
  loadSavedUnitProfile,
  saveHistoryEntry,
  saveUnitProfile,
} from "./utils/localStorage";
import { exportSingleWeekPdf } from "./utils/pdfExporter";
import { type QrContentMode, decodeQrHashPayload } from "./utils/qrHelper";

type ActiveTab = "workspace" | "qr_pdf" | "history";

interface AnalyzeApiWeek {
  weekNumber: number;
  startDateISO: string;
  endDateISO: string;
  legalDocumentTitle: string;
  articleTitle: string;
  articleBody: string;
  isArticleComplete: boolean;
}

interface AnalyzeApiResponse {
  provinceFromDoc?: string;
  month: number;
  year: number;
  congVanRef: string;
  keHoachSuDoanRef: string;
  huongDanTrungDoanRef: string;
  weeks: AnalyzeApiWeek[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("workspace");
  const [profile, setProfile] = useState<UnitProfile>(() => loadSavedUnitProfile());
  const [guidance, setGuidance] = useState<GuidanceDocument>(() =>
    createSampleDecember2026Guidance(loadSavedUnitProfile())
  );
  const [activeWeekIndex, setActiveWeekIndex] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<PreparedUploadFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [history, setHistory] = useState<SavedHistoryEntry[]>(() => loadSavedHistory());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [qrMode, setQrMode] = useState<QrContentMode>("link");
  const [qrReaderState, setQrReaderState] = useState<{
    profile: UnitProfile;
    guidance: GuidanceDocument;
    week: WeeklyDirective;
  } | null>(null);

  useEffect(() => {
    const checkHash = async () => {
      if (window.location.hash.startsWith("#qr=")) {
        try {
          const decoded = await decodeQrHashPayload(window.location.hash);
          if (decoded) {
            setQrReaderState(decoded);
          }
        } catch {
          // Ignore malformed hash gracefully
        }
      }
    };
    void checkHash();
    const onHashChange = () => {
      void checkHash();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleProfileChange = (nextProfile: UnitProfile) => {
    setProfile(nextProfile);
    setGuidance((prev) => ({
      ...prev,
      weeks: prev.weeks.map((w) => ({
        ...w,
        executionTime: nextProfile.defaultTime,
        method: nextProfile.defaultMethod,
        participantCount: nextProfile.defaultParticipants,
      })),
    }));
  };

  const handleSaveProfile = (nextProfile: UnitProfile) => {
    saveUnitProfile(nextProfile);
    showToast("Đã lưu thông tin đơn vị vào bộ nhớ trình duyệt.");
  };

  const handleAnalyzeGuidance = async (supplementaryHint: string) => {
    if (uploadedFiles.length === 0) return;
    setAnalyzeError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/analyze-guidance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: uploadedFiles.map((f) => ({
            name: f.name,
            mimeType: f.mimeType,
            dataBase64: f.dataBase64,
            textContent: f.textContent,
          })),
          supplementaryHint,
        }),
      });

      const data = (await response.json()) as AnalyzeApiResponse & { error?: string };
      if (!response.ok) {
        throw new Error(data?.error || "Không thể phân tích tài liệu hướng dẫn.");
      }

      const rawWeeks = Array.isArray(data.weeks) ? data.weeks : [];
      const mappedWeeks: WeeklyDirective[] = rawWeeks
        .sort((a, b) => (a.weekNumber || 0) - (b.weekNumber || 0))
        .map((w, idx) => {
          const headerDateISO = computeHeaderSundayISO(w.startDateISO);
          const executionDateISO = computeExecutionTuesdayISO(headerDateISO);
          return {
            weekNumber: w.weekNumber || idx + 1,
            startDateISO: w.startDateISO,
            endDateISO: w.endDateISO,
            headerDateISO,
            executionDateISO,
            executionTime: profile.defaultTime,
            method: profile.defaultMethod,
            participantCount: profile.defaultParticipants,
            legalDocumentTitle: w.legalDocumentTitle || "",
            articleTitle: w.articleTitle || "",
            articleBody: w.articleBody || "",
            isArticleComplete: Boolean(w.isArticleComplete && (w.articleBody || "").trim()),
          };
        });

      if (mappedWeeks.length === 0) {
        throw new Error("Không tìm thấy dữ liệu 4 tuần trong tài liệu đã tải lên.");
      }

      if (data.provinceFromDoc && !profile.province.trim()) {
        setProfile((prev) => ({ ...prev, province: data.provinceFromDoc || prev.province }));
      }

      setGuidance({
        id: `doc-${Date.now()}`,
        createdAt: new Date().toISOString(),
        sourceLabel: `${uploadedFiles.length} tệp tải lên (${uploadedFiles[0]?.name ?? "Hướng dẫn"})`,
        month: data.month || 12,
        year: data.year || 2026,
        congVanRef: data.congVanRef || "",
        keHoachSuDoanRef: data.keHoachSuDoanRef || "",
        huongDanTrungDoanRef: data.huongDanTrungDoanRef || "",
        weeks: mappedWeeks,
      });
      setActiveWeekIndex(0);
      showToast(`Đã phân tích và tạo xong ${mappedWeeks.length} tuần văn bản.`);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : "Đã xảy ra lỗi khi đọc tài liệu.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadSample = () => {
    setAnalyzeError(null);
    setGuidance(createSampleDecember2026Guidance(profile));
    setActiveWeekIndex(0);
    showToast("Đã nạp bộ dữ liệu mẫu Tháng 12/2026 (Hướng dẫn 782/HD-TrĐ).");
  };

  const handleExportMerged = async () => {
    setIsExporting(true);
    try {
      const filename = await exportMergedFourWeeksDocx(profile, guidance);
      saveUnitProfile(profile);
      const nextHistory = saveHistoryEntry({
        id: guidance.id,
        savedAt: new Date().toISOString(),
        title: `Mỗi tuần một điều luật — Tháng ${guidance.month}/${guidance.year}`,
        unitSummary: `Tiểu đoàn ${profile.battalion || "..."} · Đại đội ${profile.company || "..."} · ${profile.signerName || "..."}`,
        month: guidance.month,
        year: guidance.year,
        unitProfile: profile,
        guidance,
      });
      setHistory(nextHistory);
      showToast(`Đã xuất file Word gộp 4 tuần: ${filename}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSingleWeek = async (week: WeeklyDirective) => {
    const filename = await exportSingleWeekDocx(profile, guidance, week);
    showToast(`Đã tải biên bản Tuần ${week.weekNumber}: ${filename}`);
  };

  const handleExportSingleWeekPdf = async (week: WeeklyDirective) => {
    const filename = await exportSingleWeekPdf(profile, guidance, week);
    showToast(`Đã xuất PDF Tuần ${week.weekNumber}: ${filename}`);
  };

  const handleLoadHistoryEntry = (entry: SavedHistoryEntry) => {
    setProfile(entry.unitProfile);
    setGuidance(entry.guidance);
    setActiveWeekIndex(0);
    setActiveTab("workspace");
    showToast(`Đã mở lại bộ biên bản Tháng ${entry.month}/${entry.year}.`);
  };

  const handleExportHistoryEntry = async (entry: SavedHistoryEntry) => {
    const filename = await exportMergedFourWeeksDocx(entry.unitProfile, entry.guidance);
    showToast(`Đã tải lại file Word: ${filename}`);
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory(deleteHistoryEntry(id));
    showToast("Đã xóa bản ghi khỏi lịch sử cục bộ.");
  };

  const handleClearAllLocal = () => {
    clearAllLocalStorageData();
    setHistory([]);
    setProfile(DEFAULT_UNIT_PROFILE);
    showToast("Đã xóa toàn bộ dữ liệu lưu cục bộ trên trình duyệt.");
  };

  if (qrReaderState) {
    return (
      <QrReaderView
        profile={qrReaderState.profile}
        guidance={qrReaderState.guidance}
        week={qrReaderState.week}
        onDownloadWeekDocx={async () => {
          await exportSingleWeekDocx(
            qrReaderState.profile,
            qrReaderState.guidance,
            qrReaderState.week
          );
        }}
        onDownloadWeekPdf={async () => {
          await exportSingleWeekPdf(
            qrReaderState.profile,
            qrReaderState.guidance,
            qrReaderState.week
          );
        }}
        onOpenFullEditor={() => {
          setQrReaderState(null);
          if (window.location.hash.startsWith("#qr=")) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2] text-[#16201A]">
      {/* Military Command Top Header */}
      <header className="sticky top-0 z-30 bg-[#153322] border-b-2 border-[#C89216] text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Command Brand Lockup */}
          <button
            type="button"
            onClick={() => setActiveTab("workspace")}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B842] rounded"
          >
            <UnitEmblem className="w-9 h-9 shrink-0" />
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
                Mỗi Tuần Một Điều Luật
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#E5C56B] tracking-wide uppercase whitespace-nowrap">
                Trung đoàn 2 · Sư đoàn 3 Sao Vàng
              </span>
            </div>
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => setActiveTab("workspace")}
              className={`text-sm font-semibold py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "workspace"
                  ? "text-[#F5CC5C] border-[#F5CC5C]"
                  : "text-[#D3DFD5] border-transparent hover:text-white"
              }`}
            >
              Soạn biên bản
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("qr_pdf")}
              className={`text-sm font-semibold py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "qr_pdf"
                  ? "text-[#F5CC5C] border-[#F5CC5C]"
                  : "text-[#D3DFD5] border-transparent hover:text-white"
              }`}
            >
              Chuyển PDF &amp; Tạo QR
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`text-sm font-semibold py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                activeTab === "history"
                  ? "text-[#F5CC5C] border-[#F5CC5C]"
                  : "text-[#D3DFD5] border-transparent hover:text-white"
              }`}
            >
              Lịch sử cục bộ ({history.length})
            </button>
          </nav>

          {/* Zone 3: Primary Gold Command CTA */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => void handleExportMerged()}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-bold text-[#153322] bg-[#E5B842] hover:bg-[#F0C654] disabled:opacity-60 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4" />
              )}
              <span>Tải file Word (4 tuần)</span>
            </button>
          </div>
        </div>

        {/* Mobile sub-nav strip */}
        <div className="flex md:hidden border-t border-[#264D36] px-4 py-2 gap-5 overflow-x-auto bg-[#10271A]">
          <button
            type="button"
            onClick={() => setActiveTab("workspace")}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === "workspace" ? "text-[#F5CC5C]" : "text-[#C5D4C8]"
            }`}
          >
            Soạn biên bản
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("qr_pdf")}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === "qr_pdf" ? "text-[#F5CC5C]" : "text-[#C5D4C8]"
            }`}
          >
            Chuyển PDF &amp; Tạo QR
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === "history" ? "text-[#F5CC5C]" : "text-[#C5D4C8]"
            }`}
          >
            Lịch sử cục bộ ({history.length})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === "workspace" && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
            {/* Streamlined Context Header */}
            <div className="flex flex-wrap items-end justify-between gap-3 pb-5 mb-6 border-b border-[#CDD7CE]">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#153322] tracking-tight">
                  Tự động hóa biên bản Mỗi tuần một điều luật
                </h1>
                <p className="text-xs sm:text-sm text-[#4D5B53] mt-1">
                  Điền thông tin đơn vị, tải ảnh hướng dẫn để tạo nhanh file Word chuẩn thể thức và chuyển PDF tạo mã QR trên ME-QR.com
                </p>
              </div>
              <div className="text-xs text-[#4D5B53] tabular-nums">
                <span>Đơn vị: </span>
                <strong className="text-[#153322]">
                  Tiểu đoàn {profile.battalion || "..."} · Đại đội {profile.company || "..."}
                </strong>
                <span aria-hidden="true"> · </span>
                <span>
                  Tháng {guidance.month}/{guidance.year}
                </span>
              </div>
            </div>

            {/* Clean 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Rail: Only Step 01 & Step 02 */}
              <div className="lg:col-span-5 space-y-5">
                <div className="p-5 bg-white border border-[#CDD7CE] rounded-md">
                  <UnitConfigPanel
                    profile={profile}
                    onChange={handleProfileChange}
                    onSaveProfile={handleSaveProfile}
                  />
                </div>

                <div className="p-5 bg-white border border-[#CDD7CE] rounded-md">
                  <GuidanceUploader
                    files={uploadedFiles}
                    onFilesChange={setUploadedFiles}
                    onAnalyze={handleAnalyzeGuidance}
                    onLoadSample={handleLoadSample}
                    isAnalyzing={isAnalyzing}
                    errorMessage={analyzeError}
                  />
                </div>
              </div>

              {/* Right Canvas: Sticky Live A4 Word Preview */}
              <div className="lg:col-span-7 bg-[#E7ECE5] border border-[#C6D1C7] rounded-md p-4 sm:p-5 lg:sticky lg:top-20 lg:h-[calc(100vh-110px)] flex flex-col">
                <A4Preview
                  profile={profile}
                  guidance={guidance}
                  activeWeekIndex={activeWeekIndex}
                  onSelectWeek={setActiveWeekIndex}
                  onDownloadSingleWeek={handleExportSingleWeek}
                  onDownloadSingleWeekPdf={handleExportSingleWeekPdf}
                  onOpenQrPdfTab={() => setActiveTab("qr_pdf")}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "qr_pdf" && (
          <QrPdfWorkspaceTab
            profile={profile}
            guidance={guidance}
            qrMode={qrMode}
            onQrModeChange={setQrMode}
            onPreviewQrReader={(week) => {
              setQrReaderState({ profile, guidance, week });
            }}
            onNotify={showToast}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            entries={history}
            onLoadEntry={handleLoadHistoryEntry}
            onExportEntry={handleExportHistoryEntry}
            onDeleteEntry={handleDeleteHistoryEntry}
            onClearAll={handleClearAllLocal}
          />
        )}
      </main>

      {/* Author Footer */}
      <footer className="border-t border-[#CDD7CE] bg-white py-4 px-4 sm:px-6 text-center text-xs text-[#4D5B53]">
        <p className="font-semibold text-[#153322]">Design By N.V.DO</p>
        <p className="mt-0.5 tabular-nums">No Copyright 2026</p>
      </footer>

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-[#153322] text-white text-xs font-medium rounded border border-[#C89216] shadow-lg max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F5CC5C] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
