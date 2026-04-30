/*
 * Đường dẫn file: client/src/pages/DashboardPage.jsx
 * Cập nhật: 09/02/2026
 * Tóm tắt những nội dung cập nhật:
 * - PHASE 2: UI/UX Improvement
 * - Upgrade StatCard với gradients và hover effects
 * - Improved table styling
 * - Better visual hierarchy
 * - Thêm animations
 */
import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { AlertCircle, Eye, Users, CalendarCheck, CalendarClock, Monitor, Globe, Clock } from 'lucide-react';
import moment from 'moment-timezone';
import 'moment/locale/vi';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// Stat Card với gradient accent
const StatCard = ({ icon: Icon, title, value, gradient, loading }) => (
    <div className="stat-card group">
        {/* Custom gradient based on prop */}
        <div
            className="absolute inset-x-0 top-0 h-1 rounded-t-xl"
            style={{ background: gradient }}
        />

        <div className="flex items-center justify-between">
            <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                {loading ? (
                    <div className="h-9 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mt-1" />
                ) : (
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1 transition-transform group-hover:scale-105">
                        {value}
                    </p>
                )}
            </div>
            <div
                className="p-3 rounded-xl shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
                style={{ background: gradient }}
            >
                {Icon && <Icon className="w-6 h-6 text-white" />}
            </div>
        </div>
    </div>
);

const DashboardPage = () => {
    const [stats, setStats] = useState({
        totalVisits: 0,
        todaysVisits: 0,
        yesterdaysVisits: 0,
        onlineUsers: { count: 0, users: [] }
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const response = await axiosInstance.get('/dashboard/stats');
            setStats(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể tải dữ liệu dashboard.');
            toast.error("Lỗi khi tải dữ liệu dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        moment.locale('vi');
        fetchData();

        const interval = setInterval(() => {
            fetchData();
        }, 15000);

        return () => clearInterval(interval);
    }, []);

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-10">
                <div className="p-4 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                    <AlertCircle className="w-12 h-12 text-red-500" />
                </div>
                <p className="font-semibold text-red-600 dark:text-red-400">{error}</p>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-50 dark:bg-gray-900">
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">THỐNG KÊ TRUY CẬP</h1>
                    <p className="page-subtitle">Theo dõi lượt truy cập và người dùng đang hoạt động</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard
                    icon={Eye}
                    title="Tổng lượt truy cập"
                    value={stats.totalVisits.toLocaleString('vi-VN')}
                    gradient="linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)"
                    loading={loading && stats.totalVisits === 0}
                />
                <StatCard
                    icon={CalendarCheck}
                    title="Truy cập hôm nay"
                    value={stats.todaysVisits.toLocaleString('vi-VN')}
                    gradient="linear-gradient(135deg, #F59E0B 0%, #D97706 100%)"
                    loading={loading && stats.todaysVisits === 0}
                />
                <StatCard
                    icon={CalendarClock}
                    title="Truy cập hôm qua"
                    value={stats.yesterdaysVisits.toLocaleString('vi-VN')}
                    gradient="linear-gradient(135deg, #EC4899 0%, #DB2777 100%)"
                    loading={loading && stats.yesterdaysVisits === 0}
                />
                <StatCard
                    icon={Users}
                    title="Người dùng Online"
                    value={stats.onlineUsers.count}
                    gradient="linear-gradient(135deg, #10B981 0%, #059669 100%)"
                    loading={loading && stats.onlineUsers.count === 0}
                />
            </div>

            {/* Online Users Table */}
            <div className="flex-grow section-card">
                <div className="section-header flex items-center justify-between">
                    <h2 className="section-title flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        Danh sách người dùng đang hoạt động
                    </h2>
                    {stats.onlineUsers.count > 0 && (
                        <span className="badge-success">
                            {stats.onlineUsers.count} đang online
                        </span>
                    )}
                </div>

                <div className="section-body p-0">
                    {loading && stats.onlineUsers.users.length === 0 ? (
                        <div className="flex items-center justify-center h-40">
                            <LoadingSpinner size="lg" text="Đang tải..." />
                        </div>
                    ) : stats.onlineUsers.users.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="table-header">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                            Họ và tên
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                            Tài khoản
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                            <div className="flex items-center gap-1">
                                                <Monitor className="w-4 h-4" />
                                                Thiết bị
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                            <div className="flex items-center gap-1">
                                                <Globe className="w-4 h-4" />
                                                Địa chỉ IP
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                Hoạt động cuối
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {stats.onlineUsers.users.map((user, index) => (
                                        <tr
                                            key={user.MaUser}
                                            className="hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-medium text-sm">
                                                        {user.HoTen?.charAt(0)?.toUpperCase() || '?'}
                                                    </div>
                                                    <span className="font-medium text-gray-900 dark:text-white">
                                                        {user.HoTen}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                                <code className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                                                    {user.MaUser}
                                                </code>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-sm">
                                                {user.DeviceInfo}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                                                    {user.IPAddress}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                                    {moment(user.LastSeen).fromNow()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                            <Users className="w-12 h-12 mb-3 opacity-50" />
                            <p>Không có người dùng nào đang hoạt động.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
