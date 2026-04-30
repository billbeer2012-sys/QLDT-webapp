/*
 * Đường dẫn file: client/src/features/class-score-management/StudentAttendanceModal.jsx
 * Phiên bản: 08/03/2026
 * Tóm tắt:
 * - bổ sung status bar vào các API response
 * - Nút Lưu disable khi chưa thay đổi dữ liệu
 * - Cảnh báo khi đóng form/chọn buổi khác mà chưa lưu
 * - Mobile: combobox auto-size, nút Lưu chỉ hiển thị icon
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    Save, Printer, FileSpreadsheet, X, Users, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ClassStatusBar from '../../components/ui/ClassStatusBar';
//import { usePageLogger } from '../../hooks/usePageLogger';

const StudentAttendanceModal = ({
    isOpen,
    onClose,
    maLHP,
    tenLopHP,
    tenHP,
    disableButtons,
    isTeacher,
    isAdminOrKhaothi,
    classInfo,
    onScoresSaved
}) => {
    //usePageLogger('Điểm danh sinh viên');

    const [schedules, setSchedules] = useState([]);
    const [selectedScheduleId, setSelectedScheduleId] = useState('');
    const [students, setStudents] = useState([]);
    const [loadingSchedules, setLoadingSchedules] = useState(false);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [editedData, setEditedData] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [pendingAction, setPendingAction] = useState(null); // { type: 'close' | 'switchSchedule', value?: scheduleId }
    const originalDataRef = useRef({}); // Snapshot dữ liệu gốc để so sánh thay đổi

    // Filter schedules
    useEffect(() => {
        if (isOpen && maLHP) {
            const fetchSchedules = async () => {
                setLoadingSchedules(true);
                try {
                    const response = await axiosInstance.get(`/class-score/attendance-schedule/${maLHP}`);
                    setSchedules(response.data);
                    if (response.data.length > 0) {
                        setSelectedScheduleId(response.data[0].id);
                    }
                } catch (error) {
                    toast.error('Không thể tải lịch học.');
                } finally {
                    setLoadingSchedules(false);
                }
            };
            fetchSchedules();
        }
    }, [isOpen, maLHP]);

    const activeSchedule = useMemo(() => {
        return schedules.find(s => String(s.id) === String(selectedScheduleId));
    }, [schedules, selectedScheduleId]);

    const fetchStudentsAttendance = useCallback(async () => {
        if (!maLHP || !activeSchedule) return;
        setLoadingStudents(true);
        try {
            const params = {
                ngay: activeSchedule.Ngay,
                buoi: activeSchedule.Buoi
            };
            const response = await axiosInstance.get(`/class-score/attendance-students/${maLHP}`, { params });

            // Tính periodStatus tại thời điểm fetch để auto-fill cho SV đặc biệt
            const pStatus = [false, false, false, false, false];
            const sessionStartMap = { 0: 1, 1: 7, 2: 13 };
            const sessionStart = sessionStartMap[activeSchedule.Buoi] || 1;
            const startTiet = activeSchedule.Tiet;
            const endTiet = activeSchedule.Tiet + activeSchedule.Sotiet - 1;
            for (let i = 0; i < 5; i++) {
                const absPeriod = sessionStart + i;
                if (absPeriod >= startTiet && absPeriod <= endTiet) {
                    pStatus[i] = true;
                }
            }

            // Map Tinhtrang -> Lý do tự động
            const autoLydoMap = {
                1: 'Bảo lưu',    // BL
                2: 'Thôi học',    // TH (Nghỉ)
                3: 'Tốt nghiệp', // TN
            };

            // Cập nhật editedData với dữ liệu khởi tạo
            const initialData = {};
            response.data.forEach(s => {
                const hasExistingData = s.Tiet1 || s.Tiet2 || s.Tiet3 || s.Tiet4 || s.Tiet5 || s.Phep;
                const shouldAutoFill = !hasExistingData && autoLydoMap[s.Tinhtrang];

                const originalSotietvang = s.Sotietvang || 0;
                const row = {
                    Tiet1: s.Tiet1 === 1 || s.Tiet1 === true,
                    Tiet2: s.Tiet2 === 1 || s.Tiet2 === true,
                    Tiet3: s.Tiet3 === 1 || s.Tiet3 === true,
                    Tiet4: s.Tiet4 === 1 || s.Tiet4 === true,
                    Tiet5: s.Tiet5 === 1 || s.Tiet5 === true,
                    Phep: s.Phep === 1 || s.Phep === true,
                    Lydo: s.Lydo || '',
                    Sotietvang: originalSotietvang,
                    Tinhtrang: s.Tinhtrang,
                    TongTietNghi: s.TongTietNghi || 0,       // Tổng tiết nghỉ toàn bộ LHP từ DB
                    OriginalSotietvang: originalSotietvang,   // Số tiết vắng buổi này từ DB (để tính delta)
                };

                // Auto-fill cho SV có tình trạng BL, TH, TN (chỉ khi chưa có dữ liệu cũ)
                if (shouldAutoFill) {
                    for (let i = 0; i < 5; i++) {
                        row[`Tiet${i + 1}`] = pStatus[i];
                    }
                    row.Lydo = autoLydoMap[s.Tinhtrang];
                    row.Sotietvang = pStatus.filter(Boolean).length;
                }

                initialData[s.MaSV] = row;
            });
            setStudents(response.data);
            setEditedData(initialData);
            // Lưu snapshot gốc để so sánh thay đổi
            originalDataRef.current = JSON.parse(JSON.stringify(initialData));
        } catch (error) {
            toast.error('Không thể tải danh sách sinh viên.');
        } finally {
            setLoadingStudents(false);
        }
    }, [maLHP, activeSchedule]);

    useEffect(() => {
        if (selectedScheduleId) {
            fetchStudentsAttendance();
        } else {
            setStudents([]);
            setEditedData({});
        }
    }, [selectedScheduleId, fetchStudentsAttendance]);

    // Helpers cho checkbox Tiết
    const getSessionStartPeriod = (buoi) => {
        if (buoi === 0) return 1; // Sáng
        if (buoi === 1) return 7; // Chiều
        if (buoi === 2) return 13; // Tối
        return 1;
    };

    const periodStatus = useMemo(() => {
        const status = [false, false, false, false, false];
        if (!activeSchedule) return status;

        const startTiet = activeSchedule.Tiet;
        const endTiet = activeSchedule.Tiet + activeSchedule.Sotiet - 1;
        const sessionStart = getSessionStartPeriod(activeSchedule.Buoi);

        for (let i = 0; i < 5; i++) {
            const absPeriod = sessionStart + i;
            if (absPeriod >= startTiet && absPeriod <= endTiet) {
                status[i] = true;
            }
        }
        return status;
    }, [activeSchedule]);

    const handleDataChange = useCallback((maSV, field, value) => {
        setEditedData(prev => {
            const row = { ...prev[maSV], [field]: value };

            // Tính lại số tiết vắng buổi này nếu đổi Tiet
            if (field.startsWith('Tiet')) {
                let count = 0;
                if (row.Tiet1) count++;
                if (row.Tiet2) count++;
                if (row.Tiet3) count++;
                if (row.Tiet4) count++;
                if (row.Tiet5) count++;
                row.Sotietvang = count;
                // Cập nhật TongTietNghi hiển thị = tổng từ DB - gốc buổi này + mới buổi này
                row.TongTietNghi = (row.TongTietNghi - row.OriginalSotietvang + row.Sotietvang) || 0;
                row.OriginalSotietvang = count; // sync lại gốc cho lần edit tiếp

                // Bỏ check Phép nếu không vắng tiết nào
                if (count === 0) {
                    row.Phep = false;
                    row.Lydo = '';
                }
            }

            return {
                ...prev,
                [maSV]: row
            };
        });
    }, []);

    // Kiểm tra dữ liệu có thay đổi so với gốc không
    const hasChanges = useMemo(() => {
        const original = originalDataRef.current;
        const keys = Object.keys(editedData);
        if (keys.length === 0 || Object.keys(original).length === 0) return false;
        for (const maSV of keys) {
            const orig = original[maSV];
            const curr = editedData[maSV];
            if (!orig || !curr) return true;
            // So sánh các field quan trọng
            for (const field of ['Tiet1', 'Tiet2', 'Tiet3', 'Tiet4', 'Tiet5', 'Phep', 'Lydo']) {
                if (orig[field] !== curr[field]) return true;
            }
        }
        return false;
    }, [editedData]);

    // Xử lý đóng form với kiểm tra thay đổi
    const handleClose = useCallback(() => {
        if (hasChanges) {
            setPendingAction({ type: 'close' });
            setShowConfirmDialog(true);
        } else {
            onClose();
        }
    }, [hasChanges, onClose]);

    // Xử lý chuyển buổi học với kiểm tra thay đổi
    const handleScheduleChange = useCallback((newScheduleId) => {
        if (hasChanges) {
            setPendingAction({ type: 'switchSchedule', value: newScheduleId });
            setShowConfirmDialog(true);
        } else {
            setSelectedScheduleId(newScheduleId);
        }
    }, [hasChanges]);

    // Lấy label buổi đang chọn
    const currentScheduleLabel = useMemo(() => {
        return activeSchedule?.Label || selectedScheduleId;
    }, [activeSchedule, selectedScheduleId]);

    // Xử lý khi user chọn "Lưu" trong dialog
    const handleConfirmSave = useCallback(async () => {
        setShowConfirmDialog(false);
        await handleSave();
        // Sau khi lưu xong, thực hiện action đang chờ
        if (pendingAction?.type === 'close') {
            onClose();
        } else if (pendingAction?.type === 'switchSchedule') {
            setSelectedScheduleId(pendingAction.value);
        }
        setPendingAction(null);
    }, [pendingAction, onClose]);

    // Xử lý khi user chọn "Không lưu" trong dialog
    const handleConfirmDiscard = useCallback(() => {
        setShowConfirmDialog(false);
        if (pendingAction?.type === 'close') {
            onClose();
        } else if (pendingAction?.type === 'switchSchedule') {
            setSelectedScheduleId(pendingAction.value);
        }
        setPendingAction(null);
    }, [pendingAction, onClose]);

    // Xử lý khi user chọn "Hủy" trong dialog (quay lại form)
    const handleConfirmCancel = useCallback(() => {
        setShowConfirmDialog(false);
        setPendingAction(null);
    }, []);

    // Toggle ALL tiết cho 1 sinh viên (theo dòng)
    const toggleAllForStudent = useCallback((maSV) => {
        if (disableButtons) return;
        setEditedData(prev => {
            const row = { ...prev[maSV] };

            // Đếm số tiết đang checked (chỉ tính tiết enabled)
            let checkedCount = 0;
            let enabledCount = 0;
            for (let i = 0; i < 5; i++) {
                if (periodStatus[i]) {
                    enabledCount++;
                    if (row[`Tiet${i + 1}`]) checkedCount++;
                }
            }

            // Toggle: nếu đa số đã checked -> bỏ hết, ngược lại -> check hết
            const nextVal = checkedCount < enabledCount;

            for (let i = 0; i < 5; i++) {
                if (periodStatus[i]) {
                    row[`Tiet${i + 1}`] = nextVal;
                } else {
                    row[`Tiet${i + 1}`] = false; // Tiết không enable luôn false
                }
            }

            let count = 0;
            if (row.Tiet1) count++;
            if (row.Tiet2) count++;
            if (row.Tiet3) count++;
            if (row.Tiet4) count++;
            if (row.Tiet5) count++;
            row.Sotietvang = count;
            // Cập nhật TongTietNghi hiển thị
            row.TongTietNghi = (row.TongTietNghi - row.OriginalSotietvang + count) || 0;
            row.OriginalSotietvang = count;

            if (count === 0) {
                row.Phep = false;
                row.Lydo = '';
            }

            return { ...prev, [maSV]: row };
        });
    }, [disableButtons, periodStatus]);

    const handleSave = async () => {
        if (!activeSchedule) return;

        // Validation
        let hasError = false;
        const payload = [];

        for (const maSV of Object.keys(editedData)) {
            const row = editedData[maSV];

            if (row.Phep && !row.Lydo.trim()) {
                const student = students.find(s => s.MaSV === maSV);
                toast.error(`SV ${student?.Maso || maSV} có xin phép nhưng chưa nhập lý do!`);
                hasError = true;
                break;
            }

            payload.push({
                MaSV: maSV,
                Tiet1: row.Tiet1 ? 1 : 0,
                Tiet2: row.Tiet2 ? 1 : 0,
                Tiet3: row.Tiet3 ? 1 : 0,
                Tiet4: row.Tiet4 ? 1 : 0,
                Tiet5: row.Tiet5 ? 1 : 0,
                Phep: row.Phep ? 1 : 0,
                Lydo: row.Lydo,
                Sotietvang: row.Sotietvang  // Lưu số tiết vắng BUỔI NÀY vào DB
            });
        }

        if (hasError) return;

        setIsSaving(true);
        const loadingToast = toast.loading('Đang lưu điểm danh...');

        try {
            await axiosInstance.post('/class-score/save-attendance', {
                maLHP,
                tenLopHP,
                tenHP,
                ngay: activeSchedule.Ngay,
                buoi: activeSchedule.Buoi,
                label: activeSchedule.Label,
                students: payload
            });

            toast.success('Lưu điểm danh thành công!', { id: loadingToast });
            // Refresh lại dữ liệu sau khi lưu (originalDataRef sẽ được cập nhật trong fetchStudentsAttendance)
            await fetchStudentsAttendance();
            if (onScoresSaved) onScoresSaved();
            return true; // Trả về true khi lưu thành công
        } catch (error) {
            toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu.', { id: loadingToast });
            return false;
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="flex flex-col w-[95vw] h-[92vh] max-w-7xl bg-gray-100 dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">

                {/* Gradient Header */}
                <div className="flex-shrink-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white px-5 py-3 shadow-xl shadow-teal-500/15">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">ĐIỂM DANH SINH VIÊN</h1>
                            <p className="text-sm text-white/80 mt-0.5">
                                {tenLopHP} — {tenHP}
                            </p>
                        </div>
                        <button
                            onClick={handleClose}
                            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                            title="Đóng"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800 px-4 py-3 border-b border-gray-200/80 dark:border-gray-700/60 flex items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400 flex-shrink-0 hidden sm:block" />
                        <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100 whitespace-nowrap hidden sm:block">Ngày:</h3>
                        {loadingSchedules ? (
                            <LoadingSpinner size="sm" text="Đang tải..." />
                        ) : (
                            <select
                                value={selectedScheduleId}
                                onChange={(e) => handleScheduleChange(e.target.value)}
                                className="max-w-[55vw] sm:w-64 px-2 sm:px-3 py-2 border-2 border-teal-500/30 rounded-xl bg-white dark:bg-gray-700 text-sm focus:outline-none focus:border-teal-500 transition-colors cursor-pointer font-medium"
                            >
                                {schedules.length === 0 ? (
                                    <option value="">Không có TKB</option>
                                ) : (
                                    schedules.map(s => (
                                        <option key={s.id} value={s.id}>{s.Label}</option>
                                    ))
                                )}
                            </select>
                        )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            onClick={handleSave}
                            disabled={disableButtons || isSaving || !activeSchedule || !hasChanges}
                            className={cn(
                                "flex items-center gap-2 px-3 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                                (disableButtons || !activeSchedule || !hasChanges)
                                    ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none opacity-50"
                                    : "bg-gradient-to-r from-teal-600 to-emerald-500 hover:shadow-xl hover:scale-105 text-white shadow-emerald-500/30"
                            )}
                            title="Lưu điểm danh"
                        >
                            <Save className="w-4 h-4" />
                            <span className="hidden sm:inline">Lưu điểm danh</span>
                        </button>

                    </div>
                </div>

                {/* Table */}
                <div className="flex-grow overflow-auto m-4 border border-gray-200/80 dark:border-gray-700/60 rounded-xl shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
                    {loadingStudents ? (
                        <div className="flex items-center justify-center h-full">
                            <LoadingSpinner size="md" text="Đang tải danh sách..." />
                        </div>
                    ) : students.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                            <Users className="w-10 h-10 mb-2 opacity-30" />
                            <p className="text-sm">Không có dữ liệu sinh viên cho buổi học này</p>
                        </div>
                    ) : (
                        <table className="min-w-full text-sm">
                            <thead className="sticky top-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 z-10 shadow-sm">
                                <tr>
                                    <th className="w-12 px-2 py-3 font-semibold text-xs tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600">STT</th>
                                    <th className="w-16 px-2 py-3 font-semibold text-xs tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600">TTr</th>
                                    <th className="w-24 px-2 py-3 font-semibold text-xs uppercase tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600">Mã số</th>
                                    <th className="w-32 px-3 py-3 font-semibold text-xs uppercase tracking-wider text-left border-b-2 border-gray-200 dark:border-gray-600">Họ lót</th>
                                    <th className="w-20 px-3 py-3 font-semibold text-xs uppercase tracking-wider text-left border-b-2 border-gray-200 dark:border-gray-600">Tên</th>

                                    {/* Cột ALL (toggle theo dòng) */}
                                    <th className="w-14 px-1 py-3 font-semibold text-xs tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">ALL</th>

                                    {/* Các cột Checkbox Tiết */}
                                    {[0, 1, 2, 3, 4].map((i) => (
                                        <th key={i} className="w-14 px-1 py-3 font-semibold text-xs text-gray-600 dark:text-gray-300 text-center border-b-2 border-gray-200 dark:border-gray-600">
                                            Tiết {i + 1}
                                        </th>
                                    ))}

                                    <th className="w-20 px-2 py-3 font-semibold text-xs tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600 text-amber-600">Có phép</th>
                                    <th className="min-w-[160px] px-3 py-3 font-semibold text-xs uppercase tracking-wider text-left border-b-2 border-gray-200 dark:border-gray-600">Lý do nghỉ học</th>
                                    <th className="w-24 px-2 py-3 font-semibold text-xs uppercase tracking-wider text-center border-b-2 border-gray-200 dark:border-gray-600 text-red-600">Tổng tiết nghỉ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {students.map((student, index) => {
                                    const rowData = editedData[student.MaSV] || {};
                                    const isRest = student.Tinhtrang === 2 || student.Tinhtrang === 3;

                                    // Bôi đỏ nếu số tiết vắng > 0
                                    const hasAbsence = rowData.Sotietvang > 0;

                                    return (
                                        <tr key={student.MaSV} className={cn(
                                            "hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors",
                                            hasAbsence && "bg-amber-50/30 dark:bg-amber-900/10"
                                        )}>
                                            <td className="px-2 py-2 text-center text-sm font-medium text-gray-500">{index + 1}</td>
                                            <td className="px-2 py-2 text-center">
                                                {student.Tinhtrang === 0 ? <span className="text-emerald-500 font-bold">✓</span> :
                                                    student.Tinhtrang === 1 ? <span className="text-amber-500 font-semibold">BL</span> :
                                                        student.Tinhtrang === 2 ? <span className="text-red-500 font-semibold">Nghỉ</span> :
                                                            student.Tinhtrang === 3 ? <span className="text-blue-500 font-semibold">TN</span> : ''}
                                            </td>
                                            <td className={cn("px-2 py-2 text-center text-sm tabular-nums", isRest && "line-through text-gray-400")}>{student.Maso}</td>
                                            <td className={cn("px-3 py-2 text-sm", isRest && "line-through text-gray-400")}>{student.Holot}</td>
                                            <td className={cn("px-3 py-2 text-sm font-medium", isRest && "line-through text-gray-400")}>{student.Ten}</td>

                                            {/* Cột ALL (toggle theo dòng) */}
                                            <td className="px-1 py-2 text-center bg-indigo-50/50 dark:bg-indigo-900/10">
                                                <input
                                                    type="checkbox"
                                                    checked={hasAbsence && periodStatus.filter((p, i) => p && rowData[`Tiet${i + 1}`]).length === periodStatus.filter(p => p).length}
                                                    disabled={isRest || disableButtons}
                                                    onChange={() => toggleAllForStudent(student.MaSV)}
                                                    className={cn(
                                                        "w-4 h-4 rounded border-indigo-400",
                                                        (!isRest && !disableButtons) ? "text-indigo-600 focus:ring-indigo-500 cursor-pointer" : "opacity-30 cursor-not-allowed"
                                                    )}
                                                    title="Đánh dấu vắng tất cả tiết"
                                                />
                                            </td>

                                            {/* Render 5 cột tiết */}
                                            {[0, 1, 2, 3, 4].map(i => {
                                                const field = `Tiet${i + 1}`;
                                                const checked = !!rowData[field];
                                                const enabled = periodStatus[i] && !isRest && !disableButtons;

                                                return (
                                                    <td key={i} className={cn("px-1 py-2 text-center", !periodStatus[i] && "bg-gray-50/50 dark:bg-gray-800/80")}>
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            disabled={!enabled}
                                                            onChange={(e) => handleDataChange(student.MaSV, field, e.target.checked)}
                                                            className={cn(
                                                                "w-4 h-4 rounded border-gray-300",
                                                                enabled ? "text-red-500 focus:ring-red-500 cursor-pointer" : "opacity-30 cursor-not-allowed"
                                                            )}
                                                            title={!periodStatus[i] ? "Tiết này không có trong lịch học" : "Đánh dấu vắng"}
                                                        />
                                                    </td>
                                                );
                                            })}

                                            <td className="px-2 py-2 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={!!rowData.Phep}
                                                    disabled={!hasAbsence || isRest || disableButtons}
                                                    onChange={(e) => handleDataChange(student.MaSV, 'Phep', e.target.checked)}
                                                    className={cn(
                                                        "w-4 h-4 rounded border-amber-300",
                                                        (hasAbsence && !isRest && !disableButtons) ? "text-amber-500 focus:ring-amber-500 cursor-pointer" : "opacity-30 cursor-not-allowed"
                                                    )}
                                                />
                                            </td>

                                            <td className="px-1 py-1 text-center">
                                                <input
                                                    type="text"
                                                    value={rowData.Lydo || ''}
                                                    onChange={(e) => handleDataChange(student.MaSV, 'Lydo', e.target.value)}
                                                    disabled={(!hasAbsence && !rowData.Phep) || isRest || disableButtons}
                                                    placeholder={rowData.Phep ? "Bắt buộc nhập lý do..." : hasAbsence ? "Nhập lý do (nếu có)..." : ""}
                                                    className={cn(
                                                        "w-full px-2 py-1 border rounded text-sm transition-colors",
                                                        hasAbsence || rowData.Phep
                                                            ? (disableButtons
                                                                ? "bg-gray-50 border-gray-200"
                                                                : rowData.Phep
                                                                    ? "border-amber-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-amber-50/20"
                                                                    : "border-gray-300 focus:outline-none focus:border-gray-400 bg-white dark:bg-gray-700"
                                                            )
                                                            : "bg-transparent border-transparent cursor-not-allowed opacity-50"
                                                    )}
                                                />
                                            </td>

                                            <td className="px-2 py-2 text-center text-sm font-bold text-red-600">
                                                {rowData.TongTietNghi > 0 ? rowData.TongTietNghi : ''}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Status Bar */}
                <ClassStatusBar classInfo={classInfo} />
            </div>

            {/* Confirm Dialog khi có thay đổi chưa lưu */}
            {showConfirmDialog && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 max-w-md w-[90vw] animate-scale-in">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">
                            Dữ liệu chưa được lưu
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                            Dữ liệu điểm danh buổi <strong className="text-teal-600 dark:text-teal-400">{currentScheduleLabel}</strong> chưa được lưu. Thầy/cô có lưu hay không?
                        </p>
                        <div className="flex items-center justify-end gap-3">
                            <button
                                onClick={handleConfirmCancel}
                                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-colors cursor-pointer"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleConfirmDiscard}
                                className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-xl transition-colors cursor-pointer"
                            >
                                Không lưu
                            </button>
                            <button
                                onClick={handleConfirmSave}
                                className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-500 hover:shadow-lg rounded-xl transition-all cursor-pointer"
                            >
                                Lưu
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentAttendanceModal;
