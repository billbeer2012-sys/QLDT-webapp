/*
 * Đường dẫn file: client/src/components/PersonalScheduleModal.jsx
 * Phiên bản: 13/04/2026
 * Modal Form "Lịch đào tạo cá nhân"
 * - Hiển thị lịch giảng dạy + coi thi cá nhân theo tuần
 * - Lưới Tiết × Ngày (Sáng 1-6, Chiều 7-12)
 * - Phân biệt: Lý thuyết (trắng), Thực hành (xanh dương), Trực tuyến (xanh lá), Coi thi (đỏ)
 * - Cập nhật: Combobox Học kỳ + Tuần (giống SchedulePage), Ghichu, CBCT1/2 tên, ẩn bảng khi trống, viền tiết
 * - Ghi log khi mở
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import moment from 'moment-timezone';
import axiosInstance from '../api/axios';
import useAuthStore from '../store/authStore';
import {
    X, CalendarDays, Loader2,
    MapPin, GraduationCap, Calculator, Calendar,
    Info, Clock, User, Sun, Moon
} from 'lucide-react';
import { usePageLogger } from '../hooks/usePageLogger';

// ===== COMPONENT: Legend =====
const ScheduleLegend = () => (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-700/50 rounded-xl text-xs sm:text-sm border border-gray-200 dark:border-gray-600">
        <span className="font-semibold text-gray-600 dark:text-gray-300 hidden sm:inline">Ghi chú:</span>
        <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-white border-2 border-gray-300 dark:border-gray-500"></span>
            <span className="hidden sm:inline">Lý thuyết</span>
            <span className="sm:hidden">LT</span>
        </div>
        <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-blue-200 border border-blue-300"></span>
            <span className="hidden sm:inline">Thực hành</span>
            <span className="sm:hidden">TH</span>
        </div>
        <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-green-200 border border-green-300"></span>
            <span className="hidden sm:inline">Trực tuyến</span>
            <span className="sm:hidden">ONL</span>
        </div>
        <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-red-100 border border-red-300"></span>
            <span className="hidden sm:inline">Coi thi</span>
            <span className="sm:hidden">THI</span>
        </div>
    </div>
);

// ===== COMPONENT: Cell nội dung giảng dạy =====
const TeachingCellContent = ({ item }) => {
    let bgClass = 'bg-white dark:bg-gray-800';
    let textAccent = 'text-gray-800 dark:text-gray-200';
    let subTextClass = 'text-blue-600 dark:text-blue-400';

    if (item.MaLP === '002') {
        bgClass = 'bg-blue-100 dark:bg-blue-900/40';
        textAccent = 'text-blue-900 dark:text-blue-100';
        subTextClass = 'text-blue-700 dark:text-blue-300';
    } else if (item.MaLP === '003') {
        bgClass = 'bg-green-100 dark:bg-green-900/40';
        textAccent = 'text-green-900 dark:text-green-100';
        subTextClass = 'text-green-700 dark:text-green-300';
    }

    return (
        <div className={`${bgClass} p-1.5 h-full text-[12px] leading-tight flex flex-col border-l-[3px] ${item.MaLP === '002' ? 'border-l-blue-500' : item.MaLP === '003' ? 'border-l-green-500' : 'border-l-gray-400'
            }`}>
            <div className="flex items-start justify-between gap-1">
                <strong className={`font-bold ${textAccent} text-[13px]`}>{item.TenHP}</strong>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 shrink-0 font-medium">({item.Sotiet} giờ)</span>
            </div>
            {/* Ghi chú - chữ nghiêng, màu vàng */}
            {item.Ghichu && (
                <span className="block text-[11px] italic text-amber-600 dark:text-amber-400 mt-0.5">
                    <Info className="w-3 h-3 inline mr-0.5" />
                    {item.Ghichu}
                </span>
            )}
            <div className={`mt-0.5 space-y-0.5 ${subTextClass} font-medium flex-grow`}>
                <span className="block">
                    <GraduationCap className="w-3 h-3 inline mr-1" />
                    {item.Tenlop}
                </span>
                <span className="block text-red-600 dark:text-red-400">
                    <MapPin className="w-3 h-3 inline mr-1" />
                    {item.Nhomphong ? `${item.Tenphong} (${item.Nhomphong})` : item.Tenphong}
                </span>
            </div>
            {item.Tongsotiet > 0 && (
                <span className={`block text-[11px] font-normal ${item.daDayCumulative >= item.Tongsotiet
                    ? 'bg-yellow-200 dark:bg-yellow-800/50 px-1 rounded'
                    : 'text-amber-600 dark:text-amber-400'
                    }`}>
                    <Calculator className="w-3 h-3 inline mr-1" />
                    {item.daDayCumulative}/{item.Tongsotiet}
                </span>
            )}
        </div>
    );
};

