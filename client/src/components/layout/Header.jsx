/*
 * Đường dẫn file: client/src/components/layout/Header.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Thêm decorative elements (gradient orbs)
 * - Cải thiện gradient background
 * - Upgrade button styling với glassmorphism
 * - Thêm subtle animations
 */
import React, { useState, useEffect } from 'react';
import { Sun, Moon, Maximize, Minimize } from 'lucide-react';
import useDarkMode from '../../hooks/useDarkMode';

const Header = ({ className }) => {
    const [theme, toggleTheme] = useDarkMode();
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Logic xử lý chế độ toàn màn hình
    const handleFullscreenToggle = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                alert(`Lỗi khi bật chế độ toàn màn hình: ${err.message} (${err.name})`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    // Lắng nghe sự kiện thay đổi trạng thái toàn màn hình
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    return (
        <header className={`relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-white shadow-xl h-[60px] ${className}`}>
            {/* Decorative Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Gradient orb top-right */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                {/* Gradient orb bottom-left */}
                <div className="absolute -bottom-8 left-1/4 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl" />
                {/* Subtle pattern overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/5" />
            </div>

            {/* Content */}
            <div className="relative z-10 container mx-auto px-4 py-1 h-full">
                <div className="flex items-center justify-between h-full">
                    {/* Logo & Title */}
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <img
                                src="/Logo.jpg"
                                alt="Logo CamauVKC"
                                className="h-10 w-10 rounded-full border-2 border-yellow-400 shadow-lg"
                            />
                            {/* Glow effect behind logo */}
                            <div className="absolute inset-0 rounded-full bg-yellow-400/20 blur-md -z-10" />
                        </div>
                        <div>
                            <h1 className="font-bold text-[10px] sm:text-xs md:text-sm leading-tight text-yellow-300 drop-shadow-sm">
                                UBND TỈNH CÀ MAU
                            </h1>
                            <h2 className="font-bold text-xs sm:text-sm md:text-base leading-tight drop-shadow-sm">
                                TRƯỜNG CAO ĐẲNG NGHỀ VIỆT NAM - HÀN QUỐC CÀ MAU
                            </h2>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Theme Toggle Button */}
                        <button
                            onClick={toggleTheme}
                            className="group relative w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:scale-105"
                            title={theme === 'light' ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng'}
                        >
                            <div className="relative">
                                {theme === 'light' ? (
                                    <Moon className="w-4 h-4 transition-transform group-hover:rotate-12" />
                                ) : (
                                    <Sun className="w-4 h-4 transition-transform group-hover:rotate-45" />
                                )}
                            </div>
                        </button>

                        {/* Fullscreen Toggle Button */}
                        <button
                            onClick={handleFullscreenToggle}
                            className="group relative w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:scale-105"
                            title={isFullscreen ? "Thoát chế độ toàn màn hình" : "Chế độ toàn màn hình"}
                        >
                            {isFullscreen ? (
                                <Minimize className="w-4 h-4 transition-transform group-hover:scale-90" />
                            ) : (
                                <Maximize className="w-4 h-4 transition-transform group-hover:scale-110" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
