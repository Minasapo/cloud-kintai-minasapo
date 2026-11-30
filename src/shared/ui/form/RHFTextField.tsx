import { designTokenVar } from "@shared/designSystem";
import type {
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { useId } from "react";
import type {
  ControllerRenderProps,
  FieldValues,
  Path,
  UseControllerProps,
} from "react-hook-form";
import { Controller } from "react-hook-form";

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "size"
>;

type NativeTextAreaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur"
>;

type RHFTextFieldProps<TFieldValues extends FieldValues> = {
  name: Path<TFieldValues>;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  size?: "small" | "medium";
  multiline?: boolean;
  minRows?: number;
  sx?: CSSProperties;
  inputProps?: NativeInputProps;
} & UseControllerProps<TFieldValues> &
  Omit<
    NativeInputProps & NativeTextAreaProps,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur"
  >;

const inputBaseClassName =
  "w-full rounded-[var(--rhf-input-radius)] border bg-[var(--rhf-input-surface)] text-[color:var(--rhf-input-text)] outline-none transition disabled:cursor-not-allowed disabled:bg-[var(--rhf-disabled-surface)] disabled:text-[color:var(--rhf-disabled-text)]";

const inputSizeClassName = {
  small: "min-h-9 px-3 py-2 text-sm leading-5",
  medium: "min-h-10 px-3 py-2.5 text-base leading-6",
} as const;

const formControlVars: CSSProperties & Record<`--${string}`, string> = {
  "--rhf-input-radius": designTokenVar("radius.md", "4px"),
  "--rhf-input-surface": designTokenVar(
    "component.formControl.surface",
    "#FFFFFF",
  ),
  "--rhf-input-text": designTokenVar(
    "component.formControl.textColor",
    "#1E2A25",
  ),
  "--rhf-input-border": designTokenVar(
    "component.formControl.borderColor",
    "#C3CFC7",
  ),
  "--rhf-input-hover-border": designTokenVar(
    "component.formControl.hoverBorderColor",
    "#A0B1A7",
  ),
  "--rhf-input-focus-border": designTokenVar(
    "component.formControl.focusBorderColor",
    "#44C3D2",
  ),
  "--rhf-input-focus-ring": designTokenVar(
    "component.formControl.focusRingColor",
    "rgba(68, 195, 210, 0.25)",
  ),
  "--rhf-disabled-surface": designTokenVar(
    "component.formControl.disabledSurface",
    "#EDF1EF",
  ),
  "--rhf-disabled-text": designTokenVar(
    "component.formControl.disabledTextColor",
    "#7D9288",
  ),
  "--rhf-error-border": designTokenVar(
    "component.formControl.errorBorderColor",
    "#D7443E",
  ),
  "--rhf-error-ring": designTokenVar(
    "component.formControl.errorRingColor",
    "rgba(215, 68, 62, 0.2)",
  ),
};

const RHFTextField = <TFieldValues extends FieldValues>({
  name,
  control,
  rules,
  shouldUnregister,
  defaultValue,
  label,
  helperText,
  error,
  fullWidth = false,
  size = "medium",
  multiline = false,
  minRows,
  sx,
  inputProps,
  className,
  style,
  required,
  disabled,
  type,
  ...rest
}: RHFTextFieldProps<TFieldValues>) => {
  const inputId = useId();
  const containerStyle = { ...sx, ...style };

  const renderInput = (
    field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>,
    errorMessage?: string,
  ) => {
    const hasError = Boolean(errorMessage) || Boolean(error);
    const inputClassName = [
      inputBaseClassName,
      inputSizeClassName[size],
      hasError
        ? "border-[var(--rhf-error-border)] focus:border-[var(--rhf-error-border)] focus:ring-2 focus:ring-[var(--rhf-error-ring)]"
        : "border-[var(--rhf-input-border)] hover:border-[var(--rhf-input-hover-border)] focus:border-[var(--rhf-input-focus-border)] focus:ring-2 focus:ring-[var(--rhf-input-focus-ring)]",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <>
        {multiline ? (
          <textarea
            {...rest}
            id={inputId}
            name={field.name}
            value={
              (field.value as string | number | readonly string[] | undefined) ??
              ""
            }
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            rows={minRows}
            disabled={disabled}
            required={required}
            className={inputClassName}
          />
        ) : (
          <input
            {...rest}
            {...inputProps}
            id={inputId}
            name={field.name}
            value={
              (field.value as string | number | readonly string[] | undefined) ??
              ""
            }
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={disabled}
            required={required}
            type={type}
            className={inputClassName}
          />
        )}

        {(errorMessage ?? helperText) ? (
          <p
            className={`m-0 text-xs leading-5 ${hasError ? "text-[color:var(--rhf-error-border)]" : "text-[color:var(--rhf-disabled-text)]"}`}
          >
            {errorMessage ?? helperText}
          </p>
        ) : null}
      </>
    );
  };

  return (
    <div
      className={[fullWidth ? "w-full" : "", "space-y-1"].filter(Boolean).join(" ")}
      style={{ ...formControlVars, ...containerStyle }}
    >
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[color:var(--rhf-input-text)]"
        >
          {label}
          {required ? <span className="ml-1 text-[color:var(--rhf-error-border)]">*</span> : null}
        </label>
      ) : null}
      <Controller
        name={name}
        control={control}
        rules={rules}
        shouldUnregister={shouldUnregister}
        defaultValue={defaultValue}
        render={({ field, fieldState }) =>
          renderInput(field, fieldState.error?.message)
        }
      />
    </div>
  );
};

export default RHFTextField;
