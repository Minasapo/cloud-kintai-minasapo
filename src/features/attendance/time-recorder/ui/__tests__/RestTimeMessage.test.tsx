import { renderWithProviders } from "@shared/test-utils";
import { screen } from "@testing-library/react";
import dayjs from "dayjs";

import { RestTimeMessage } from "../RestTimeMessage";

describe("RestTimeMessage", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("AppConfig で設定された昼休憩時間を表示する", () => {
    renderWithProviders(<RestTimeMessage />, {
      appConfigContext: {
        getLunchRestStartTime: () =>
          dayjs().hour(11).minute(30).second(0).millisecond(0),
        getLunchRestEndTime: () =>
          dayjs().hour(12).minute(45).second(0).millisecond(0),
      },
    });

    expect(screen.getByTestId("rest-time-message-autostamp")).toHaveTextContent(
      "退勤打刻時に11:30〜12:45の昼休憩が自動追加されます。",
    );
    expect(screen.getByTestId("rest-time-message-support")).toHaveTextContent(
      "修正する際は、変更リクエストまたは管理者へ問い合わせてください。",
    );
  });

  it("昼休憩がデフォルト設定の場合でも文言を表示する", () => {
    renderWithProviders(<RestTimeMessage />);

    expect(screen.getByTestId("rest-time-message-autostamp")).toHaveTextContent(
      "退勤打刻時に12:00〜13:00の昼休憩が自動追加されます。",
    );
  });

  it("昼休憩時刻が不正な場合はデフォルト値で表示する", () => {
    renderWithProviders(<RestTimeMessage />, {
      appConfigContext: {
        getLunchRestStartTime: () => dayjs(""),
        getLunchRestEndTime: () => dayjs(""),
      },
    });

    expect(screen.getByTestId("rest-time-message-autostamp")).toHaveTextContent(
      "退勤打刻時に12:00〜13:00の昼休憩が自動追加されます。",
    );
  });
});
