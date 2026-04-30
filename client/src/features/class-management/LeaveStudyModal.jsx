/*
 * Đường dẫn file: client/src/features/class-management/LeaveStudyModal.jsx
 * Tạo mới: 18/03/2026
 * Mô tả: Modal form xử lý sinh viên thôi học.
 * - Dùng Radix Dialog đảm bảo focus trap + z-index cao hơn StudentDetailsModal
 * - Gọi API POST /class-management/students/:maSV/leave-study
 * - Xác nhận trước khi thực hiện
 */
import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, CheckCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const inputCls = "w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const labelCls = "block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1";

const LeaveStudyModal = ({ isOpen, onClose, student, lookups, onSuccess }) => {
    const [formData, setFormData] = useState({
        Quyetdinh: '',
        Ngaybatdau: moment().format('YYYY-MM-DD'),
        MaHKbatdau: '',
        Lydo: '',
        Ghithem: '',
    });
    const [isSaving, setIsSaving] = useState(false);

    if (!student) return null;

    const hocKyList = lookups?.hocKy || [];

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.Quyetdinh.trim()) { toast.error('Vui lòng nhập Quyết định.'); return; }
        if (!formData.Ngaybatdau) { toast.error('Vui lòng nhập Ngày bắt đầu.'); return; }
        if (!formData.MaHKbatdau) { toast.error('Vui lòng chọn Học kỳ bắt đầu.'); return; }
        if (!formData.Lydo.trim()) { toast.error('Vui lòng nhập Lý do.'); return; }

        if (!window.confirm('Sinh viên này chắc chắn thôi học?')) return;

        setIsSaving(true);
        try {
            const response = await axiosInstance.post(
                `/class-management/students/${student.MaSV}/leave-study`,
                formData
            );
            toast.success(response.data.message || 'Đã xử lý thôi học thành công.');
            if (onSuccess) onSuccess();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi xử lý thôi học.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] animate-fade-in" />
                <Dialog.Content
                    className={cn(
                        "fixed z-[100] animate-scale-in focus:outline-none",
                        "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
                        "w-[95vw] max-w-lg",
                        "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
                        "flex flex-col overflow-hidden"
                    )}
                    onPointerDownOutside={(e) => e.preventDefault()}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-600 px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <Dialog.Title className="text-base font-bold text-white text-center tracking-wide">
                            XỬ LÝ SINH VIÊN THÔI HỌC
                        </Dialog.Title>
                        <p className="text-xs text-red-100 text-center mt-1">
                            {student.Holot} {student.Ten} — {student.Maso}
                        </p>
                        <Dialog.Close className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors">
                            <X className="w-5 h-5" />
                        </Dialog.Close>
                    </div>

                    {/* Form Body */}
                    <div className="p-6 space-y-4">
                        <div>
                            <label className={labelCls}>Quyết định <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.Quyetdinh}
                                onChange={e => handleChange('Quyetdinh', e.target.value)}
                                placeholder="Nhập số quyết định..."
                                className={inputCls} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelCls}>Ngày bắt đầu <span className="text-red-500">*</span></label>
                                <input type="date" value={formData.Ngaybatdau}
                                    onChange={e => handleChange('Ngaybatdau', e.target.value)}
                                    className={inputCls} />
                            </div>
                            <div>
                                <label className={labelCls}>Học kỳ bắt đầu <span className="text-red-500">*</span></label>
                                <select value={formData.MaHKbatdau}
                                    onChange={e => handleChange('MaHKbatdau', e.target.value)}
                                    className={inputCls}>
                                    <option value="">- Học kỳ -</option>
                                    {hocKyList.map(hk => (
                                        <option key={hk.MaHK} value={hk.MaHK}>{hk.Hocky}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>Lý do <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.Lydo}
                                onChange={e => handleChange('Lydo', e.target.value)}
                                placeholder="Nhập lý do thôi học..."
                                className={inputCls} />
                        </div>

                        <div>
                            <label className={labelCls}>Ghi chú</label>
                            <input type="text" value={formData.Ghithem}
                                onChange={e => handleChange('Ghithem', e.target.value)}
                                placeholder="Ghi chú thêm (nếu có)..."
                                className={inputCls} />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-800/80 flex items-center justify-end gap-3">
                        <button onClick={handleSubmit} disabled={isSaving}
                            className={cn(
                                "inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 shadow-md",
                                !isSaving
                                    ? "text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                                    : "text-gray-400 bg-gray-200 cursor-not-allowed shadow-none"
                            )}>
                            <CheckCircle className="w-4 h-4" />
                            {isSaving ? 'Đang xử lý...' : 'Đồng ý'}
                        </button>
                        <Dialog.Close asChild>
                            <button className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                                Thoát
                            </button>
                        </Dialog.Close>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default LeaveStudyModal;
