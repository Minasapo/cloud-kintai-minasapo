import { configureStore } from "@reduxjs/toolkit";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";

import { E00001 } from "@/errors";

import notificationReducer from "../../store/notificationSlice";
import {
  notifyErrorWith,
  resolveErrorMessage,
  useErrorNotifier,
} from "../useErrorNotifier";

describe("resolveErrorMessage", () => {
  it.each([
    [new Error("失敗しました"), "失敗しました"],
    ["文字列エラー", "文字列エラー"],
    [{ message: "message プロパティ" }, "message プロパティ"],
    [{ error: "error プロパティ" }, "error プロパティ"],
    [{ data: { message: "data.message" } }, "data.message"],
    [
      { data: { errors: [{ message: "data.errors[0].message" }] } },
      "data.errors[0].message",
    ],
  ])("既知のエラー形式の場合、メッセージを抽出すること", (error, expected) => {
    expect(resolveErrorMessage(error)).toBe(expected);
  });

  it("未知のオブジェクトで stringify を無効にした場合、fallback を返すこと", () => {
    expect(
      resolveErrorMessage(
        { reason: "unknown" },
        { fallbackMessage: "既定メッセージ", stringifyUnknownObject: false },
      ),
    ).toBe("既定メッセージ");
  });
});

describe("notifyErrorWith", () => {
  it("通知とログ出力をまとめて実行すること", () => {
    const notify = jest.fn();
    const logger = { error: jest.fn() };

    const message = notifyErrorWith({
      error: new Error("保存に失敗しました"),
      notify,
      logger,
      options: {
        title: "保存エラー",
        logMessage: "Save failed:",
        dedupeKey: "save-error",
      },
    });

    expect(message).toBe("保存に失敗しました");
    expect(logger.error).toHaveBeenCalledWith(
      "Save failed:",
      "保存に失敗しました",
    );
    expect(notify).toHaveBeenCalledWith({
      title: "保存エラー",
      description: "保存に失敗しました",
      tone: "error",
      dedupeKey: "save-error",
      autoHideMs: undefined,
      placement: undefined,
      source: undefined,
    });
  });
});

describe("useErrorNotifier", () => {
  it("エラーコードのメッセージを fallback として通知すること", () => {
    const store = configureStore({
      reducer: {
        notifications: notificationReducer,
      },
    });
    const logger = { error: jest.fn() };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useErrorNotifier({ logger }), {
      wrapper,
    });

    const message = result.current.notifyError(null, {
      errorCode: "E00001",
      logMessage: "Load failed:",
    });

    expect(message).toBe(E00001);
    expect(logger.error).toHaveBeenCalledWith("Load failed:", E00001);
    expect(store.getState().notifications.items).toEqual([
      expect.objectContaining({
        message: E00001,
        description: E00001,
        tone: "error",
      }),
    ]);
  });
});
