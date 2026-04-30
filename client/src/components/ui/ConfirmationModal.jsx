/*
 * Đường dẫn file: client/src/components/ui/ConfirmationModal.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Upgrade visual styling với glassmorphism
 * - Thêm icon variants
 * - Improved animations
 * - Better button styling
 */
import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, AlertTriangle, CheckCircle, Info, AlertCircle, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const iconVariants = {
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  danger: {
    icon: AlertCircle,
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    iconColor: 'text-red-600 dark:text-red-400',
  },
  success: {
    icon: CheckCircle,
    bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  question: {
    icon: HelpCircle,
    bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
};

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Xác nhận',
  message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  variant = 'warning',
  isLoading = false,
  confirmVariant = 'primary',
}) => {
  const iconConfig = iconVariants[variant] || iconVariants.warning;
  const IconComponent = iconConfig.icon;

  const buttonStyles = {
    primary: 'btn-primary',
    danger: 'btn-danger',
    success: 'btn-success',
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        {/* Overlay với backdrop blur */}
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />

        {/* Content */}
        <Dialog.Content className={cn(
          "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
          "w-full max-w-md",
          "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
          "p-6 animate-scale-in",
          "focus:outline-none"
        )}>
          {/* Close button */}
          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          {/* Icon */}
          <div className="flex justify-center mb-4">
            <div className={cn(
              "p-4 rounded-full",
              iconConfig.bgColor
            )}>
              <IconComponent className={cn("w-8 h-8", iconConfig.iconColor)} />
            </div>
          </div>

          {/* Title */}
          <Dialog.Title className="text-xl font-semibold text-center text-gray-900 dark:text-white mb-2">
            {title}
          </Dialog.Title>

          {/* Message */}
          <Dialog.Description className="text-center text-gray-600 dark:text-gray-400 mb-6">
            {message}
          </Dialog.Description>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 btn-secondary h-11"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={cn(
                "flex-1 h-11",
                buttonStyles[confirmVariant] || buttonStyles.primary
              )}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang xử lý...</span>
                </div>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ConfirmationModal;
