import { Download, FolderOpen, Trash2 } from "lucide-react";
import type { SavedHistoryEntry } from "../types/directive";

interface HistoryViewProps {
  entries: SavedHistoryEntry[];
  onLoadEntry: (entry: SavedHistoryEntry) => void;
  onExportEntry: (entry: SavedHistoryEntry) => Promise<void>;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryView({
  entries,
  onLoadEntry,
  onExportEntry,
  onDeleteEntry,
  onClearAll,
}: HistoryViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D5DDD6] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#16201A] tracking-tight">
            Lịch sử biên bản lưu cục bộ
          </h1>
          <p className="text-sm text-[#4D5B53] mt-1">
            Toàn bộ lịch sử và hồ sơ đơn vị được lưu trực tiếp trên trình duyệt của máy tính này, không gửi lên kho lưu trữ công cộng.
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-md transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa toàn bộ dữ liệu cục bộ</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="p-10 text-center bg-white border border-[#D5DDD6] rounded-md space-y-2">
          <p className="text-sm font-semibold text-[#16201A]">
            Chưa có bộ biên bản nào được lưu trong trình duyệt
          </p>
          <p className="text-xs text-[#55635B]">
            Khi bạn bấm tải file Word (4 tuần), hệ thống sẽ tự động lưu lại một bản sao cục bộ tại đây để mở lại khi cần.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#D5DDD6] rounded-md divide-y divide-[#E6EBE7]">
          {entries.map((entry) => {
            const savedDate = new Date(entry.savedAt);
            const timeLabel = Number.isNaN(savedDate.getTime())
              ? entry.savedAt
              : savedDate.toLocaleString("vi-VN");

            return (
              <div
                key={entry.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBF9]"
              >
                <div className="space-y-1 min-w-0">
                  <h2 className="text-sm font-semibold text-[#16201A] truncate">{entry.title}</h2>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#55635B]">
                    <span>{entry.unitSummary}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Tháng {entry.month}/{entry.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Lưu lúc {timeLabel}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadEntry(entry)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-[#153322] bg-[#EAF0EC] hover:bg-[#DCE6DF] border border-[#C1D1C5] rounded-md transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Mở lại</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onExportEntry(entry)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#2F3D35] bg-white hover:bg-[#F3F5F2] border border-[#CFD8D0] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Xóa bản ghi ${entry.title}`}
                    className="inline-flex items-center justify-center w-9 h-9 text-[#55635B] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
