import { useAppDispatchV2 } from "@app/hooks";
import { AppConfigContext } from "@entities/app-config/model/AppConfigContext";
import { useSaveAppConfigSection } from "@features/admin/configManagement/lib/useSaveAppConfigSection";
import { act, renderHook } from "@testing-library/react";
import React from "react";

import { E14001, S14001, S14002 } from "@/errors";

jest.mock("@app/hooks", () => ({
  useAppDispatchV2: jest.fn(),
}));

describe("useSaveAppConfigSection", () => {
  const dispatch = jest.fn();
  const saveConfig = jest.fn();
  const fetchConfig = jest.fn();

  const renderSaveHook = (configId: string | null) => {
    const contextValue = {
      getConfigId: jest.fn().mockReturnValue(configId),
      saveConfig,
      fetchConfig,
    } as unknown as React.ContextType<typeof AppConfigContext>;

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AppConfigContext.Provider value={contextValue}>
        {children}
      </AppConfigContext.Provider>
    );

    return renderHook(() => useSaveAppConfigSection(), { wrapper });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAppDispatchV2 as jest.Mock).mockReturnValue(dispatch);
    saveConfig.mockResolvedValue(undefined);
    fetchConfig.mockResolvedValue(undefined);
  });

  it("設定IDがない場合、default名を付けて作成し成功通知後に再取得すること", async () => {
    const { result } = renderSaveHook(null);

    await act(async () => {
      await result.current({ officeMode: true });
    });

    expect(saveConfig).toHaveBeenCalledWith({
      name: "default",
      officeMode: true,
    });
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          tone: "success",
          message: S14001,
        }),
      }),
    );
    expect(fetchConfig).toHaveBeenCalledTimes(1);
  });

  it("設定IDがある場合、IDを付けて更新し成功通知後に再取得すること", async () => {
    const { result } = renderSaveHook("config-1");

    await act(async () => {
      await result.current({ officeMode: false });
    });

    expect(saveConfig).toHaveBeenCalledWith({
      id: "config-1",
      officeMode: false,
    });
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          tone: "success",
          message: S14002,
        }),
      }),
    );
    expect(fetchConfig).toHaveBeenCalledTimes(1);
  });

  it("バリデーションが失敗した場合、無効時処理だけを実行して保存しないこと", async () => {
    const validate = jest.fn().mockReturnValue(false);
    const onInvalid = jest.fn();
    const { result } = renderSaveHook("config-1");

    await act(async () => {
      await result.current(
        { officeMode: true },
        { validate, onInvalid },
      );
    });

    expect(validate).toHaveBeenCalledTimes(1);
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(saveConfig).not.toHaveBeenCalled();
    expect(fetchConfig).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("保存に失敗した場合、エラー通知を行い再取得しないこと", async () => {
    saveConfig.mockRejectedValue(new Error("save failed"));
    const { result } = renderSaveHook("config-1");

    await act(async () => {
      await result.current({ officeMode: true });
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          tone: "error",
          message: E14001,
        }),
      }),
    );
    expect(fetchConfig).not.toHaveBeenCalled();
  });
});
