/*
 * Đường dẫn file: client/src/components/ui/input.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Thêm variants và sizes
 * - Improved focus states
 * - Error state styling
 */
import * as React from "react";
import { cn } from "../../lib/utils";

const Input = React.forwardRef(({
  className,
  type = "text",
  variant = "default",
  error = false,
  icon: Icon,
  iconPosition = "left",
  ...props
}, ref) => {
  const variants = {
    default: cn(
      "border-gray-300 dark:border-gray-600",
      "focus:ring-blue-500 focus:border-blue-500",
      "dark:focus:ring-blue-400 dark:focus:border-blue-400"
    ),
    filled: cn(
      "bg-gray-100 dark:bg-gray-700 border-transparent",
      "focus:bg-white dark:focus:bg-gray-800",
      "focus:ring-blue-500 focus:border-blue-500"
    ),
    flushed: cn(
      "border-0 border-b-2 rounded-none px-0",
      "border-gray-300 dark:border-gray-600",
      "focus:ring-0 focus:border-blue-500"
    ),
  };

  const errorStyles = error
    ? "border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50 dark:bg-red-900/10"
    : "";

  const inputElement = (
    <input
      type={type}
      className={cn(
        // Base styles
        "flex w-full rounded-lg border bg-white dark:bg-gray-800",
        "px-4 py-2.5 text-sm",
        "text-gray-900 dark:text-white",
        "placeholder:text-gray-400 dark:placeholder:text-gray-500",
        "transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-0",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-900",
        // File input styles
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        // Variant styles
        variants[variant],
        // Error styles
        errorStyles,
        // Icon padding
        Icon && iconPosition === "left" && "pl-10",
        Icon && iconPosition === "right" && "pr-10",
        className
      )}
      ref={ref}
      {...props}
    />
  );

  if (Icon) {
    return (
      <div className="relative">
        <div className={cn(
          "absolute top-1/2 -translate-y-1/2 text-gray-400",
          iconPosition === "left" ? "left-3" : "right-3"
        )}>
          <Icon className="w-5 h-5" />
        </div>
        {inputElement}
      </div>
    );
  }

  return inputElement;
});

Input.displayName = "Input";

export { Input };
