/*
 * Đường dẫn file: client/src/features/exam-room-management/ExamScheduleModal.jsx
 * Phiên bản: 21/02/2026
 * Tóm tắt:
 * - PHASE 4: MASTER Design System
 * - Blue/Sky gradient modal header
 * - cursor-pointer cho tất cả buttons
 * - Better form input focus states
 * - Smooth animations
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { X, Trash2, Save, Loader, AlertTriangle, Calendar, Clock, MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';

// ========================================
// Helper: Tính Tiết và Số tiết
// ========================================
const calculateTiet = (gio, phut) => {
    const g = parseInt(gio);
    const p = parseInt(phut) || 0;
    const baseHour = g >= 13 ? 13 : 7;
    const baseTiet = g >= 13 ? 7 : 1;
    const minutesFromBase = (g - baseHour) * 60 + p;
    return baseTiet + Math.floor(minutesFromBase / 50);
};

const calculateSotiet = (thoigian) => {
    return Math.ceil(parseInt(thoigian) / 50);
};

// ========================================
// Component: ConflictDialog - Premium styling
// ========================================
const ConflictDialog = ({ conflicts, onConfirm, onCancel }) => {
    const totalCount = conflicts.reduce((sum, c) => sum + c.count, 0);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scale-in">
                {/* Header with warning gradient */}
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4">
                    <div className="flex items-center gap-3 text-white">
                        <div className="p-2 bg-white/20 rounded-xl">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold">Cảnh báo trùng lịch</h3>
                    </div>
                </div>

                <div className="p-6">
                    <p className="mb-4 text-gray-700 dark:text-gray-300">
                        Phòng thi đang xếp lịch có <strong className="text-amber-600">{totalCount}</strong> sinh viên trùng lịch học / lịch thi tại:
                    </p>

                    <ul className="mb-6 text-sm space-y-2 max-h-40 overflow-auto">
                        {conflicts.map((c, i) => (
                            <li key={i} className="flex items-start gap-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                                <span className="px-2 py-0.5 bg-amber-500 text-white text-xs font-medium rounded">
                                    {c.type}
                                </span>
                                <div className="flex-1">
                                    <span className="font-medium text-gray-800 dark:text-gray-200">{c.tenlop}</span>
                                    <span className="text-gray-500 dark:text-gray-400"> - {c.hocphan}</span>
                                    <span className="text-red-600 font-semibold"> ({c.count} SV)</span>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onCancel}
                            className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                        >
                            Thoát
                        </button>
                        <button
                            onClick={onConfirm}
                            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-medium hover:from-amber-600 hover:to-orange-600 cursor-pointer transition-all shadow-lg shadow-amber-500/25"
                        >
                            Vẫn lưu
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ========================================
// Component: DeleteConfirmDialog - Premium styling
// ========================================
const DeleteConfirmDialog = ({ isOpen, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scale-in">
                {/* Header with danger gradient */}
                <div className="bg-gradient-to-r from-red-500 to-rose-600 px-6 py-4">
                    <div className="flex items-center gap-3 text-white">
                        <div className="p-2 bg-white/20 rounded-xl">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold">Cảnh báo xóa dữ liệu</h3>
                    </div>
                </div>

                <div className="p-6">
                    <p className="mb-6 text-gray-700 dark:text-gray-300">
                        Thông tin đã thiết lập Lịch coi thi bị xóa trống. Bạn có chắc chắn xóa không?
                    </p>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onCancel}
                            className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                        >
                            Không
                        </button>
                        <button
                            onClick={onConfirm}
                            className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-rose-700 cursor-pointer transition-all shadow-lg shadow-red-500/25"
                        >
                            Đồng ý
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ========================================
// Component: FormField
// ========================================
const FormField = ({ label, required, children, icon: Icon }) => (
    <div className="flex items-center gap-4">
        <label className="w-28 text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
            {Icon && <Icon className="w-4 h-4 text-gray-400" />}
            {label}
            {required && <span className="text-red-500">*</span>}
        </label>
        <div className="flex-1">
            {children}
        </div>
    </div>
);

// ========================================
// Component: SelectInput
// ========================================
const SelectInput = ({ value, onChange, options, placeholder, disabled, loading, className }) => (
    <div className="relative">
        <select
            value={value}
            onChange={onChange}
            disabled={disabled || loading}
            className={cn(
                "w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl",
                "bg-white dark:bg-gray-700 text-gray-900 dark:text-white",
                "focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all duration-200",
                className
            )}
        >
            <option value="">{placeholder}</option>
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
        {loading && (
            <Loader className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-blue-500" />
        )}
    </div>
);

// ========================================
// Component: ExamScheduleModal
// ========================================
const ExamScheduleModal = ({ isOpen, onClose, onSave, maPT, examType, roomData, maHK, maHP }) => {
    // Form state
    const [ngay, setNgay] = useState('');
    const [gio, setGio] = useState('');
    const [phut, setPhut] = useState('');
    const [thoigian, setThoigian] = useState('');
    const [maNP, setMaNP] = useState('');
    const [maPH, setMaPH] = useState('');
    const [ghichu, setGhichu] = useState('');
    const [maGV1, setMaGV1] = useState('');
    const [maGV2, setMaGV2] = useState('');

    // Data state
    const [roomGroups, setRoomGroups] = useState([]);
    const [availableRooms, setAvailableRooms] = useState([]);
    const [availableTeachers, setAvailableTeachers] = useState([]);

    // Loading state
    const [loading, setLoading] = useState(false);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [loadingTeachers, setLoadingTeachers] = useState(false);

    // Conflict dialog state
    const [showConflictDialog, setShowConflictDialog] = useState(false);
    const [conflicts, setConflicts] = useState([]);

    // Delete confirm dialog state
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    // Options
    const gioOptions = [7, 8, 9, 10, 13, 14, 15, 16];
    const phutOptions = ['00', '15', '30', '45'];
    const thoigianOptions = [45, 60, 90, 120, 150, 180, 210, 240];

    // ========================================
    // Initialize form data from roomData
    // ========================================
    const [isFormInitialized, setIsFormInitialized] = useState(false);

    useEffect(() => {
        if (roomData) {
            // Ngày thi: nếu có thì format, không thì +7 ngày
            if (roomData.Ngaythi) {
                const d = new Date(roomData.Ngaythi);
                setNgay(d.toISOString().split('T')[0]);
            } else {
                const d = new Date();
                d.setDate(d.getDate() + 7);
                setNgay(d.toISOString().split('T')[0]);
            }

            setGio(roomData.Gio?.toString() || '7');
            setPhut(roomData.Phut?.toString().padStart(2, '0') || '00');
            setThoigian(roomData.Thoigian?.toString() || '60');
            setMaPH(roomData.MaPH || '');
            setGhichu(roomData.Ghichu || '');
            setMaGV1(roomData.MaGV1 || '');
            setMaGV2(roomData.MaGV2 || '');

            // Đánh dấu form đã được khởi tạo
            setIsFormInitialized(true);
        }
    }, [roomData]);

    // ========================================
    // Fetch room groups
    // ========================================
    useEffect(() => {
        const fetchRoomGroups = async () => {
            try {
                const response = await axiosInstance.get('/exam-room-management/schedule/room-groups');
                setRoomGroups(response.data);
            } catch (error) {
                console.error('fetchRoomGroups error:', error);
            }
        };
        fetchRoomGroups();
    }, []);

    // ========================================
    // Fetch available rooms when time/group changes
    // ========================================
    const fetchAvailableRooms = useCallback(async () => {
        if (!ngay || !gio || !phut || !thoigian) return;

        setLoadingRooms(true);
        try {
            const tiet = calculateTiet(gio, phut);
            const sotiet = calculateSotiet(thoigian);

            const response = await axiosInstance.get('/exam-room-management/schedule/available-rooms', {
                params: {
                    maNP: maNP || undefined,
                    ngay,
                    tiet,
                    sotiet,
                    examType,
                    excludeMaPT: maPT
                }
            });
            setAvailableRooms(response.data);

            // Giữ lại phòng đã chọn nếu còn trong danh sách
            if (maPH && !response.data.find(r => r.MaPH === maPH)) {
                setMaPH('');
            }
        } catch (error) {
            console.error('fetchAvailableRooms error:', error);
        } finally {
            setLoadingRooms(false);
        }
    }, [ngay, gio, phut, thoigian, maNP, examType, maPT, maPH]);

    // Đảm bảo fetch rooms khi form đã init và dependencies thay đổi
    useEffect(() => {
        if (isFormInitialized && ngay && gio && phut && thoigian) {
            fetchAvailableRooms();
        }
    }, [isFormInitialized, ngay, gio, phut, thoigian, maNP, fetchAvailableRooms]);

    // ========================================
    // Fetch available teachers when time changes
    // ========================================
    const fetchAvailableTeachers = useCallback(async () => {
        if (!ngay || !gio || !phut || !thoigian) return;

        setLoadingTeachers(true);
        try {
            const tiet = calculateTiet(gio, phut);
            const sotiet = calculateSotiet(thoigian);

            const response = await axiosInstance.get('/exam-room-management/schedule/available-teachers', {
                params: {
                    ngay,
                    tiet,
                    sotiet,
                    examType,
                    excludeMaPT: maPT
                }
            });
            setAvailableTeachers(response.data);

            // Giữ lại GV đã chọn nếu còn trong danh sách
            if (maGV1 && !response.data.find(t => t.MaGV === maGV1)) {
                setMaGV1('');
            }
            if (maGV2 && !response.data.find(t => t.MaGV === maGV2)) {
                setMaGV2('');
            }
        } catch (error) {
            console.error('fetchAvailableTeachers error:', error);
        } finally {
            setLoadingTeachers(false);
        }
    }, [ngay, gio, phut, thoigian, examType, maPT, maGV1, maGV2]);

    useEffect(() => {
        fetchAvailableTeachers();
    }, [ngay, gio, phut, thoigian]);

    // ========================================
    // Handlers
    // ========================================
    const handleClear = () => {
        setShowDeleteDialog(true);
    };

    const confirmClear = async () => {
        setShowDeleteDialog(false);
        setLoading(true);
        try {
            await axiosInstance.put(`/exam-room-management/schedule/clear/${maPT}`, { examType });
            toast.success('Xóa lịch thi thành công!');

            // Reset form
            const d = new Date();
            d.setDate(d.getDate() + 7);
            setNgay(d.toISOString().split('T')[0]);
            setGio('7');
            setPhut('00');
            setThoigian('60');
            setMaPH('');
            setGhichu('');
            setMaGV1('');
            setMaGV2('');

            onSave();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Xóa lịch thi thất bại.');
        } finally {
            setLoading(false);
        }
    };

    const cancelClear = () => {
        setShowDeleteDialog(false);
    };

    const handleSave = async (forceSkipConflict = false) => {
        // Validate required fields
        if (!ngay) {
            toast.error('Vui lòng chọn ngày thi.');
            return;
        }
        if (!gio) {
            toast.error('Vui lòng chọn giờ thi.');
            return;
        }
        if (!phut) {
            toast.error('Vui lòng chọn phút.');
            return;
        }
        if (!thoigian) {
            toast.error('Vui lòng chọn thời gian.');
            return;
        }
        if (!maPH) {
            toast.error('Vui lòng chọn phòng thi.');
            return;
        }

        setLoading(true);
        try {
            const tiet = calculateTiet(gio, phut);
            const sotiet = calculateSotiet(thoigian);

            // Kiểm tra trùng lịch sinh viên (nếu chưa skip)
            if (!forceSkipConflict) {
                const conflictRes = await axiosInstance.post('/exam-room-management/schedule/check-student-conflicts', {
                    maPT,
                    ngay,
                    tiet,
                    sotiet,
                    examType,
                    maHK,
                    maHP
                });

                if (conflictRes.data.hasConflict) {
                    setConflicts(conflictRes.data.conflicts);
                    setShowConflictDialog(true);
                    setLoading(false);
                    return;
                }
            }

            // Lưu lịch thi
            await axiosInstance.put(`/exam-room-management/schedule/update/${maPT}`, {
                examType,
                ngay,
                gio,
                phut,
                thoigian,
                maPH,
                maGV1: maGV1 || null,
                maGV2: maGV2 || null,
                ghichu
            });

            toast.success('Cập nhật lịch thi thành công!');
            onSave();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Cập nhật lịch thi thất bại.');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmConflict = () => {
        handleSave(true); // Force save, skip conflict check
    };

    const handleCancelConflict = () => {
        setShowConflictDialog(false);
    };

    // ========================================
    // Render
    // ========================================
    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-scale-in">
                    {/* Header with gradient */}
                    <div className="relative bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-white">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold">CẬP NHẬT LỊCH THI</h2>
                                    <p className="text-sm text-white/70">
                                        Phòng thi: {roomData?.TenPhongthi || maPT}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl cursor-pointer transition-colors"
                            >
                                <X className="w-5 h-5 text-white" />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">
                        {/* Ngày thi */}
                        <FormField label="Ngày thi" required icon={Calendar}>
                            <input
                                type="date"
                                value={ngay}
                                onChange={(e) => setNgay(e.target.value)}
                                className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                            />
                        </FormField>

                        {/* Giờ thi */}
                        <FormField label="Giờ thi" required icon={Clock}>
                            <div className="flex items-center gap-2">
                                <select
                                    value={gio}
                                    onChange={(e) => setGio(e.target.value)}
                                    className="w-20 px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">--</option>
                                    {gioOptions.map(g => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                                <span className="text-gray-500 font-bold">:</span>
                                <select
                                    value={phut}
                                    onChange={(e) => setPhut(e.target.value)}
                                    className="w-20 px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">--</option>
                                    {phutOptions.map(p => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                                <span className="text-sm text-gray-500 mx-2">Thời gian:</span>
                                <select
                                    value={thoigian}
                                    onChange={(e) => setThoigian(e.target.value)}
                                    className="w-28 px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">--</option>
                                    {thoigianOptions.map(t => (
                                        <option key={t} value={t}>{t} phút</option>
                                    ))}
                                </select>
                            </div>
                        </FormField>

                        {/* Nhóm phòng */}
                        <FormField label="Nhóm phòng" icon={MapPin}>
                            <SelectInput
                                value={maNP}
                                onChange={(e) => setMaNP(e.target.value)}
                                options={roomGroups.map(np => ({ value: np.MaNP, label: np.Nhomphong }))}
                                placeholder="-- Tất cả --"
                            />
                        </FormField>

                        {/* Phòng */}
                        <FormField label="Phòng" required icon={MapPin}>
                            <SelectInput
                                value={maPH}
                                onChange={(e) => setMaPH(e.target.value)}
                                options={availableRooms.map(ph => ({ value: ph.MaPH, label: `${ph.Tenphong} (${ph.Socho} chỗ)` }))}
                                placeholder="-- Chọn phòng --"
                                loading={loadingRooms}
                            />
                        </FormField>

                        {/* Ghi chú */}
                        <FormField label="Ghi chú">
                            <input
                                type="text"
                                value={ghichu}
                                onChange={(e) => setGhichu(e.target.value)}
                                className="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                placeholder="Nhập ghi chú (nếu có)"
                            />
                        </FormField>

                        {/* CB coi thi 1 */}
                        <FormField label="CB coi thi 1" icon={Users}>
                            <SelectInput
                                value={maGV1}
                                onChange={(e) => setMaGV1(e.target.value)}
                                options={availableTeachers.map(gv => ({ value: gv.MaGV, label: gv.Hoten }))}
                                placeholder="-- Chọn CB coi thi 1 --"
                                loading={loadingTeachers}
                            />
                        </FormField>

                        {/* CB coi thi 2 */}
                        <FormField label="CB coi thi 2" icon={Users}>
                            <SelectInput
                                value={maGV2}
                                onChange={(e) => setMaGV2(e.target.value)}
                                options={availableTeachers.filter(gv => gv.MaGV !== maGV1).map(gv => ({ value: gv.MaGV, label: gv.Hoten }))}
                                placeholder="-- Chọn CB coi thi 2 --"
                                loading={loadingTeachers}
                            />
                        </FormField>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                        <button
                            onClick={handleClear}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-rose-700 cursor-pointer transition-all disabled:opacity-50 shadow-lg shadow-red-500/25"
                        >
                            <Trash2 className="w-4 h-4" />
                            <span>Xóa</span>
                        </button>
                        <button
                            onClick={() => handleSave(false)}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-sky-500 text-white rounded-xl font-medium hover:from-blue-700 hover:to-sky-600 cursor-pointer transition-all disabled:opacity-50 shadow-lg shadow-blue-500/25"
                        >
                            {loading ? (
                                <Loader className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            <span>Lưu</span>
                        </button>
                        <button
                            onClick={onClose}
                            disabled={loading}
                            className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors disabled:opacity-50"
                        >
                            Thoát
                        </button>
                    </div>
                </div>
            </div>

            {/* Conflict Dialog */}
            {showConflictDialog && (
                <ConflictDialog
                    conflicts={conflicts}
                    onConfirm={handleConfirmConflict}
                    onCancel={handleCancelConflict}
                />
            )}

            {/* Delete Confirm Dialog */}
            <DeleteConfirmDialog
                isOpen={showDeleteDialog}
                onConfirm={confirmClear}
                onCancel={cancelClear}
            />
        </>
    );
};

export default ExamScheduleModal;
