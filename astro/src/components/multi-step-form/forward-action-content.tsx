import type { ReactNode } from "react";

export function ForwardActionContent({
  children,
  pending = false,
}: {
  children: ReactNode;
  pending?: boolean;
}) {
  return (
    <>
      <span className="flex-1 text-left">{children}</span>
      {pending ? (
        <svg
          aria-hidden="true"
          className="size-5 shrink-0 motion-safe:animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9" opacity="0.25" />
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="size-5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12h16m-6-6 6 6-6 6" />
        </svg>
      )}
    </>
  );
}
