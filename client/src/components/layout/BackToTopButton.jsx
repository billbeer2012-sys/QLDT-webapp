/*
 * Đường dẫn file: client/src/components/layout/BackToTopButton.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Thêm gradient background
 * - Improved hover effects
 * - Better shadow và transitions
 */
import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

const BackToTopButton = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            if (window.scrollY > 300) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener('scroll', toggleVisibility);
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <button
            onClick={scrollToTop}
            className={cn(
                "fixed bottom-6 right-6 z-40",
                "p-3 rounded-xl",
                "bg-gradient-to-r from-blue-600 to-indigo-600",
                "hover:from-blue-700 hover:to-indigo-700",
                "text-white shadow-lg hover:shadow-xl",
                "transition-all duration-300",
                "hover:-translate-y-1 hover:scale-105",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4 pointer-events-none"
            )}
            aria-label="Về đầu trang"
            title="Về đầu trang"
        >
            <ChevronUp className="w-5 h-5" />
        </button>
    );
};

export default BackToTopButton;