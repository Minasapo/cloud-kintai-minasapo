import { AppSplitButton, type AppSplitButtonOption } from "@shared/ui/button";
import { useState } from "react";

const SAVE_OPTIONS: AppSplitButtonOption[] = [
  { key: "with-notification", label: "保存(スタッフ通知あり)" },
  { key: "without-notification", label: "保存(スタッフ通知なし)" },
];

type AttendanceEditorSaveActionProps = {
  readOnly?: boolean;
  disabled: boolean;
  onSave: (sendStaffNotification: boolean) => void;
};

export function AttendanceEditorSaveAction({
  readOnly,
  disabled,
  onSave,
}: AttendanceEditorSaveActionProps) {
  const [selectedKey, setSelectedKey] = useState("with-notification");
  const selectedOption =
    SAVE_OPTIONS.find((option) => option.key === selectedKey) ?? SAVE_OPTIONS[0];

  return (
    <div className="flex items-center justify-center gap-3">
      <div>
        {!readOnly && (
          <AppSplitButton
            options={SAVE_OPTIONS}
            selectedKey={selectedOption.key}
            onSelectedKeyChange={setSelectedKey}
            onPrimaryClick={() =>
              onSave(selectedOption.key === "with-notification")
            }
            disabled={disabled}
            variant="solid"
            size="lg"
            primaryButtonTestId="attendance-save-button"
            toggleButtonTestId="attendance-save-options-button"
          />
        )}
      </div>
    </div>
  );
}