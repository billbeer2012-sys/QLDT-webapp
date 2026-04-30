/*
 * Đường dẫn file: client/src/features/dashboard/TrainingDashboard.jsx
 * Phiên bản cập nhật: 27/02/2026
 * Tóm tắt:
 * - PHASE 3: Áp dụng MASTER Design System
 * - Header gradient chuẩn Blue/Sky → Cyan
 * - StatCard: glassmorphism + subtle glow
 * - Progress bars: gradient nhất quán
 * - Chart: rounded card container, improved dark mode
 * - Tất cả clickable elements đều có cursor-pointer
 */
import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Calendar, BookOpen, Clock, CheckCircle, BarChart3, ChevronDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { cn } from '../../lib/utils';

// Gradient configurations - aligned with MASTER.md
const gradients = {
    red: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
    gray: 'linear-gradient(135deg, #6B7280 0%, #4B5563 100%)',
    amber: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    blue: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    sky: 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)',
    indigo: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
    emerald: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
};

// Component StatCard - Glassmorphism + accent glow
const StatCard = ({ title, value, icon: Icon, color = 'blue' }) => {
    const gradient = gradients[color] || gradients.blue;

    return (
        <div className="group relative bg-white/90 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-md border border-gray-200/80 dark:border-gray-700/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden cursor-default">
            {/* Accent border top */}
            <div
                className="absolute inset-x-0 top-0 h-1 rounded-t-xl transition-all duration-300 group-hover:h-1.5"
                style={{ background: gradient }}
            />

            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 leading-tight">
                        {title}
                    </p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white mt-1 transition-transform group-hover:scale-105">
                        {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
                    </p>
                </div>
                <div
                    className="p-2.5 rounded-xl shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 flex-shrink-0 ml-3"
                    style={{ background: gradient }}
                >
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
        </div>
    );
};

// Custom Tooltip - improved glassmorphism
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const plannedEntry = payload.find(p => p.dataKey === 'totalPlannedHours');
        const scheduledEntry = payload.find(p => p.dataKey === 'totalScheduledHours');
        const completedEntry = payload.find(p => p.dataKey === 'totalCompletedHours');

        const plannedHours = plannedEntry?.value || 0;
        const scheduledPercent = plannedHours > 0 ? Math.round((scheduledEntry?.value || 0) / plannedHours * 100) : 0;
        const completedPercent = plannedHours > 0 ? Math.round((completedEntry?.value || 0) / plannedHours * 100) : 0;

        return (
            <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-3.5 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 text-sm">
                <p className="font-bold text-gray-900 dark:text-white mb-2.5 pb-2 border-b border-gray-200 dark:border-gray-700">
                    {label}
                </p>
                <div className="space-y-2">
                    {plannedEntry && (
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: plannedEntry.color }} />
                            <span className="text-gray-600 dark:text-gray-300">
                                {plannedEntry.name}: <span className="font-semibold text-gray-900 dark:text-white">{plannedEntry.value.toLocaleString('vi-VN')}</span> giờ
                            </span>
                        </div>
                    )}
                    {scheduledEntry && (
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: scheduledEntry.color }} />
                            <span className="text-gray-600 dark:text-gray-300">
                                {scheduledEntry.name}: <span className="font-semibold text-gray-900 dark:text-white">{scheduledEntry.value.toLocaleString('vi-VN')}</span> giờ
                                <span className="text-amber-600 dark:text-amber-400 ml-1 font-medium">({scheduledPercent}%)</span>
                            </span>
                        </div>
                    )}
                    {completedEntry && (
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: completedEntry.color }} />
                            <span className="text-gray-600 dark:text-gray-300">
                                {completedEntry.name}: <span className="font-semibold text-gray-900 dark:text-white">{completedEntry.value.toLocaleString('vi-VN')}</span> giờ
                                <span className="text-blue-600 dark:text-blue-400 ml-1 font-medium">({completedPercent}%)</span>
                            </span>
                        </div>
                    )}
                </div>
            </div>
        );
    }
    return null;
};

