/*
 * Đường dẫn file: client/src/components/layout/MainLayout.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 1: UI/UX Improvement
 * - Upgrade tab bar styling với glassmorphism
 * - Cải thiện visual hierarchy
 * - Thêm smooth transitions
 * - Upgrade surfaces và shadows
 */
import React, { useEffect } from 'react';
import Header from './Header';
import Navbar from './Navbar';
import Footer from './Footer';
import useTabStore from '../../store/tabStore.jsx';
import { X, Loader } from 'lucide-react';
import BackToTopButton from './BackToTopButton';
import { Toaster } from 'react-hot-toast';
import useDarkMode from '../../hooks/useDarkMode';
import { useScrollDirection } from '../../hooks/useScrollDirection';
import axiosInstance from '../../api/axios';
import useAuthStore from '../../store/authStore';

const PageLoader = () => (
    <div className="flex items-center justify-center h-full w-full p-10">
        <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 spinner" />
            <span className="text-sm text-gray-500 dark:text-gray-400">Đang tải...</span>
        </div>
    </div>
);

const MainLayout = () => {
    useDarkMode();
    const scrollDirection = useScrollDirection();
    const { tabs, activeTabId, setActiveTab, closeTab, getComponent } = useTabStore();
    const { isLoggedIn } = useAuthStore();

    // Gửi heartbeat định kỳ khi đã đăng nhập
    useEffect(() => {
        let heartbeatInterval;
        if (isLoggedIn) {
            const sendHeartbeat = () => {
                axiosInstance.post('/activity/heartbeat').catch(err => console.error("Heartbeat failed:", err));
            };
            sendHeartbeat();
            heartbeatInterval = setInterval(sendHeartbeat, 60000);
        }
        return () => {
            if (heartbeatInterval) clearInterval(heartbeatInterval);
        };
    }, [isLoggedIn]);

    return (
        <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            {/* Header */}
            <Header className={`fixed top-0 left-0 right-0 transition-transform duration-300 z-40 ${scrollDirection === "down" ? "-translate-y-full" : "translate-y-0"
                }`} />

            {/* Main Content Area */}
            <div className="pt-[5px] flex-grow flex flex-col">
                <Navbar className="sticky top-0 z-30" />

                <main className="flex-grow container mx-auto px-4 py-4 flex flex-col">
                    {/* Premium Tab Bar */}
                    <div className="flex-shrink-0 glass rounded-t-xl border-b border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center overflow-x-auto scrollbar-hide px-2 py-1.5">
                            {tabs.map(tab => (
                                <div
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        group relative flex-shrink-0 flex items-center gap-2 px-4 py-2 cursor-pointer
                                        rounded-lg transition-all duration-200 whitespace-nowrap
                                        ${activeTabId === tab.id
                                            ? 'bg-white dark:bg-gray-800 shadow-md text-blue-600 dark:text-blue-400 font-semibold'
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
                                        }
                                    `}
                                >
                                    {/* Active indicator */}
                                    {activeTabId === tab.id && (
                                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" />
                                    )}

                                    <span className="text-sm">{tab.title}</span>

                                    {tab.id !== 'home' && (
                                        <button
                                            className={`
                                                p-1 rounded-md transition-all duration-200
                                                ${activeTabId === tab.id
                                                    ? 'hover:bg-red-100 dark:hover:bg-red-900/30'
                                                    : 'opacity-0 group-hover:opacity-100 hover:bg-gray-200 dark:hover:bg-gray-700'
                                                }
                                                hover:text-red-500
                                            `}
                                            onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
                                            title="Đóng tab"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tab Content Area */}
                    <div className="flex-grow bg-white dark:bg-gray-800 rounded-b-xl shadow-lg overflow-hidden relative">
                        {/* Subtle top border gradient */}
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

                        {tabs.map(tab => {
                            const Component = getComponent(tab.componentName);
                            return (
                                <div
                                    key={tab.id}
                                    className="h-full overflow-y-auto"
                                    style={{ display: activeTabId === tab.id ? 'block' : 'none' }}
                                >
                                    {Component ? <Component {...tab.props} /> : <PageLoader />}
                                </div>
                            );
                        })}
                    </div>
                </main>
            </div>

            <Footer />
            <BackToTopButton />

            {/* Toast with custom styling */}
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        borderRadius: '12px',
                        padding: '12px 16px',
                    },
                    success: {
                        iconTheme: {
                            primary: '#10B981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#EF4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />
        </div>
    );
};

export default MainLayout;