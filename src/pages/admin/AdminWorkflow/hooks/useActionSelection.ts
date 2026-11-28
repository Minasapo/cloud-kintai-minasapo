import { useMemo, useState } from "react";

export type ActionType = "approve" | "reject" | "repair";

export type ActionOption = {
  key: ActionType;
  label: string;
  disabled: boolean;
};

type UseActionSelectionParams = {
  options: ActionOption[];
};

/**
 * Hook for managing split button action selection.
 *
 * Handles:
 * - Tracking user's selected action
 * - Computing the current action based on enabled options
 * - Ensuring repair action is not auto-selected on initial render
 */
export const useActionSelection = ({ options }: UseActionSelectionParams) => {
  const [userSelectedAction, setUserSelectedAction] = useState<ActionType | null>(
    null,
  );

  const selectedAction = useMemo<ActionType>(() => {
    // If user has explicitly selected an action and it's still enabled, use it
    if (userSelectedAction !== null) {
      const option = options.find((opt) => opt.key === userSelectedAction);
      if (!option?.disabled) {
        return userSelectedAction;
      }
    }

    // Find the first enabled option
    const enabledOption = options.find((opt) => !opt.disabled);

    // Don't auto-select repair on initial render
    if (enabledOption?.key === "repair") {
      return "approve";
    }

    return (enabledOption?.key ?? "approve") as ActionType;
  }, [userSelectedAction, options]);

  const handleActionChange = (key: string) => {
    setUserSelectedAction(key as ActionType);
  };

  return {
    selectedAction,
    handleActionChange,
  };
};
