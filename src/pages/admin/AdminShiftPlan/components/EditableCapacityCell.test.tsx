import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import EditableCapacityCell from "./EditableCapacityCell";

const renderCell = (value = "") => {
  const onCommit = jest.fn();
  const onTabNextDay = jest.fn();
  render(
    <EditableCapacityCell
      value={value}
      labelText="月"
      labelColor="black"
      onCommit={onCommit}
      onTabNextDay={onTabNextDay}
    />,
  );
  return { onCommit, onTabNextDay };
};

describe("EditableCapacityCell", () => {
  it("未入力の場合、プレースホルダーを表示して編集できること", async () => {
    const user = userEvent.setup();
    renderCell();
    expect(screen.getByRole("button", { name: "入力" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "入力" }));
    expect(screen.getByRole("spinbutton")).toHaveFocus();
  });

  it("Enterで値を正規化してコミットすること", async () => {
    const user = userEvent.setup();
    const { onCommit } = renderCell("2");
    await user.click(screen.getByRole("button", { name: "2" }));
    const input = screen.getByRole("spinbutton");
    await user.clear(input);
    await user.type(input, "-3.8");
    await user.keyboard("{Enter}");
    expect(onCommit).toHaveBeenCalledWith("0");
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("Tabでコミットして次の日へのコールバックを呼ぶこと", async () => {
    const user = userEvent.setup();
    const { onCommit, onTabNextDay } = renderCell("4");
    await user.click(screen.getByRole("button", { name: "4" }));
    await user.keyboard("{Tab}");
    expect(onCommit).toHaveBeenCalledWith("4");
    expect(onTabNextDay).toHaveBeenCalledTimes(1);
  });

  it("Escapeで編集をキャンセルし、コミットしないこと", async () => {
    const user = userEvent.setup();
    const { onCommit } = renderCell("5");
    await user.click(screen.getByRole("button", { name: "5" }));
    const input = screen.getByRole("spinbutton");
    await user.clear(input);
    await user.type(input, "9");
    await user.keyboard("{Escape}");
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "5" })).toBeInTheDocument();
  });

  it("フォーカスを外した場合、入力値をコミットすること", async () => {
    const user = userEvent.setup();
    const { onCommit } = renderCell();
    await user.click(screen.getByRole("button", { name: "入力" }));
    await user.type(screen.getByRole("spinbutton"), "7");
    await user.click(screen.getByText("月"));
    expect(onCommit).toHaveBeenCalledWith("7");
  });
});
