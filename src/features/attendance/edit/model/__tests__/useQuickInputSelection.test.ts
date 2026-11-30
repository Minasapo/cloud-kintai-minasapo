import { act,renderHook } from "@testing-library/react";

import type { QuickInputAction } from "../useQuickInputActions";
import { useQuickInputSelection } from "../useQuickInputSelection";

// テスト用のアクション定義
const makeActions = (overrides?: Partial<QuickInputAction>[]): QuickInputAction[] => {
  const base: QuickInputAction[] = [
    { key: "action1", label: "アクション1", action: jest.fn() },
    { key: "action2", label: "アクション2", action: jest.fn() },
    { key: "action3", label: "アクション3", action: jest.fn() },
  ];
  if (overrides) {
    return base.map((a, i) => ({ ...a, ...overrides[i] }));
  }
  return base;
};

describe("useQuickInputSelection", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("初期状態", () => {
    it("selectedKey = null / selectedAction = null で始まる", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      expect(result.current.selectedKey).toBeNull();
      expect(result.current.selectedAction).toBeNull();
    });
  });

  describe("setSelectedKey", () => {
    it("setSelectedKey でキーを設定すると selectedKey が更新される", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        result.current.setSelectedKey("action1");
      });

      expect(result.current.selectedKey).toBe("action1");
    });

    it("設定されたキーに対応する selectedAction が返る", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        result.current.setSelectedKey("action2");
      });

      expect(result.current.selectedAction).not.toBeNull();
      expect(result.current.selectedAction?.key).toBe("action2");
      expect(result.current.selectedAction?.label).toBe("アクション2");
    });

    it("存在しないキーを設定すると selectedAction = null になる", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        result.current.setSelectedKey("nonexistent");
      });

      expect(result.current.selectedKey).toBe("nonexistent");
      expect(result.current.selectedAction).toBeNull();
    });
  });

  describe("applySelectedAction", () => {
    it("selectedKey が設定されている場合に対応するアクションが実行される", () => {
      const mockAction = jest.fn();
      const actions: QuickInputAction[] = [
        { key: "action1", label: "アクション1", action: mockAction },
      ];
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        result.current.setSelectedKey("action1");
      });
      act(() => {
        result.current.applySelectedAction();
      });

      expect(mockAction).toHaveBeenCalledTimes(1);
      expect(result.current.selectedKey).toBeNull();
    });

    it("applySelectedAction 後に selectedKey がリセットされる", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        result.current.setSelectedKey("action1");
      });
      act(() => {
        result.current.applySelectedAction();
      });

      expect(result.current.selectedKey).toBeNull();
    });

    it("selectedAction が存在しないとき applySelectedAction は何もしない", () => {
      const actions = makeActions();
      const { result } = renderHook(() => useQuickInputSelection(actions));

      act(() => {
        // selectedKey は null のまま
      });
      act(() => {
        result.current.applySelectedAction();
      });

      expect(result.current.selectedKey).toBeNull();
    });
  });

  describe("actions 配列の変化", () => {
    it("actions が空のとき selectedAction は常に null", () => {
      const { result } = renderHook(() => useQuickInputSelection([]));

      act(() => {
        result.current.setSelectedKey("any");
      });

      expect(result.current.selectedAction).toBeNull();
    });

    it("actions が更新されると selectedAction も再計算される", () => {
      const initialActions: QuickInputAction[] = [
        { key: "k1", label: "ラベル1", action: jest.fn() },
      ];
      const { result, rerender } = renderHook(
        ({ actions }: { actions: QuickInputAction[] }) =>
          useQuickInputSelection(actions),
        { initialProps: { actions: initialActions } },
      );

      act(() => {
        result.current.setSelectedKey("k1");
      });
      expect(result.current.selectedAction?.key).toBe("k1");

      // actions を空配列に変更
      rerender({ actions: [] });

      expect(result.current.selectedAction).toBeNull();
    });
  });
});