// Component TimeProgressBar - Tiến độ thời gian học kỳ
const TimeProgressBar = ({ startDate, endDate, totalWeeks }) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const elapsedDays = Math.ceil((now - start) / (1000 * 60 * 60 * 24));

    let status = 'ongoing';
    let timePercent = 0;
    let currentWeek = 0;
    let remainingDays = 0;
    let statusText = '';

    if (now < start) {
        status = 'upcoming';
        timePercent = 0;
        remainingDays = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
        statusText = `Còn ${remainingDays} ngày nữa bắt đầu`;
    } else if (now > end) {
        status = 'completed';
        timePercent = 100;
        currentWeek = totalWeeks;
        statusText = 'Đã hoàn thành';
    } else {
        status = 'ongoing';
        timePercent = Math.min(Math.round((elapsedDays / totalDays) * 100), 100);
        currentWeek = Math.min(Math.ceil(elapsedDays / 7), totalWeeks);
        remainingDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
        statusText = `Tuần ${currentWeek}/${totalWeeks} • Còn ${remainingDays} ngày`;
    }

    const formatDate = (date) => {
        const d = new Date(date);
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const getBadgeClass = () => {
        if (status === 'upcoming') return 'badge-warning';
        if (status === 'completed') return 'badge-success';
        return 'badge-primary';
    };

    return (
        <div className="mb-6">
            <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span className="flex items-center gap-2 font-medium">
                    Thời gian học kỳ
                    <span className={getBadgeClass()}>
                        {status === 'upcoming' ? 'Sắp tới' : status === 'completed' ? 'Hoàn thành' : 'Đang diễn ra'}
                    </span>
                </span>
                <span className="flex items-center gap-2">
                    <span className="text-gray-500 dark:text-gray-500">{statusText}</span>
                    <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">{timePercent}%</span>
                </span>
            </div>

            {/* Progress Bar */}
            <div className="relative w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                    className="h-3 rounded-full transition-all duration-700 ease-out relative"
                    style={{
                        width: `${timePercent}%`,
                        background: 'linear-gradient(90deg, #10B981 0%, #14B8A6 100%)'
                    }}
                >
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                </div>

                {/* Today marker */}
                {status === 'ongoing' && (
                    <div
                        className="absolute top-0 h-full flex flex-col items-center"
                        style={{ left: `${timePercent}%`, transform: 'translateX(-50%)' }}
                    >
                        <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-gray-700 dark:border-t-gray-300 -mt-0.5" />
                    </div>
                )}
            </div>

            {/* Date labels */}
            <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
                <span>{formatDate(startDate)}</span>
                {status === 'ongoing' && (
                    <span className="text-gray-600 dark:text-gray-400 font-medium">▼ Hôm nay</span>
                )}
                <span>{formatDate(endDate)}</span>
            </div>
        </div>
    );
};

