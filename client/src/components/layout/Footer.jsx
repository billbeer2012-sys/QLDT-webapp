/*
 * Đường dẫn file: client/src/components/layout/Footer.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Cải thiện visual styling
 * - Thêm gradient border top
 */
import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      {/* Gradient border top */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            © 2025 - {currentYear} <span className="font-medium text-gray-700 dark:text-gray-300">CamauVKC</span>
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            by <span className="text-blue-600 dark:text-blue-400">H.M.Hiếu - 0908.48.41.41 </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;