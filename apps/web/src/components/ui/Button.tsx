import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "solid" | "outline" | "mark" | "outline-light";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-paper hover:bg-deep",
  outline: "border border-ink/70 text-ink hover:bg-ink hover:text-paper",
  mark: "bg-mark text-ink hover:bg-white",
  "outline-light": "border border-paper/60 text-paper hover:bg-paper hover:text-ink",
};

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
}

export function Button({ href, children, variant = "solid", external, className = "" }: ButtonProps) {
  const cls = `inline-flex min-h-12 items-center justify-center rounded-md px-6 py-3 text-[0.95rem] font-semibold transition-colors ${variants[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
