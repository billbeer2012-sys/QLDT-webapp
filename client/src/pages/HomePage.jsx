/*
 * Đường dẫn file: client/src/pages/HomePage.jsx
 * Phiên bản cập nhật: 09/02/2026
 * Tóm tắt:
 * - PHASE 2: UI/UX Improvement
 * - Improved version badge styling
 */
import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import TrainingDashboard from '../features/dashboard/TrainingDashboard';
import { Info } from 'lucide-react';

const HomePage = () => {
    const [version, setVersion] = useState('');

    useEffect(() => {
        const fetchVersion = async () => {
            try {
                const response = await axiosInstance.get('/version');
                setVersion(response.data.version);
            } catch (error) {
                console.error("Không thể tải phiên bản:", error);
                setVersion('N/A');
            }
        };

        fetchVersion();
    }, []);

    return (
        <div className="relative min-h-[70vh]">
            {/* Dashboard tiến độ đào tạo */}
            <TrainingDashboard />

            {/* Version Badge - Premium styling */}
            <div className="fixed bottom-12 left-4 z-30 group">
                <div className="glass rounded-xl px-4 py-2.5 shadow-lg border border-gray-200/50 dark:border-gray-700/50 opacity-50 hover:opacity-100 transition-all duration-300 hover:scale-105">
                    <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-blue-500" />
                        <div>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                Quản lý đào tạo
                            </p>
                            {version && (
                                <p className="text-[10px] text-gray-500 dark:text-gray-500">
                                    Version {version}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
