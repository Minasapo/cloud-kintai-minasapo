import { useMemo, useState } from "react";

import type { QuickInputAction } from "./useQuickInputActions";

export function useQuickInputSelection(actions: QuickInputAction[]) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const selectedAction = useMemo(
    () => actions.find((action) => action.key === selectedKey) ?? null,
    [actions, selectedKey],
  );

  const applySelectedAction = () => {
    const action = selectedAction?.action;
    if (!action) {
      return;
    }

    action();
    setSelectedKey(null);
  };

  return {
    selectedKey,
    selectedAction,
    setSelectedKey,
    applySelectedAction,
  };
}
