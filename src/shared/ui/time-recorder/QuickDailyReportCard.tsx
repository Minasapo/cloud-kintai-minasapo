import { designTokenVar } from "@shared/designSystem";
import { SectionTitle } from "@shared/ui/typography";
import type { ChangeEvent, CSSProperties, ReactNode } from "react";
import { useEffect } from "react";

export interface QuickDailyReportCardViewProps {
  date: string;
  reportId: string | null;
  content: string;
  isOpen: boolean;
  isDialogOpen: boolean;
  isLoading: boolean;
  isEditable: boolean;
  isSaving: boolean;
  hasStaff: boolean;
  error: string | null;
  lastSavedAt: string | null;
  contentPanelId: string;
  isSubmitted: boolean;
  onToggle: () => void;
  onDialogOpen: () => void;
  onDialogClose: () => void;
  onSave: () => void;
  onContentChange: (value: string) => void;
}

function ExpandMoreIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : "rotate-0"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

function OpenInFullIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 3.5H3.5V7" />
      <path d="M13 3.5h3.5V7" />
      <path d="M7 16.5H3.5V13" />
      <path d="M13 16.5h3.5V13" />
    </svg>
  );
}

function FieldHint({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 text-xs leading-5 text-[color:var(--quick-report-muted-text)]">
      {children}
    </p>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-[var(--quick-report-radius)] border border-[color:var(--quick-report-danger-border)] bg-[var(--quick-report-danger-surface)] px-3 py-2 text-sm text-[color:var(--quick-report-danger-text)]"
    >
      {message}
    </div>
  );
}

function LoadingBar() {
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-[var(--quick-report-radius)] bg-[var(--quick-report-loading-track)]"
      aria-label="日報を読み込み中"
    >
      <div className="h-full w-1/3 animate-pulse rounded-[var(--quick-report-radius)] bg-[var(--quick-report-primary-start)]" />
    </div>
  );
}

type TextAreaProps = {
  autoFocus?: boolean;
  content: string;
  disabled: boolean;
  minRows: number;
  placeholder: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
};

function ReportTextArea({
  autoFocus = false,
  content,
  disabled,
  minRows,
  placeholder,
  onChange,
}: TextAreaProps) {
  return (
    <textarea
      autoFocus={autoFocus}
      rows={minRows}
      value={content}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className="min-h-[7rem] w-full rounded-[var(--quick-report-radius)] border border-[color:var(--quick-report-input-border)] bg-white px-3 py-2 text-sm leading-6 text-slate-900 outline-none transition focus:border-[color:var(--quick-report-input-focus-border)] focus:ring-2 focus:ring-[color:var(--quick-report-input-focus-ring)] disabled:cursor-not-allowed disabled:bg-[var(--quick-report-input-disabled-background)] disabled:text-[color:var(--quick-report-muted-text)]"
    />
  );
}

