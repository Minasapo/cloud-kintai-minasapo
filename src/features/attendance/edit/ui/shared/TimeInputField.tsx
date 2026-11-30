import { designTokenVar } from "@shared/designSystem";
import React, { type CSSProperties } from "react";

const TIME_INPUT_RADIUS = designTokenVar(
  "component.attendanceEditor.timeInput.radius",
  "12px",
);
const TIME_INPUT_SURFACE = designTokenVar(
  "component.attendanceEditor.timeInput.surface",
  "#FFFFFF",
);
const TIME_INPUT_BORDER = designTokenVar(
  "component.attendanceEditor.timeInput.borderColor",
  "#A0B1A7",
);
const TIME_INPUT_TEXT = designTokenVar(
  "component.attendanceEditor.timeInput.textColor",
  "#1E2A25",
);
const TIME_INPUT_PLACEHOLDER = designTokenVar(
  "component.attendanceEditor.timeInput.placeholderColor",
  "#A0B1A7",
);
const TIME_INPUT_DISABLED_SURFACE = designTokenVar(
  "component.attendanceEditor.timeInput.disabledSurface",
  "#EDF1EF",
);
const TIME_INPUT_DISABLED_BORDER = designTokenVar(
  "component.attendanceEditor.timeInput.disabledBorderColor",
  "#A0B1A7",
);
const TIME_INPUT_DISABLED_TEXT = designTokenVar(
  "component.attendanceEditor.timeInput.disabledTextColor",
  "#7D9288",
);
const TIME_INPUT_FOCUS_BORDER = designTokenVar(
  "component.attendanceEditor.timeInput.focusBorderColor",
  "#44C3D2",
);
const TIME_INPUT_FOCUS_RING = designTokenVar(
  "component.attendanceEditor.timeInput.focusRingColor",
  "#E9F8FA",
);
const TIME_INPUT_HIGHLIGHT_BORDER = designTokenVar(
  "component.attendanceEditor.timeInput.highlightBorderColor",
  "#33929E",
);
const TIME_INPUT_HIGHLIGHT_RING = designTokenVar(
  "component.attendanceEditor.timeInput.highlightRingColor",
  "#E9F8FA",
);
const TIME_INPUT_INSET_SHADOW = designTokenVar(
  "component.attendanceEditor.timeInput.insetShadow",
  "inset 0 1px 0 rgba(255,255,255,0.72)",
);

const timeInputVars: CSSProperties & Record<`--${string}`, string> = {
  "--attendance-time-input-radius": TIME_INPUT_RADIUS,
  "--attendance-time-input-surface": TIME_INPUT_SURFACE,
  "--attendance-time-input-border": TIME_INPUT_BORDER,
  "--attendance-time-input-text": TIME_INPUT_TEXT,
  "--attendance-time-input-placeholder": TIME_INPUT_PLACEHOLDER,
  "--attendance-time-input-disabled-surface": TIME_INPUT_DISABLED_SURFACE,
  "--attendance-time-input-disabled-border": TIME_INPUT_DISABLED_BORDER,
  "--attendance-time-input-disabled-text": TIME_INPUT_DISABLED_TEXT,
  "--attendance-time-input-focus-border": TIME_INPUT_FOCUS_BORDER,
  "--attendance-time-input-focus-ring": TIME_INPUT_FOCUS_RING,
  "--attendance-time-input-highlight-border": TIME_INPUT_HIGHLIGHT_BORDER,
  "--attendance-time-input-highlight-ring": TIME_INPUT_HIGHLIGHT_RING,
  "--attendance-time-input-inset-shadow": TIME_INPUT_INSET_SHADOW,
};

export interface TimeInputFieldProps {
  /** 表示値 "HH:mm" or "" */
  value: string;
  inputRef?: React.Ref<HTMLInputElement>;
  disabled?: boolean;
  readOnly?: boolean;
  highlight?: boolean;
  placeholder?: string;
  dataTestId?: string;
  onFocus: () => void;
  onBlur: () => void;
  /** テキスト入力変化時 (ドラフト文字列) */
  onChange: (draft: string) => void;
}

export default function TimeInputField({
  value,
  inputRef,
  disabled = false,
  readOnly = false,
  highlight = false,
  placeholder = "--:--",
  dataTestId,
  onFocus,
  onBlur,
  onChange,
}: TimeInputFieldProps) {
  const isDisabledOrReadOnly = !!readOnly || disabled;

  return (
    <div className="relative flex flex-col gap-1" style={timeInputVars}>
      {/* ── Input container ── */}
      <div
        className={[
          "relative flex h-10 w-full min-w-0 max-w-full items-center rounded-[var(--attendance-time-input-radius)] border border-solid border-[var(--attendance-time-input-border)] bg-[var(--attendance-time-input-surface)] shadow-[var(--attendance-time-input-inset-shadow)] transition",
          isDisabledOrReadOnly
            ? "border-[var(--attendance-time-input-disabled-border)] bg-[var(--attendance-time-input-disabled-surface)] text-[color:var(--attendance-time-input-disabled-text)] shadow-none"
            : "focus-within:border-[var(--attendance-time-input-focus-border)] focus-within:ring-2 focus-within:ring-[var(--attendance-time-input-focus-ring)]",
          highlight && !isDisabledOrReadOnly
            ? "animate-pulse border-[var(--attendance-time-input-highlight-border)] ring-2 ring-[var(--attendance-time-input-highlight-ring)]"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={value}
          disabled={isDisabledOrReadOnly}
          ref={inputRef}
          data-testid={dataTestId}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
          className="box-border h-full w-full min-w-0 flex-1 border-0 bg-transparent pl-4 pr-8 text-sm text-[color:var(--attendance-time-input-text)] outline-none placeholder:text-[color:var(--attendance-time-input-placeholder)] disabled:cursor-not-allowed disabled:text-[color:var(--attendance-time-input-disabled-text)]"
        />
      </div>
    </div>
  );
}
