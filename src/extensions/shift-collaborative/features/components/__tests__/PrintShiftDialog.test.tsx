import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";

import { PrintShiftDialog } from "../PrintShiftDialog";

jest.mock("../../lib/printShiftHtml", () => ({
  buildPrintHtml: jest.fn(() => "<html></html>"),
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { buildPrintHtml } = jest.requireMock("../../lib/printShiftHtml") as {
  buildPrintHtml: jest.Mock;
};

const staffs = [
  { id: "staff-1", familyName: "山田", givenName: "太郎" },
  { id: "staff-2", familyName: "鈴木", givenName: "花子" },
  { id: "staff-3", familyName: "佐藤", givenName: "次郎" },
];

const days = [
  dayjs("2026-02-01"),
  dayjs("2026-02-02"),
  dayjs("2026-02-03"),
];

const getEventsForDay = jest.fn(() => []);

const createShiftDataMap = () => new Map();

const defaultProps = {
  open: true,
  onClose: jest.fn(),
  days,
  getEventsForDay,
  staffs,
  shiftDataMap: createShiftDataMap(),
  targetMonth: "2026-02",
};

describe("PrintShiftDialog", () => {
  let printWindowMock: {
    document: { write: jest.Mock; close: jest.Mock };
    print: jest.Mock;
    onload: (() => void) | null;
  };
  let windowOpenSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    printWindowMock = {
      document: { write: jest.fn(), close: jest.fn() },
      print: jest.fn(),
      onload: null,
    };
    windowOpenSpy = jest
      .spyOn(window, "open")
      .mockReturnValue(printWindowMock as unknown as Window);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it("ダイアログを開いた場合、タイトルと各ステップを表示すること", () => {
    render(<PrintShiftDialog {...defaultProps} />);

    expect(screen.getByText("シフト調整表を印刷")).toBeInTheDocument();
    expect(screen.getByText("期間を選択")).toBeInTheDocument();
    expect(screen.getByText("出力スタッフを選択")).toBeInTheDocument();
    expect(screen.getAllByText("印刷する").length).toBeGreaterThan(0);
    expect(screen.getByText("完了")).toBeInTheDocument();
    expect(screen.getByText("オプション")).toBeInTheDocument();
  });

  it("open が false の場合、ダイアログの内容を表示しないこと", () => {
    render(<PrintShiftDialog {...defaultProps} open={false} />);

    expect(screen.queryByText("シフト調整表を印刷")).not.toBeInTheDocument();
  });

  it("初期状態で全スタッフが選択済みとして表示されること", () => {
    render(<PrintShiftDialog {...defaultProps} />);

    expect(screen.getByText("選択済み (3)")).toBeInTheDocument();
    expect(screen.getByText("未選択 (0)")).toBeInTheDocument();
  });

  it("スタッフを選択解除して「戻す」を押下した場合、未選択リストへ移動すること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    const selectedPanel = screen
      .getByText("選択済み (3)")
      .closest("div")!.parentElement as HTMLElement;
    const checkbox = within(selectedPanel).getByRole("checkbox", {
      name: /山田 太郎/,
    });
    await user.click(checkbox);

    const backButton = screen.getByRole("button", { name: "戻す" });
    await user.click(backButton);

    expect(screen.getByText("選択済み (2)")).toBeInTheDocument();
    expect(screen.getByText("未選択 (1)")).toBeInTheDocument();
  });

  it("「すべて戻す」を押下した場合、すべてのスタッフが未選択になること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "すべて戻す" }));

    expect(screen.getByText("選択済み (0)")).toBeInTheDocument();
    expect(screen.getByText("未選択 (3)")).toBeInTheDocument();
  });

  it("「すべて追加」を押下した場合、すべてのスタッフが選択済みに戻ること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "すべて戻す" }));
    await user.click(screen.getByRole("button", { name: "すべて追加" }));

    expect(screen.getByText("選択済み (3)")).toBeInTheDocument();
    expect(screen.getByText("未選択 (0)")).toBeInTheDocument();
  });

  it("印刷するボタンをすべてのスタッフ解除後に押下した場合、無効化されること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "すべて戻す" }));

    expect(screen.getByRole("button", { name: "印刷する" })).toBeDisabled();
  });

  it("開始日・終了日を変更した場合、選択日数の表示が更新されること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    const startInput = screen.getByLabelText("開始日") as HTMLInputElement;
    const endInput = screen.getByLabelText("終了日") as HTMLInputElement;

    await user.clear(startInput);
    await user.type(startInput, "2026-02-02");
    await user.clear(endInput);
    await user.type(endInput, "2026-02-03");

    expect(screen.getByText("(選択: 2日)")).toBeInTheDocument();
  });

  it("配色モードをモノクロへ切り替えられること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    const monochromeButton = screen.getByRole("button", { name: "モノクロ" });
    await user.click(monochromeButton);

    expect(monochromeButton).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "カラー" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("凡例を含める・出力日時を含めるチェックボックスは初期状態でオンであること", () => {
    render(<PrintShiftDialog {...defaultProps} />);

    expect(
      screen.getByRole("checkbox", { name: "凡例を含める" }),
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "出力日時を含める" }),
    ).toBeChecked();
  });

  it("凡例を含めるチェックボックスをオフにできること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    const checkbox = screen.getByRole("checkbox", { name: "凡例を含める" });
    await user.click(checkbox);

    expect(checkbox).not.toBeChecked();
  });

  it("印刷するボタンを押下した場合、buildPrintHtml が呼ばれ印刷ウィンドウへ書き込まれること", async () => {
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "印刷する" }));

    expect(windowOpenSpy).toHaveBeenCalledWith("", "_blank");
    expect(buildPrintHtml).toHaveBeenCalledWith(
      expect.objectContaining({
        targetMonth: "2026-02",
        includeLegend: true,
        includeTimestamp: true,
        colorMode: "color",
      }),
    );
    expect(printWindowMock.document.write).toHaveBeenCalledWith(
      "<html></html>",
    );
    expect(printWindowMock.document.close).toHaveBeenCalled();

    printWindowMock.onload?.();
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(printWindowMock.print).toHaveBeenCalled();
  });

  it("印刷ウィンドウを開けなかった場合、印刷処理を中断すること", async () => {
    windowOpenSpy.mockReturnValue(null);
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "印刷する" }));

    expect(buildPrintHtml).not.toHaveBeenCalled();
  });

  it("閉じるボタンを押下した場合、onClose を呼ぶこと", async () => {
    const onClose = jest.fn();
    const user = userEvent.setup({ delay: null });
    render(<PrintShiftDialog {...defaultProps} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "閉じる" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
