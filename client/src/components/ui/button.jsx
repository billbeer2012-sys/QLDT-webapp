/*
 * Đường dẫn file: client/src/components/ui/button.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Tạo Button component với multiple variants
 * - Thêm gradient backgrounds
 * - Thêm hover animations và focus states
 */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

const buttonVariants = {
  // Primary - Gradient blue
  primary: cn(
    "bg-gradient-to-r from-blue-600 to-blue-700",
    "hover:from-blue-700 hover:to-blue-800",
    "text-white shadow-md hover:shadow-lg",
    "border border-blue-700"
  ),
  // Secondary - Gray
  secondary: cn(
    "bg-gray-100 dark:bg-gray-700",
    "hover:bg-gray-200 dark:hover:bg-gray-600",
    "text-gray-800 dark:text-gray-100",
    "border border-gray-200 dark:border-gray-600"
  ),
  // Ghost - Transparent
  ghost: cn(
    "bg-transparent",
    "hover:bg-gray-100 dark:hover:bg-gray-700",
    "text-gray-600 dark:text-gray-300"
  ),
  // Outline - Border only
  outline: cn(
    "bg-transparent",
    "border-2 border-blue-600 dark:border-blue-500",
    "text-blue-600 dark:text-blue-400",
    "hover:bg-blue-50 dark:hover:bg-blue-900/20"
  ),
  // Danger - Red gradient
  danger: cn(
    "bg-gradient-to-r from-red-500 to-red-600",
    "hover:from-red-600 hover:to-red-700",
    "text-white shadow-md hover:shadow-lg",
    "border border-red-600"
  ),
  // Success - Green gradient
  success: cn(
    "bg-gradient-to-r from-emerald-500 to-emerald-600",
    "hover:from-emerald-600 hover:to-emerald-700",
    "text-white shadow-md hover:shadow-lg",
    "border border-emerald-600"
  ),
  // Warning - Amber gradient
  warning: cn(
    "bg-gradient-to-r from-amber-500 to-amber-600",
    "hover:from-amber-600 hover:to-amber-700",
    "text-white shadow-md hover:shadow-lg",
    "border border-amber-600"
  ),
  // Link - Text only
  link: cn(
    "bg-transparent",
    "text-blue-600 dark:text-blue-400",
    "hover:text-blue-700 dark:hover:text-blue-300",
    "underline-offset-4 hover:underline"
  ),
};

const sizeVariants = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
  icon: "h-10 w-10",
  "icon-sm": "h-8 w-8",
  "icon-lg": "h-12 w-12",
};

const Button = React.forwardRef(({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  ...props
}, ref) => {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(
        // Base styles
        "inline-flex items-center justify-center font-medium",
        "rounded-lg transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
        "active:scale-[0.98]",
        // Variant styles
        buttonVariants[variant],
        // Size styles
        sizeVariants[size],
        className
      )}
      ref={ref}
      {...props}
    />
  );
});

Button.displayName = "Button";

export { Button, buttonVariants };
