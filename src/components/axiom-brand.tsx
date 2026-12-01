export function AxiomLogo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[rgba(229,229,229,0.2)] bg-[#1f1f1f]">
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 15L10 4L16 15"
            stroke="#ededed"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="12" r="2" fill="#6b62f2" />
        </svg>
      </span>
      <span className="font-[family-name:var(--font-geist)] text-sm font-medium uppercase tracking-[0.08em] text-[#ededed]">
        AXIOM
      </span>
    </span>
  );
}

export function MemberAvatar({
  initials,
  name,
  size = "sm",
}: {
  initials: string;
  name: string;
  size?: "xs" | "sm" | "md";
}) {
  const sizeClass =
    size === "xs"
      ? "h-5 w-5 text-[10px]"
      : size === "md"
        ? "h-7 w-7 text-xs"
        : "h-6 w-6 text-[11px]";

  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[rgba(229,229,229,0.18)] bg-[#1f1f1f] font-[family-name:var(--font-geist)] font-medium text-[#ededed] ${sizeClass}`}
    >
      {initials}
    </span>
  );
}