const QUICK_REPORT_RADIUS = designTokenVar("component.quickDailyReport.radius", "4px");
const QUICK_REPORT_MODAL_Z_INDEX = designTokenVar(
  "component.quickDailyReport.modalZIndex",
  "50",
);
const quickReportVars = {
  "--quick-report-radius": QUICK_REPORT_RADIUS,
  "--quick-report-icon-button-size": designTokenVar(
    "component.quickDailyReport.iconButtonSize",
    "36px",
  ),
  "--quick-report-card-border": designTokenVar(
    "component.quickDailyReport.cardBorderColor",
    "rgba(226, 232, 240, 0.8)",
  ),
  "--quick-report-card-gradient-start": designTokenVar(
    "component.quickDailyReport.cardGradientStart",
    "#ffffff",
  ),
  "--quick-report-card-gradient-end": designTokenVar(
    "component.quickDailyReport.cardGradientEnd",
    "#f8fafc",
  ),
  "--quick-report-card-shadow": designTokenVar(
    "component.quickDailyReport.cardShadow",
    "0 30px 60px -48px rgba(15,23,42,0.45)",
  ),
  "--quick-report-panel-border": designTokenVar(
    "component.quickDailyReport.panelBorderColor",
    "rgba(255, 255, 255, 0.7)",
  ),
  "--quick-report-panel-background": designTokenVar(
    "component.quickDailyReport.panelBackground",
    "rgba(255, 255, 255, 0.7)",
  ),
  "--quick-report-control-background": designTokenVar(
    "component.quickDailyReport.controlBackground",
    "rgb(241 245 249)",
  ),
  "--quick-report-control-hover-background": designTokenVar(
    "component.quickDailyReport.controlHoverBackground",
    "rgb(226 232 240)",
  ),
  "--quick-report-control-text": designTokenVar(
    "component.quickDailyReport.controlText",
    "rgb(71 85 105)",
  ),
  "--quick-report-control-hover-text": designTokenVar(
    "component.quickDailyReport.controlHoverText",
    "rgb(15 23 42)",
  ),
  "--quick-report-muted-text": designTokenVar(
    "component.quickDailyReport.mutedText",
    "rgb(100 116 139)",
  ),
  "--quick-report-submitted-text": designTokenVar(
    "component.quickDailyReport.submittedText",
    "rgb(4 120 87)",
  ),
  "--quick-report-input-border": designTokenVar(
    "component.quickDailyReport.inputBorderColor",
    "rgb(203 213 225)",
  ),
  "--quick-report-input-disabled-background": designTokenVar(
    "component.quickDailyReport.inputDisabledBackground",
    "rgb(241 245 249)",
  ),
  "--quick-report-input-focus-border": designTokenVar(
    "component.quickDailyReport.inputFocusBorderColor",
    "#44C3D2",
  ),
  "--quick-report-input-focus-ring": designTokenVar(
    "component.quickDailyReport.inputFocusRingColor",
    "#E8F9FB",
  ),
  "--quick-report-primary-start": designTokenVar(
    "component.quickDailyReport.primaryGradientStart",
    "#44C3D2",
  ),
  "--quick-report-primary-end": designTokenVar(
    "component.quickDailyReport.primaryGradientEnd",
    "#43D1B0",
  ),
  "--quick-report-primary-shadow": designTokenVar(
    "component.quickDailyReport.primaryShadow",
    "0 16px 24px -20px rgba(68,195,210,0.7)",
  ),
  "--quick-report-loading-track": designTokenVar(
    "component.quickDailyReport.loadingTrack",
    "rgb(226 232 240)",
  ),
  "--quick-report-overlay-background": designTokenVar(
    "component.quickDailyReport.overlayBackground",
    "rgba(2, 6, 23, 0.5)",
  ),
  "--quick-report-dialog-shadow": designTokenVar(
    "component.quickDailyReport.dialogShadow",
    "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
  ),
  "--quick-report-divider": designTokenVar(
    "component.quickDailyReport.dividerColor",
    "rgb(226 232 240)",
  ),
  "--quick-report-danger-border": designTokenVar(
    "component.quickDailyReport.dangerBorder",
    "rgb(254 205 211)",
  ),
  "--quick-report-danger-surface": designTokenVar(
    "component.quickDailyReport.dangerSurface",
    "rgb(255 241 242)",
  ),
  "--quick-report-danger-text": designTokenVar(
    "component.quickDailyReport.dangerText",
    "rgb(159 18 57)",
  ),
} as CSSProperties & Record<`--${string}`, string>;