// ===== COMPONENT: Cell nội dung coi thi =====
const ExamCellContent = ({ item }) => (
    <div className="bg-red-100 dark:bg-red-900/40 p-1.5 h-full text-[12px] leading-tight flex flex-col border-l-[3px] border-l-red-500">
        {/* Tên học phần */}
        <strong className="font-bold text-red-800 dark:text-red-200 text-[13px]">{item.TenHP}</strong>

        {/* Ghi chú - chữ nghiêng, màu vàng */}
        {item.Ghichu && (
            <span className="block text-[11px] italic text-amber-600 dark:text-amber-400 mt-0.5">
                <Info className="w-3 h-3 inline mr-0.5" />
                {item.Ghichu}
            </span>
        )}

        <div className="mt-0.5 space-y-0.5 text-red-700 dark:text-red-300 font-medium flex-grow">
            {/* Tên phòng thi */}
            {item.Phongthi && (
                <span className="block font-semibold text-red-800 dark:text-red-200">
                    {item.Phongthi}
                </span>
            )}

            {/* Lần thi + SL SV (trong ngoặc) */}
            <span className="block text-[11px]">
                (Lần: {item.Lanthi} - SL: {item.SLSV}sv)
            </span>

            {/* Địa điểm */}
            <span className="block">
                <MapPin className="w-3 h-3 inline mr-1" />
                {item.Nhomphong ? `${item.Tenphong} (${item.Nhomphong})` : item.Tenphong}
            </span>

            {/* Giờ thi - In đậm, có icon */}
            <span className="block font-bold text-red-900 dark:text-red-100">
                <Clock className="w-3 h-3 inline mr-1" />
                Giờ thi: {String(item.Gio).padStart(2, '0')}:{String(item.Phut).padStart(2, '0')} ({item.Thoigian}p)
            </span>

            {/* CBCT 1 */}
            {item.HoTenGV1 && (
                <span className="block">
                    <User className="w-3 h-3 inline mr-1" />
                    CBCT 1: {item.HoTenGV1}
                </span>
            )}

            {/* CBCT 2 - chỉ hiển thị nếu có */}
            {item.HoTenGV2 && (
                <span className="block">
                    <User className="w-3 h-3 inline mr-1" />
                    CBCT 2: {item.HoTenGV2}
                </span>
            )}
        </div>
    </div>
);

