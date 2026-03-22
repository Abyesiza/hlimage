"use client";

import { motion, type HTMLMotionProps } from "motion/react";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: "primary" | "outline" | "ghost";
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "outline",
  loading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "relative uppercase text-xs tracking-[0.15em] font-medium py-3 px-6 transition-colors duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed";

  const variants: Record<string, string> = {
    primary: "bg-white text-black hover:bg-gray-200",
    outline:
      "bg-transparent text-white border border-[var(--border)] hover:border-white hover:bg-white hover:text-black",
    ghost:
      "bg-transparent text-[var(--muted)] hover:text-white",
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.01 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <svg
            className="animate-spin h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          {children}
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}
