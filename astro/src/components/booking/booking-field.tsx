import type { ComponentProps, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

const controlClassName =
  "block min-h-12 w-full min-w-0 rounded-xl border border-input-border bg-surface px-4 py-2 text-base text-white placeholder:text-muted-foreground scheme-dark aria-invalid:border-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light";

interface FieldProps {
  registration: UseFormRegisterReturn;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  description?: string;
  error?: string;
  invalid?: boolean;
}

function Field({
  registration: { name },
  label,
  required,
  optionalLabel,
  description,
  error,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
        {required && (
          <span aria-hidden="true" className="text-brand-red">
            {" "}
            *
          </span>
        )}
        {optionalLabel && (
          <span className="font-normal text-muted-foreground">
            {` (${optionalLabel})`}
          </span>
        )}
      </label>
      {description && (
        <p id={`${name}-description`} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {children}
      {error && (
        <p id={`${name}-error`} className="text-sm text-brand-red">
          {error}
        </p>
      )}
    </div>
  );
}

function controlProps(
  { registration, required, description, error, invalid }: FieldProps,
  className = controlClassName,
) {
  const { name } = registration;
  const describedBy = [
    description && `${name}-description`,
    error && `${name}-error`,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    ...registration,
    id: name,
    className,
    "aria-required": required,
    "aria-invalid": invalid,
    "aria-describedby": describedBy || undefined,
  };
}

export function BookingInput({
  type,
  placeholder,
  min,
  autoComplete,
  inputMode,
  empty,
  ...field
}: FieldProps &
  Pick<
    ComponentProps<"input">,
    "type" | "placeholder" | "min" | "autoComplete" | "inputMode"
  > & { empty?: boolean }) {
  const picker = type === "date" || type === "time";

  return (
    <Field {...field}>
      <input
        type={type}
        placeholder={placeholder}
        min={min}
        autoComplete={autoComplete}
        inputMode={inputMode}
        data-booking-picker={picker ? type : undefined}
        data-empty={picker && empty ? "true" : undefined}
        {...controlProps(
          field,
          `${controlClassName} data-empty:text-muted-foreground`,
        )}
      />
    </Field>
  );
}

export function BookingSelect({
  children,
  ...field
}: FieldProps & { children: ReactNode }) {
  return (
    <Field {...field}>
      <div className="relative">
        <select
          {...controlProps(
            field,
            `${controlClassName} appearance-none pe-10 has-[option[value='']:checked]:text-muted-foreground [&>option:not([value=''])]:text-white forced-colors:appearance-auto`,
          )}
        >
          {children}
        </select>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground forced-colors:hidden"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </Field>
  );
}

export function BookingTextarea({
  rows,
  placeholder,
  ...field
}: FieldProps & Pick<ComponentProps<"textarea">, "rows" | "placeholder">) {
  return (
    <Field {...field}>
      <textarea
        rows={rows}
        placeholder={placeholder}
        {...controlProps(field)}
      />
    </Field>
  );
}