// ===== COMPONENT CHÍNH =====
const PersonalScheduleModal = ({ open, onClose }) => {
    // Chỉ ghi log khi modal thực sự mở
    usePageLogger(open ? 'Lịch cá nhân' : null);
    const { user } = useAuthStore();

    // === State: Học kỳ + Tuần (giống SchedulePage) ===
    const [semesters, setSemesters] = useState([]);
    const [weeks, setWeeks] = useState([]);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedWeek, setSelectedWeek] = useState('');
    const [loadingSemesters, setLoadingSemesters] = useState(true);
    const [loadingWeeks, setLoadingWeeks] = useState(false);

    const [loading, setLoading] = useState(false);
    const [teachingData, setTeachingData] = useState([]);
    const [examData, setExamData] = useState([]);

    // === Tính weekStart từ selectedWeek ===
    const weekStartDate = useMemo(() => {
        if (!selectedWeek) return null;
        return selectedWeek.split('_')[0];
    }, [selectedWeek]);

    const daysOfWeek = useMemo(() => {
        if (!weekStartDate) return [];
        const start = moment(weekStartDate).tz('Asia/Ho_Chi_Minh');
        return Array.from({ length: 7 }, (_, i) => start.clone().add(i, 'days'));
    }, [weekStartDate]);

    const today = useMemo(() => moment().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD'), []);

    // === Fetch danh sách học kỳ (giống SchedulePage) ===
    useEffect(() => {
        if (!open) return;
        const fetchSemesters = async () => {
            setLoadingSemesters(true);
            try {
                const res = await axiosInstance.get('/schedule/semesters');
                const { semesters: semList, defaultSemester } = res.data;
                setSemesters(semList);
                if (defaultSemester) {
                    setSelectedSemester(defaultSemester);
                } else if (semList.length > 0) {
                    setSelectedSemester(semList[0].MaHK);
                }
            } catch (err) {
                console.error('Lỗi khi tải danh sách học kỳ:', err);
            } finally {
                setLoadingSemesters(false);
            }
        };
        fetchSemesters();
    }, [open]);

    // === Fetch danh sách tuần khi đổi học kỳ (giống SchedulePage) ===
    useEffect(() => {
        if (!selectedSemester || !open) return;
        const fetchWeeks = async () => {
            setLoadingWeeks(true);
            setWeeks([]);
            setSelectedWeek('');
            try {
                const res = await axiosInstance.get(`/schedule/weeks?mahk=${selectedSemester}`);
                setWeeks(res.data);
                if (res.data.length > 0) {
                    const now = moment().tz('Asia/Ho_Chi_Minh');
                    const defaultWeek = res.data.find(t =>
                        now.isBetween(moment(t.value.split('_')[0]), moment(t.value.split('_')[1]), 'day', '[]')
                    );
                    setSelectedWeek(defaultWeek ? defaultWeek.value : res.data[0].value);
                }
            } catch (err) {
                console.error('Lỗi khi tải danh sách tuần:', err);
            } finally {
                setLoadingWeeks(false);
            }
        };
        fetchWeeks();
    }, [selectedSemester, open]);

    // ===== Fetch dữ liệu lịch =====
    const fetchSchedule = useCallback(async () => {
        if (!open || !selectedWeek) return;
        setLoading(true);
        try {
            const [startDate, endDate] = selectedWeek.split('_');
            const res = await axiosInstance.get('/lich-giang-day/personal', {
                params: {
                    tuNgay: startDate,
                    denNgay: endDate,
                },
            });
            setTeachingData(res.data.teaching || []);
            setExamData(res.data.exam || []);
        } catch (error) {
            console.error('Lỗi khi tải lịch cá nhân:', error);
            setTeachingData([]);
            setExamData([]);
        } finally {
            setLoading(false);
        }
    }, [open, selectedWeek]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    // ===== Xây dựng lưới 12×7 =====
    const grid = useMemo(() => {
        const newGrid = Array.from({ length: 12 }, () => Array(7).fill(null));

        // Lịch giảng dạy
        teachingData.forEach(item => {
            const dayIndex = moment(item.Ngay).isoWeekday() - 1;
            const tietIndex = item.Tiet - 1;
            if (tietIndex >= 0 && tietIndex < 12 && dayIndex >= 0 && dayIndex < 7) {
                if (newGrid[tietIndex][dayIndex] === null) {
                    newGrid[tietIndex][dayIndex] = {
                        content: <TeachingCellContent item={item} />,
                        rowspan: Math.min(item.Sotiet, 12 - tietIndex),
                        isExam: false,
                    };
                    for (let i = 1; i < Math.min(item.Sotiet, 12 - tietIndex); i++) {
                        if (newGrid[tietIndex + i][dayIndex] === null) {
                            newGrid[tietIndex + i][dayIndex] = 'occupied';
                        }
                    }
                }
            }
        });

        // Lịch coi thi
        examData.forEach(item => {
            const dayIndex = moment(item.Ngay).isoWeekday() - 1;
            const tietIndex = (item.Tiet || 1) - 1;
            if (tietIndex >= 0 && tietIndex < 12 && dayIndex >= 0 && dayIndex < 7) {
                if (newGrid[tietIndex][dayIndex] === null) {
                    const span = Math.min(item.Sotiet || 1, 12 - tietIndex);
                    newGrid[tietIndex][dayIndex] = {
                        content: <ExamCellContent item={item} />,
                        rowspan: span,
                        isExam: true,
                    };
                    for (let i = 1; i < span; i++) {
                        if (newGrid[tietIndex + i][dayIndex] === null) {
                            newGrid[tietIndex + i][dayIndex] = 'occupied';
                        }
                    }
                }
            }
        });

        return newGrid;
    }, [teachingData, examData]);

    const hasData = teachingData.length > 0 || examData.length > 0;

    if (!open) return null;

    const dayLabels = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

    // Tìm label tuần đang chọn để hiển thị
    const selectedWeekLabel = weeks.find(w => w.value === selectedWeek)?.label || '';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <div
                className="relative w-[97vw] max-w-[1600px] h-[95vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* ===== HEADER ===== */}
                <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 sm:px-6 py-3 sm:py-4 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

                    {/* Nút đóng */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors z-20"
                        aria-label="Đóng"
                    >
                        <X className="w-5 h-5 text-white" />
                    </button>

                    {/* Tiêu đề chính */}
                    <h1 className="text-lg sm:text-xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-2">
                        <CalendarDays className="w-6 sm:w-7 h-6 sm:h-7 text-blue-200" />
                        LỊCH GIẢNG DẠY, COI THI
                    </h1>

                    {/* Tiêu đề phụ 1: Thông tin GV */}
                    <p className="text-center text-xs sm:text-sm mt-1 relative z-10">
                        <span className="font-bold text-green-300 text-sm sm:text-base">{user?.hoTenFull || user?.hoTen}</span>
                    </p>

                    {/* Combobox Học kỳ + Tuần */}
                    <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4 mt-2 sm:mt-3 relative z-10">
                        {/* Combobox Học kỳ */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-blue-200">
                                <Calendar className="w-3.5 h-3.5" /> Học kỳ:
                            </label>
                            <select
                                value={selectedSemester}
                                onChange={e => setSelectedSemester(e.target.value)}
                                disabled={loadingSemesters}
                                className="w-48 sm:w-56 p-1.5 text-sm border border-white/20 rounded-lg bg-white/10 text-white focus:bg-white/20 focus:border-white/40 outline-none appearance-none transition-all duration-200 disabled:opacity-50 cursor-pointer"
                            >
                                {semesters.map(s => (
                                    <option key={s.MaHK} value={s.MaHK} className="text-gray-900">
                                        {s.Hocky}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Combobox Tuần */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-blue-200">
                                <Calendar className="w-3.5 h-3.5" /> Tuần:
                            </label>
                            <select
                                value={selectedWeek}
                                onChange={e => setSelectedWeek(e.target.value)}
                                disabled={loadingWeeks || weeks.length === 0}
                                className="w-64 sm:w-80 p-1.5 text-sm border border-white/20 rounded-lg bg-white/10 text-white focus:bg-white/20 focus:border-white/40 outline-none appearance-none transition-all duration-200 disabled:opacity-50 cursor-pointer"
                            >
                                {weeks.map(w => (
                                    <option key={w.value} value={w.value} className="text-gray-900">
                                        {w.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* ===== BẢNG LỊCH ===== */}
                <div className="flex-grow overflow-auto px-3 sm:px-4 pb-3 sm:pb-4 pt-2">
                    {(loading || loadingSemesters || loadingWeeks) ? (
                        <div className="flex flex-col items-center justify-center h-full">
                            <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-2" />
                            <span className="text-sm text-gray-500">Đang tải lịch...</span>
                        </div>
                    ) : !hasData ? (
                        /* === TUẦN TRỐNG: Chỉ hiển thị thông báo, KHÔNG hiển thị bảng === */
                        <div className="flex flex-col items-center justify-center h-full">
                            <CalendarDays className="w-20 h-20 text-gray-300 dark:text-gray-600 mb-4" />
                            <p className="text-xl font-bold text-gray-500 dark:text-gray-400 text-center">
                                Tuần này thầy, cô không có lịch đào tạo!
                            </p>
                            {selectedWeekLabel && (
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                                    {selectedWeekLabel}
                                </p>
                            )}
                        </div>
                    ) : (
                        /* === CÓ DỮ LIỆU: Hiển thị bảng lịch === */
                        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 h-full">
                            <table className="w-full min-w-[1000px] border-collapse h-full">
                                <thead>
                                    <tr className="bg-gradient-to-r from-gray-700 to-gray-800 text-white">
                                        <th className="p-2 w-16 border-r border-gray-600">Buổi</th>
                                        <th className="p-2 w-12 border-r border-gray-600">Tiết</th>
                                        {dayLabels.map((day, i) => {
                                            if (daysOfWeek.length === 0) return null;
                                            const dateStr = daysOfWeek[i].format('YYYY-MM-DD');
                                            const isToday = dateStr === today;
                                            return (
                                                <th
                                                    key={day}
                                                    className={`p-2 text-center border-r border-gray-600 last:border-r-0 ${isToday ? 'bg-yellow-500/30' : ''
                                                        }`}
                                                >
                                                    <div className={isToday ? 'text-yellow-300 font-bold' : ''}>{day}</div>
                                                    <div className={`font-normal text-sm ${isToday ? 'text-yellow-300' : 'text-amber-300'}`}>
                                                        {daysOfWeek[i].format('DD/MM')}
                                                    </div>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.from({ length: 12 }).map((_, i) => {
                                        const isMorning = i < 6;
                                        const rowBg = isMorning
                                            ? 'bg-blue-50/30 dark:bg-gray-900/60'
                                            : 'bg-amber-50/30 dark:bg-gray-800/60';
                                        const divider = i === 6 ? 'border-t-3 border-indigo-400 dark:border-indigo-600' : '';

                                        return (
                                            <tr key={i} className={`${rowBg} ${divider}`}>
                                                {/* Cột "Buổi" - chỉ render ở tiết đầu */}
                                                {i === 0 && (
                                                    <td
                                                        rowSpan={6}
                                                        className="text-center font-bold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-r border-gray-200 dark:border-gray-700 w-16 text-sm"
                                                    >
                                                        <Sun className="w-5 h-5 mx-auto mb-1 text-amber-500" />
                                                        SÁNG
                                                    </td>
                                                )}
                                                {i === 6 && (
                                                    <td
                                                        rowSpan={6}
                                                        className="text-center font-bold bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 border-r border-gray-200 dark:border-gray-700 w-16 text-sm"
                                                    >
                                                        <Moon className="w-5 h-5 mx-auto mb-1 text-indigo-500" />
                                                        CHIỀU
                                                    </td>
                                                )}

                                                {/* Cột "Tiết" */}
                                                <td className="text-center font-semibold text-sm border-r border-gray-200 dark:border-gray-700 w-12 py-1">
                                                    {i + 1}
                                                </td>

                                                {/* 7 cột ngày */}
                                                {Array.from({ length: 7 }).map((_, j) => {
                                                    const cell = grid[i][j];
                                                    const dateStr = daysOfWeek.length > 0 ? daysOfWeek[j].format('YYYY-MM-DD') : '';
                                                    const isToday = dateStr === today;
                                                    const todayBg = isToday ? 'bg-yellow-50/50 dark:bg-yellow-900/10' : '';

                                                    if (cell && cell !== 'occupied') {
                                                        return (
                                                            <td
                                                                key={j}
                                                                rowSpan={cell.rowspan}
                                                                className={`border border-gray-200 dark:border-gray-700 p-0 align-top ${todayBg}`}
                                                            >
                                                                {cell.content}
                                                            </td>
                                                        );
                                                    }
                                                    if (cell === 'occupied') return null;
                                                    return (
                                                        <td
                                                            key={j}
                                                            className={`border border-gray-200 dark:border-gray-700 ${todayBg}`}
                                                        ></td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* ===== LEGEND (dưới bảng lịch) ===== */}
                    {hasData && !loading && (
                        <div className="mt-2 sm:mt-3 shrink-0">
                            <ScheduleLegend />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PersonalScheduleModal;
