const actionClassName =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full py-2 text-center text-base font-bold transition-colors enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light";

export const primaryFormActionClassName = `${actionClassName} bg-brand-light text-brand-blue enabled:hover:bg-white`;

export const secondaryFormActionClassName = `${actionClassName} border border-input-border text-white enabled:hover:bg-surface`;
