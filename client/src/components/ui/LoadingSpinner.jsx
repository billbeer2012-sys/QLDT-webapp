/*
 * Đường dẫn file: client/src/components/ui/LoadingSpinner.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Thêm variants và sizes
 * - Cải thiện visual appearance
 * - Thêm optional text
 */
import React from 'react';
import { cn } from '../../lib/utils';

const sizeClasses = {
  xs: 'w-4 h-4 border-2',
  sm: 'w-6 h-6 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
  xl: 'w-16 h-16 border-4',
};

const colorClasses = {
  primary: 'border-gray-200 dark:border-gray-700 border-t-blue-600 dark:border-t-blue-400',
  white: 'border-white/30 border-t-white',
  dark: 'border-gray-300 border-t-gray-800',
  success: 'border-gray-200 dark:border-gray-700 border-t-emerald-500',
  danger: 'border-gray-200 dark:border-gray-700 border-t-red-500',
};

const LoadingSpinner = ({
  size = 'md',
  color = 'primary',
  className = '',
  text,
  fullScreen = false,
  overlay = false,
}) => {
  const spinnerElement = (
    <div className={cn(
      "flex flex-col items-center justify-center gap-3",
      fullScreen && "min-h-screen",
      className
    )}>
      <div
        className={cn(
          "animate-spin rounded-full",
          sizeClasses[size],
          colorClasses[color]
        )}
      />
      {text && (
        <span className={cn(
          "text-sm",
          color === 'white' ? 'text-white' : 'text-gray-600 dark:text-gray-400'
        )}>
          {text}
        </span>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl">
          {spinnerElement}
        </div>
      </div>
    );
  }

  return spinnerElement;
};

// Inline spinner for buttons
export const ButtonSpinner = ({ className }) => (
  <div className={cn(
    "w-4 h-4 animate-spin rounded-full",
    "border-2 border-current border-t-transparent",
    className
  )} />
);

// Page loader component
export const PageLoader = ({ text = "Đang tải..." }) => (
  <div className="flex flex-col items-center justify-center h-full w-full p-10">
    <LoadingSpinner size="lg" text={text} />
  </div>
);

// Skeleton loader for content
export const Skeleton = ({ className, variant = 'text' }) => {
  const variants = {
    text: 'h-4 w-full',
    title: 'h-6 w-3/4',
    avatar: 'h-10 w-10 rounded-full',
    thumbnail: 'h-20 w-20 rounded-lg',
    card: 'h-32 w-full rounded-xl',
    button: 'h-10 w-24 rounded-lg',
  };

  return (
    <div
      className={cn(
        "animate-pulse bg-gray-200 dark:bg-gray-700 rounded",
        variants[variant],
        className
      )}
    />
  );
};

export default LoadingSpinner;
