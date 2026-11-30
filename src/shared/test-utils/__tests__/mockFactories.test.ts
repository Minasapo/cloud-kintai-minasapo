import { FALLBACK_DERIVED } from "@entities/app-config/model/AppConfigContext";

import {
  createMockAppConfig,
  createMockAttendance,
  createMockUser,
} from "../mockFactories";

describe("mockFactories", () => {
  it("createMockAppConfigは必須の派生設定を生成し、指定値をgetterにも反映すること", () => {
    const appConfig = createMockAppConfig({
      derived: {
        ...FALLBACK_DERIVED,
        configId: "custom-config-id",
        officeMode: true,
      },
    });

    expect(appConfig.derived).toMatchObject({
      configId: "custom-config-id",
      officeMode: true,
      standardWorkHours: 8,
    });
    expect(appConfig.getConfigId()).toBe("custom-config-id");
    expect(appConfig.getOfficeMode()).toBe(true);
    expect(appConfig.getStandardWorkHours()).toBe(8);
  });

  it("createMockUserは必須フィールドを生成し、指定値で上書きすること", () => {
    const user = createMockUser({
      id: "custom-user-id",
      givenName: "花子",
      emailVerified: false,
    });

    expect(user).toMatchObject({
      id: "custom-user-id",
      givenName: "花子",
      familyName: "テスト",
      mailAddress: "test.taro@example.com",
      emailVerified: false,
    });
  });

  it("createMockAttendanceは必須フィールドを生成し、配列を含む指定値で上書きすること", () => {
    const rests = [
      {
        __typename: "Rest" as const,
        startTime: "10:00",
        endTime: "10:15",
      },
    ];
    const attendance = createMockAttendance({
      id: "custom-attendance-id",
      workDate: "20240819",
      startTime: null,
      rests,
    });

    expect(attendance).toMatchObject({
      __typename: "Attendance",
      id: "custom-attendance-id",
      staffId: "mock-staff-id",
      staffWorkDateKey: "mock-staff-id#20240101",
      workDate: "20240819",
      startTime: null,
      endTime: "18:00",
      revision: 1,
    });
    expect(attendance.rests).toBe(rests);
  });
});
