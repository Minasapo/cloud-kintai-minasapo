import type { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import AttendanceEditProvider, {
  AttendanceEditContext,
} from "@features/attendance/edit/model/AttendanceEditProvider";
import { type AttendanceEditInputs } from "@features/attendance/edit/model/common";
import type { AttendanceChangeRequest } from "@shared/api/graphql/types";
import { render, screen } from "@testing-library/react";
import React, { type ReactElement } from "react";
import type {
  Control,
  UseFormGetValues,
  UseFormHandleSubmit,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { MemoryRouter } from "react-router-dom";

// react-hook-formのuseFormState/Controllerを軽量モック
jest.mock("react-hook-form", () => ({
  useFormState: () => ({ errors: {} }),
  Controller: ({
    render,
  }: {
    render: (params: {
      field: Record<string, unknown>;
      fieldState: Record<string, unknown>;
      formState: Record<string, unknown>;
    }) => ReactElement;
  }) => render({ field: {}, fieldState: {}, formState: {} }),
}));
jest.mock("@entities/app-config/model/useAppConfig", () => () => ({
  getStartTime: () => undefined,
}));
jest.mock("@entities/operation-log/model/useOperationLog", () => () => ({
  create: jest.fn(),
}));

describe("AttendanceEditForm 検証・変更申請エラーパス", () => {
  const renderWithContext = async (
    ctx: Partial<React.ContextType<typeof AttendanceEditContext>>,
  ) => {
    const watchMock = (arg: unknown) => {
      if (typeof arg === "string") return [];
      if (typeof arg === "function") return () => {};
      return undefined;
    };

    const value: React.ContextType<typeof AttendanceEditContext> = {
      workDate: null,
      attendance: null,
      staff: { cognitoUserId: "staff-id" } as StaffType,
      onSubmit: async () => {},
      isDirty: false,
      isValid: false,
      isSubmitting: false,
      errorMessages: [],
      restFields: [],
      changeRequests: [],
      readOnly: false,
      isOnBreak: false,
      register: jest.fn() as unknown as UseFormRegister<AttendanceEditInputs>,
      control: {} as unknown as Control<AttendanceEditInputs>,
      setValue: jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>,
      getValues: ((name: keyof AttendanceEditInputs) =>
        name === "remarkTags"
          ? []
          : null) as unknown as UseFormGetValues<AttendanceEditInputs>,
      watch: watchMock as unknown as UseFormWatch<AttendanceEditInputs>,
      handleSubmit:
        jest.fn() as unknown as UseFormHandleSubmit<AttendanceEditInputs>,
      hourlyPaidHolidayTimeFields: [],
      hourlyPaidHolidayTimeAppend: () => {},
      hourlyPaidHolidayTimeRemove: () => {},
      hourlyPaidHolidayTimeUpdate: () => {},
      hourlyPaidHolidayTimeReplace: () => {},
      hourlyPaidHolidayEnabled: false,
      ...ctx,
    };

    const { AttendanceEditForm } = await import("../AttendanceEditForm");
    return render(
      <MemoryRouter>
        <AttendanceEditProvider value={value}>
          <AttendanceEditForm />
        </AttendanceEditProvider>
      </MemoryRouter>,
    );
  };

  test("バリデーションエラーがある場合、デスクトップ表示にエラーメッセージ一覧を表示すること", async () => {
    await renderWithContext({
      errorMessages: ["開始時間は終了時間より前にしてください"],
    });

    const desktopEditor = screen.getByTestId("attendance-desktop-editor");
    expect(desktopEditor).toHaveTextContent(
      "開始時間は終了時間より前にしてください",
    );
  });

  test("submitErrorMessage が設定されている場合、送信エラーを表示すること", async () => {
    await renderWithContext({
      submitErrorMessage: "更新に失敗しました。もう一度お試しください。",
    });

    expect(
      screen.getByText("更新に失敗しました。もう一度お試しください。"),
    ).toBeInTheDocument();
  });

  test("changeRequests が存在する場合、変更申請中メッセージを表示し操作ボタンを無効化すること", async () => {
    await renderWithContext({
      isDirty: true,
      isValid: true,
      isSubmitting: false,
      changeRequests: [{} as unknown as AttendanceChangeRequest],
    });

    expect(
      screen.getAllByText(
        "変更リクエスト申請中です。承認されるまで新しい申請はできません。",
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.getByTestId("attendance-submit-button")).toBeDisabled();
  });

  test("changeRequests が空の場合、変更申請中メッセージを表示しないこと", async () => {
    await renderWithContext({
      changeRequests: [],
    });

    expect(
      screen.queryAllByText(
        "変更リクエスト申請中です。承認されるまで新しい申請はできません。",
      ),
    ).toHaveLength(0);
  });

  test("errorMessages が空の場合、エラーサマリーを表示しないこと", async () => {
    await renderWithContext({
      errorMessages: [],
      submitErrorMessage: undefined,
    });

    expect(screen.queryByText("入力内容に誤りがあります。")).not.toBeInTheDocument();
  });
});