const QuickDailyReportCardView = ({
  date,
  reportId,
  content,
  isOpen,
  isDialogOpen,
  isLoading,
  isEditable,
  isSaving,
  hasStaff,
  error,
  lastSavedAt,
  contentPanelId,
  isSubmitted,
  onToggle,
  onDialogOpen,
  onDialogClose,
  onSave,
  onContentChange,
}: QuickDailyReportCardViewProps) => {
  const handleContentChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(event.target.value);
  };

  const placeholder = hasStaff
    ? "今日の振り返りや共有事項をここに入力できます"
    : "スタッフ情報を読み込み中です";

  useEffect(() => {
    if (!isDialogOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onDialogClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isDialogOpen, onDialogClose]);

  return (
    <>
      <section
        className="rounded-[var(--quick-report-radius)] border border-[color:var(--quick-report-card-border)] bg-[linear-gradient(180deg,var(--quick-report-card-gradient-start)_0%,var(--quick-report-card-gradient-end)_100%)] p-3 shadow-[var(--quick-report-card-shadow)]"
        style={quickReportVars}
      >
        <div className="rounded-[var(--quick-report-radius)] border border-[color:var(--quick-report-panel-border)] bg-[var(--quick-report-panel-background)] p-3 backdrop-blur-sm">
          <div className="mb-1 flex items-start gap-2">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={isOpen}
              aria-controls={contentPanelId}
              className="mt-0.5 inline-flex h-[var(--quick-report-icon-button-size)] w-[var(--quick-report-icon-button-size)] shrink-0 appearance-none items-center justify-center rounded-[var(--quick-report-radius)] border-0 bg-[var(--quick-report-control-background)] p-0 text-[color:var(--quick-report-control-text)] shadow-none transition hover:bg-[var(--quick-report-control-hover-background)] hover:text-[color:var(--quick-report-control-hover-text)]"
            >
              <ExpandMoreIcon isOpen={isOpen} />
            </button>

            <button
              type="button"
              onClick={onToggle}
              className="min-w-0 flex-1 cursor-pointer appearance-none border-0 bg-transparent p-0 text-left shadow-none"
            >
              <p className="m-0 text-base font-semibold text-slate-900">
                今日の日報メモ
              </p>
              <p className="m-0 text-xs text-[color:var(--quick-report-muted-text)]">
                {date} / {reportId ? "既存データを更新" : "新規作成"}
              </p>
              {lastSavedAt && (
                <p className="m-0 text-xs text-[color:var(--quick-report-submitted-text)]">
                  {isSaving ? "保存中..." : `最終保存: ${lastSavedAt}`}
                </p>
              )}
            </button>

            <button
              type="button"
              onClick={onDialogOpen}
              disabled={!hasStaff || isLoading}
              aria-label="拡大表示"
              title="拡大表示"
              className={`inline-flex h-[var(--quick-report-icon-button-size)] w-[var(--quick-report-icon-button-size)] shrink-0 appearance-none items-center justify-center rounded-[var(--quick-report-radius)] border-0 bg-[var(--quick-report-control-background)] p-0 text-[color:var(--quick-report-control-text)] shadow-none transition hover:bg-[var(--quick-report-control-hover-background)] hover:text-[color:var(--quick-report-control-hover-text)] disabled:cursor-not-allowed disabled:text-slate-300 ${isOpen ? "visible" : "invisible"}`}
            >
              <OpenInFullIcon />
            </button>

            <button
              type="button"
              onClick={onSave}
              disabled={!isEditable || isSaving || isSubmitted}
              className={`shrink-0 appearance-none whitespace-nowrap rounded-[var(--quick-report-radius)] border-0 bg-[linear-gradient(135deg,var(--quick-report-primary-start)_0%,var(--quick-report-primary-end)_100%)] px-4 py-2 text-sm font-semibold text-white shadow-[var(--quick-report-primary-shadow)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-slate-300 ${isOpen ? "visible" : "invisible"}`}
            >
              {isSaving ? "提出中" : "提出"}
            </button>
          </div>

          {isOpen && (
            <div id={contentPanelId} className="mt-1 space-y-3">
              {isLoading && <LoadingBar />}
              <ReportTextArea
                content={content}
                disabled={!hasStaff || isLoading}
                minRows={4}
                placeholder={placeholder}
                onChange={handleContentChange}
              />
              <FieldHint>
                入力を停止して1秒後に自動保存されます。他の日報は、日報ページから編集・閲覧できます。
              </FieldHint>
              {error && <ErrorAlert message={error} />}
            </div>
          )}
        </div>
      </section>

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[var(--quick-report-modal-z-index)] flex items-center justify-center bg-[var(--quick-report-overlay-background)] p-4"
          style={{
            ...quickReportVars,
            "--quick-report-modal-z-index": QUICK_REPORT_MODAL_Z_INDEX,
          } as CSSProperties & Record<`--${string}`, string>}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${contentPanelId}-dialog-title`}
          onClick={onDialogClose}
        >
          <div
            className="w-full max-w-3xl rounded-[var(--quick-report-radius)] bg-white shadow-[var(--quick-report-dialog-shadow)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-[color:var(--quick-report-divider)] px-6 py-4">
              <SectionTitle
                id={`${contentPanelId}-dialog-title`}
                className="m-0 text-lg font-semibold text-slate-900"
              >
                今日の日報メモを拡大表示
              </SectionTitle>
            </div>
            <div className="space-y-4 px-6 py-5">
              {isLoading && <LoadingBar />}
              <ReportTextArea
                autoFocus
                content={content}
                disabled={!hasStaff || isLoading}
                minRows={10}
                placeholder={placeholder}
                onChange={handleContentChange}
              />
              <FieldHint>
                入力を停止して1秒後に自動保存されます。保存すると標準のカードにも内容が反映されます。
              </FieldHint>
              {error && <ErrorAlert message={error} />}
            </div>
            <div className="flex justify-end gap-3 border-t border-[color:var(--quick-report-divider)] px-6 py-4">
              <button
                type="button"
                onClick={onDialogClose}
                className="appearance-none rounded-[var(--quick-report-radius)] border border-[color:var(--quick-report-input-border)] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-none transition hover:bg-slate-50"
              >
                閉じる
              </button>
              <button
                type="button"
                onClick={() => void onSave()}
                disabled={!isEditable || isSaving || isSubmitted}
                className="appearance-none rounded-[var(--quick-report-radius)] border-0 bg-[var(--quick-report-primary-start)] px-4 py-2 text-sm font-medium text-white shadow-none transition hover:bg-[var(--quick-report-primary-end)] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSaving ? "提出中..." : "提出"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default QuickDailyReportCardView;
