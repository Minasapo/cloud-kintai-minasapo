import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import RegisterSummaryAttendanceErrorCountCard from "../RegisterSummaryAttendanceErrorCountCard";

describe("RegisterSummaryAttendanceErrorCountCard", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    { count: null, label: "--", ariaLabel: "未集計" },
    { count: 0, label: "0件", ariaLabel: "0件" },
    { count: 3, label: "3件", ariaLabel: "3件" },
  ])("件数が$countの場合、$labelと適切なリンク名を表示すること", ({ count, label, ariaLabel }) => {
    render(
      <MemoryRouter>
        <RegisterSummaryAttendanceErrorCountCard
          attendanceErrorCount={count}
          hasAttendanceError={count !== null && count > 0}
          to="/attendance/list"
        />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("register-dashboard-attendance-error-count")).toHaveTextContent(label);
    expect(screen.getByRole("link")).toHaveAccessibleName(
      `打刻エラー件数 ${ariaLabel}。勤怠一覧を開く`,
    );
    const help = screen.queryByText("未集計：スタッフ情報・勤怠データの取得状況を確認してください。");
    if (count === null) {
      expect(help).toBeInTheDocument();
    } else {
      expect(help).not.toBeInTheDocument();
    }
  });
});
