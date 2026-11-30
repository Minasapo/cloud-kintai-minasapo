import type { AttendanceEditInputs } from "@features/attendance/edit/model/common";
import PaidHolidayFlagInputDesktop from "@features/attendance/edit/ui/PaidHolidayFlagInputDesktop";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form";

const mockFieldOnChange = jest.fn();
let mockFieldValue = false;

jest.mock("react-hook-form", () => ({
  Controller: ({
    render,
  }: {
    render: (params: {
      field: { value: boolean; onChange: jest.Mock };
    }) => ReactElement;
  }) =>
    render({
      field: {
        value: mockFieldValue,
        onChange: mockFieldOnChange,
      },
    }),
}));

describe("PaidHolidayFlagInputDesktop", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFieldValue = false;
  });

  test("control または setValue が未指定の場合は何も描画しないこと", () => {
    const { container } = render(
      <PaidHolidayFlagInputDesktop
        control={undefined as never}
        setValue={jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  test("ON時に有給の自動設定(勤務時間・休憩時間・タグ)を反映すること", () => {
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;
    const getValues = ((name: keyof AttendanceEditInputs) => {
      if (name === "remarkTags") return [];
      if (name === "specialHolidayFlag") return true;
      return null;
    }) as unknown as UseFormGetValues<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        workDate="2024-05-10"
        setPaidHolidayTimes
        getValues={getValues}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(mockFieldOnChange).toHaveBeenCalledWith(true);
    expect(setValue).toHaveBeenCalledWith("paidHolidayFlag", true);
    expect(setValue).toHaveBeenCalledWith(
      "startTime",
      expect.any(String),
    );
    expect(setValue).toHaveBeenCalledWith("endTime", expect.any(String));
    expect(setValue).toHaveBeenCalledWith(
      "rests",
      expect.arrayContaining([
        expect.objectContaining({
          startTime: expect.any(String),
          endTime: expect.any(String),
        }),
      ]),
    );
    expect(setValue).toHaveBeenCalledWith("specialHolidayFlag", false);
    expect(setValue).toHaveBeenCalledWith(
      "remarkTags",
      expect.arrayContaining(["有給休暇"]),
    );
  });

  test("restReplace が指定されている場合は setValue の代わりに restReplace を使うこと", () => {
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;
    const restReplace = jest.fn();
    const getValues = ((name: keyof AttendanceEditInputs) =>
      name === "remarkTags" ? [] : null) as unknown as UseFormGetValues<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        workDate="2024-05-10"
        setPaidHolidayTimes
        getValues={getValues}
        restReplace={restReplace}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(restReplace).toHaveBeenCalledTimes(1);
    expect(setValue).not.toHaveBeenCalledWith(
      "rests",
      expect.anything(),
    );
  });

  test("OFF時にチェックを外した場合は勤務時間の自動設定を行わないこと", () => {
    mockFieldValue = true;
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        workDate="2024-05-10"
        setPaidHolidayTimes
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(mockFieldOnChange).toHaveBeenCalledWith(false);
    expect(setValue).toHaveBeenCalledWith("paidHolidayFlag", false);
    expect(setValue).not.toHaveBeenCalledWith("startTime", expect.anything());
    expect(setValue).not.toHaveBeenCalledWith("rests", expect.anything());
  });

  test("setPaidHolidayTimes が false の場合は勤務時間の自動設定を行わないこと", () => {
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        workDate="2024-05-10"
        setPaidHolidayTimes={false}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(setValue).toHaveBeenCalledWith("paidHolidayFlag", true);
    expect(setValue).not.toHaveBeenCalledWith("startTime", expect.anything());
  });

  test("workDate が未指定の場合は勤務時間の自動設定を行わないこと", () => {
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        setPaidHolidayTimes
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(setValue).toHaveBeenCalledWith("paidHolidayFlag", true);
    expect(setValue).not.toHaveBeenCalledWith("startTime", expect.anything());
  });

  test("getValues が未指定でもエラーにならず有給タグの付与処理をスキップすること", () => {
    const setValue = jest.fn() as unknown as UseFormSetValue<AttendanceEditInputs>;

    render(
      <PaidHolidayFlagInputDesktop
        control={{} as never}
        setValue={setValue}
        workDate="2024-05-10"
        setPaidHolidayTimes
      />,
    );

    expect(() => fireEvent.click(screen.getByRole("checkbox"))).not.toThrow();
    expect(setValue).toHaveBeenCalledWith("paidHolidayFlag", true);
    expect(setValue).not.toHaveBeenCalledWith("remarkTags", expect.anything());
  });
});
