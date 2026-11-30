import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";

import RHFTextField from "../RHFTextField";

type FormValues = {
  name: string;
};

const TextFieldFixture = ({ disabled = false }: { disabled?: boolean }) => {
  const { control } = useForm<FormValues>({
    defaultValues: { name: "" },
  });

  return (
    <RHFTextField
      name="name"
      control={control}
      label="氏名"
      disabled={disabled}
      fullWidth
    />
  );
};

describe("RHFTextField", () => {
  it("フォームトークンを使用しながら値を入力できること", async () => {
    const user = userEvent.setup();
    const { container } = render(<TextFieldFixture />);
    const input = screen.getByRole("textbox", { name: "氏名" });

    await user.type(input, "山田 太郎");

    expect(input).toHaveValue("山田 太郎");
    expect(input).toHaveClass("border-[var(--rhf-input-border)]");
    expect(container.firstElementChild).toHaveStyle(
      "--rhf-input-border: var(--ds-component-form-control-border-color, #C3CFC7)",
    );
  });

  it("無効の場合は入力できないこと", () => {
    render(<TextFieldFixture disabled />);

    expect(screen.getByRole("textbox", { name: "氏名" })).toBeDisabled();
  });
});