// Component SemesterSection - Glassmorphism card
const SemesterSection = ({ semester, colorScheme }) => {
    const { hocKyLabel, summary, units } = semester;
    const progressPercent = summary.totalPlannedHours > 0
        ? Math.round((summary.totalCompletedHours / summary.totalPlannedHours) * 100)
        : 0;

    const progressGradient = colorScheme === 'blue'
        ? 'linear-gradient(90deg, #3B82F6 0%, #0EA5E9 100%)'
        : 'linear-gradient(90deg, #6366F1 0%, #4F46E5 100%)';

    return (
        <div className="section-card">
            <div className="section-header">
                <h3 className={cn(
                    "section-title flex items-center gap-2",
                    colorScheme === 'blue' ? 'text-blue-700 dark:text-blue-400' : 'text-indigo-700 dark:text-indigo-400'
                )}>
                    <Calendar className="w-5 h-5" />
                    {hocKyLabel}
                </h3>
            </div>

            <div className="section-body">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                    <StatCard title="Tổng số học phần" value={summary.totalClasses} icon={BookOpen} color="red" />
                    <StatCard title="Số giờ kế hoạch" value={summary.totalPlannedHours} icon={Clock} color="gray" />
                    <StatCard title="Số giờ xếp TKB" value={summary.totalScheduledHours} icon={BarChart3} color="amber" />
                    <StatCard title="Số giờ đã đào tạo" value={summary.totalCompletedHours} icon={CheckCircle} color="blue" />
                </div>

                {/* Training Progress Bar */}
                <div className="mb-6">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <span className="font-medium">Tiến độ đào tạo</span>
                        <span className={cn(
                            "font-bold text-lg",
                            colorScheme === 'blue' ? 'text-blue-600 dark:text-blue-400' : 'text-indigo-600 dark:text-indigo-400'
                        )}>
                            {progressPercent}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                        <div
                            className="h-3 rounded-full transition-all duration-700 ease-out relative"
                            style={{
                                width: `${Math.min(progressPercent, 100)}%`,
                                background: progressGradient
                            }}
                        >
                            {/* Shimmer effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </div>
                    </div>
                </div>

                {/* Time Progress Bar */}
                {semester.ngayBatDau && semester.ngayKetThuc && (
                    <TimeProgressBar
                        startDate={semester.ngayBatDau}
                        endDate={semester.ngayKetThuc}
                        totalWeeks={semester.soTuan}
                    />
                )}

                {/* Chart - wrapped in glassmorphism container */}
                {units.length > 0 && (
                    <div className="bg-gray-50/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200/80 dark:border-gray-700/60 p-4 mt-4">
                        <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wide">Biểu đồ theo đơn vị</h4>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={units} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" strokeOpacity={0.5} />
                                    <XAxis
                                        dataKey="tenDV"
                                        angle={-45}
                                        textAnchor="end"
                                        height={70}
                                        tick={{ fontSize: 10, fill: '#6B7280' }}
                                    />
                                    <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} width={40} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend
                                        wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                                        iconType="circle"
                                    />
                                    <Bar dataKey="totalPlannedHours" name="Số giờ KH" fill="#6B7280" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="totalScheduledHours" name="Số giờ TKB" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="totalCompletedHours" name="Đã đào tạo" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Main Component
const TrainingDashboard = () => {
    const [years, setYears] = useState([]);
    const [selectedYear, setSelectedYear] = useState('');
    const [statsData, setStatsData] = useState(null);
    const [loading, setLoading] = useState({ years: true, stats: false });
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchYears = async () => {
            try {
                const res = await axiosInstance.get('/dashboard-training/years');
                setYears(res.data.years);
                if (res.data.defaultYear) {
                    setSelectedYear(res.data.defaultYear);
                }
            } catch (err) {
                console.error('Fetch years error:', err);
                setError('Không thể tải danh sách năm học.');
                toast.error('Không thể tải danh sách năm học.');
            } finally {
                setLoading(prev => ({ ...prev, years: false }));
            }
        };
        fetchYears();
    }, []);

    useEffect(() => {
        if (!selectedYear) return;

        const fetchStats = async () => {
            setLoading(prev => ({ ...prev, stats: true }));
            setError('');
            try {
                const res = await axiosInstance.get(`/dashboard-training/stats?namHoc=${selectedYear}`);
                setStatsData(res.data);
            } catch (err) {
                console.error('Fetch stats error:', err);
                setError('Không thể tải thống kê đào tạo.');
                toast.error('Không thể tải thống kê đào tạo.');
            } finally {
                setLoading(prev => ({ ...prev, stats: false }));
            }
        };
        fetchStats();
    }, [selectedYear]);

    if (loading.years) {
        return (
            <div className="flex items-center justify-center h-32">
                <LoadingSpinner size="lg" text="Đang tải..." />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 space-y-4">
            {/* Premium Header - Blue/Sky/Cyan gradient from MASTER */}
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 rounded-2xl shadow-xl p-6 text-white">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl" />
                <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-white/5 rounded-full -mb-16 blur-xl" />
                <div className="absolute top-1/2 right-1/3 w-20 h-20 bg-sky-300/10 rounded-full blur-lg" />

                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight uppercase">Tiến độ Đào tạo</h1>
                        {/* <p className="text-sky-100/80 text-sm mt-1">Theo dõi và quản lý giờ đào tạo theo năm học</p>*/}
                    </div>

                    {/* Year Selector - glassmorphism */}
                    <div className="relative">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="appearance-none bg-white/10 backdrop-blur-md border border-white/25 text-white rounded-xl px-5 py-2.5 pr-10 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white/40 cursor-pointer hover:bg-white/20 transition-all duration-200"
                        >
                            {years.map(year => (
                                <option key={year.namHoc} value={year.namHoc} className="text-gray-800">
                                    {year.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading.stats ? (
                <div className="flex items-center justify-center h-32">
                    <LoadingSpinner size="lg" text="Đang tải dữ liệu..." />
                </div>
            ) : error ? (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-4 rounded-xl text-center border border-red-200 dark:border-red-800">
                    {error}
                </div>
            ) : statsData && statsData.semesters.length > 0 ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {statsData.semesters.map((semester, index) => (
                        <SemesterSection
                            key={semester.maHK}
                            semester={semester}
                            colorScheme={index === 0 ? 'blue' : 'indigo'}
                        />
                    ))}
                </div>
            ) : (
                <div className="section-card">
                    <div className="section-body flex flex-col items-center justify-center py-12">
                        <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">Không có dữ liệu cho năm học này.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainingDashboard;
