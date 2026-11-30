import { act, renderHook } from "@testing-library/react";

import { ActionOption, useActionSelection } from "../useActionSelection";

describe("useActionSelection", () => {
  describe("Initial state", () => {
    it("最初のenabled optionがapproveでない場合、最初のenabled optionを選択する", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: true },
            { key: "reject", label: "却下", disabled: false },
          ],
        }),
      );

      expect(result.current.selectedAction).toBe("reject");
    });

    it("最初のenabled optionがapproveの場合、approveを選択する", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: false },
            { key: "reject", label: "却下", disabled: true },
          ],
        }),
      );

      expect(result.current.selectedAction).toBe("approve");
    });

    it("repairが唯一のenabled optionの場合、approveをデフォルトとする", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: true },
            { key: "reject", label: "却下", disabled: true },
            { key: "repair", label: "修復", disabled: false },
          ],
        }),
      );

      expect(result.current.selectedAction).toBe("approve");
    });
  });

  describe("User selection", () => {
    it("ユーザーが選択したアクションが保持される", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: false },
            { key: "reject", label: "却下", disabled: false },
          ],
        }),
      );

      act(() => {
        result.current.handleActionChange("reject");
      });

      expect(result.current.selectedAction).toBe("reject");
    });

    it("ユーザーが選択したアクションが無効化されると、別のアクションに切り替わる", () => {
      const initialOptions: ActionOption[] = [
        { key: "approve", label: "承認", disabled: false },
        { key: "reject", label: "却下", disabled: false },
      ];
      const { result, rerender } = renderHook(
        ({ options }) =>
          useActionSelection({
            options,
          }),
        {
          initialProps: {
            options: initialOptions,
          },
        },
      );

      act(() => {
        result.current.handleActionChange("reject");
      });
      expect(result.current.selectedAction).toBe("reject");

      rerender({
        options: [
          { key: "approve", label: "承認", disabled: false },
          { key: "reject", label: "却下", disabled: true },
        ],
      });

      expect(result.current.selectedAction).toBe("approve");
    });
  });

  describe("Repair action handling", () => {
    it("repairがenabled optionでも、初期状態では選択されない", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: true },
            { key: "reject", label: "却下", disabled: true },
            { key: "repair", label: "修復", disabled: false },
          ],
        }),
      );

      expect(result.current.selectedAction).toBe("approve");
    });

    it("ユーザーがrepairを明示的に選択すると、repairが選択状態になる", () => {
      const { result } = renderHook(() =>
        useActionSelection({
          options: [
            { key: "approve", label: "承認", disabled: false },
            { key: "reject", label: "却下", disabled: false },
            { key: "repair", label: "修復", disabled: false },
          ],
        }),
      );

      act(() => {
        result.current.handleActionChange("repair");
      });

      expect(result.current.selectedAction).toBe("repair");
    });
  });

  describe("Option changes", () => {
    it("新しいenabled optionが追加されると、ユーザー選択が保持される", () => {
      const initialOptions: ActionOption[] = [
        { key: "approve", label: "承認", disabled: false },
        { key: "reject", label: "却下", disabled: true },
      ];
      const { result, rerender } = renderHook(
        ({ options }) =>
          useActionSelection({
            options,
          }),
        {
          initialProps: {
            options: initialOptions,
          },
        },
      );

      act(() => {
        result.current.handleActionChange("approve");
      });

      rerender({
        options: [
          { key: "approve", label: "承認", disabled: false },
          { key: "reject", label: "却下", disabled: false },
        ],
      });

      expect(result.current.selectedAction).toBe("approve");
    });

    it("すべてのoptionが無効化されると、approveがデフォルトになる", () => {
      const initialOptions: ActionOption[] = [
        { key: "approve", label: "承認", disabled: false },
        { key: "reject", label: "却下", disabled: false },
      ];
      const { result, rerender } = renderHook(
        ({ options }) =>
          useActionSelection({
            options,
          }),
        {
          initialProps: {
            options: initialOptions,
          },
        },
      );

      act(() => {
        result.current.handleActionChange("reject");
      });

      rerender({
        options: [
          { key: "approve", label: "承認", disabled: true },
          { key: "reject", label: "却下", disabled: true },
        ],
      });

      expect(result.current.selectedAction).toBe("approve");
    });
  });
});
