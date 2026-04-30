/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\dot-xet-tuyen\DotXetTuyenFormDialog.jsx
 * Cập nhật: 03/04/2026
 * Bổ sung check box ẩn hiện/khóa đợt xét tuyển
 */
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import toast from 'react-hot-toast';
import moment from 'moment';
import { getNextDotXetTuyenId } from '../../api/dotxettuyen';
import { X, Save, CalendarDays } from 'lucide-react';

const DotXetTuyenFormDialog = ({ isOpen, onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});
    const isEditing = !!initialData;

    useEffect(() => {
        const initializeForm = async () => {
            if (isEditing) {
                setFormData({
                    ...initialData,
                    Ngayketthuc: moment(initialData.Ngayketthuc).format('YYYY-MM-DD'),
                    NgayXetTuyen: moment(initialData.NgayXetTuyen).format('YYYY-MM-DD'),
                    NgayBDthutuc: moment(initialData.NgayBDthutuc).format('YYYY-MM-DD'),
                    NgayKTthutuc: moment(initialData.NgayKTthutuc).format('YYYY-MM-DD'),
                    NgayNhapHoc: moment(initialData.NgayNhapHoc).format('YYYY-MM-DDTHH:mm'),
                });
            } else {
                try {
                    const { nextId } = await getNextDotXetTuyenId();
                    setFormData({ MaDXT: nextId, DotXT: '', Ma_DXT: '', Ghichu: '', Ngayketthuc: '', NgayXetTuyen: '', NgayBDthutuc: '', NgayKTthutuc: '', DiadiemThutuc: '', NgayNhapHoc: '', DiadiemNhaphoc: '', Lock: false, Hidden: false });
                } catch (error) { toast.error('Không thể lấy mã Đợt XT tiếp theo.'); }
            }
        };
        if (isOpen) { initializeForm(); setErrors({}); }
    }, [isOpen, initialData, isEditing]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.DotXT) newErrors.DotXT = 'Bắt buộc.';
        if (!formData.Ma_DXT) newErrors.Ma_DXT = 'Bắt buộc.';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) { toast.error('Vui lòng điền Tên đợt XT và Mã đợt.'); return; }
        const dataToSave = {
            ...formData,
            Ngayketthuc: formData.Ngayketthuc ? moment(formData.Ngayketthuc).format('DD/MM/YYYY') : null,
            NgayXetTuyen: formData.NgayXetTuyen ? moment(formData.NgayXetTuyen).format('DD/MM/YYYY') : null,
            NgayBDthutuc: formData.NgayBDthutuc ? moment(formData.NgayBDthutuc).format('DD/MM/YYYY') : null,
            NgayKTthutuc: formData.NgayKTthutuc ? moment(formData.NgayKTthutuc).format('DD/MM/YYYY') : null,
            NgayNhapHoc: formData.NgayNhapHoc ? moment(formData.NgayNhapHoc).format('DD/MM/YYYY HH:mm') : null,
        };
        await onSave(dataToSave);
    };

    const formFields = {
        "MaDXT": { label: "ID", disabled: true },
        "DotXT": { label: "Tên Đợt XT *" },
        "Ma_DXT": { label: "Mã đợt *" },
        "Ghichu": { label: "Ghi chú" },
        "Ngayketthuc": { label: "Hết hạn nộp HS", type: "date" },
        "NgayXetTuyen": { label: "Ngày xét tuyển", type: "date" },
        "NgayBDthutuc": { label: "Bắt đầu làm TT", type: "date" },
        "NgayKTthutuc": { label: "Kết thúc TT", type: "date" },
        "DiadiemThutuc": { label: "Địa điểm làm TT" },
        "NgayNhapHoc": { label: "Ngày nhập học", type: "datetime-local" },
        "DiadiemNhaphoc": { label: "Địa điểm nhập học" },
        "Lock": { label: "Khóa", type: "checkbox" },
        "Hidden": { label: "Ẩn", type: "checkbox" }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[600px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col z-50 animate-scale-in">
                    {/* Gradient header */}
                    <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                <CalendarDays className="w-5 h-5" />
                                {isEditing ? 'Chỉnh sửa' : 'Thêm mới'} Đợt xét tuyển
                            </Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </Dialog.Close>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6">
                        <div className="grid gap-4">
                            {Object.entries(formFields).map(([key, { label, type = "text", disabled = false }]) => (
                                <div key={key} className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor={key} className="text-right text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
                                    {type === 'checkbox' ? (
                                        <div className="col-span-3 flex items-center">
                                            <input
                                                id={key} name={key} type="checkbox"
                                                checked={!!formData[key]} onChange={handleChange} disabled={disabled}
                                                className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                            />
                                        </div>
                                    ) : (
                                        <input
                                            id={key} name={key} type={type}
                                            value={formData[key] || ''} onChange={handleChange} disabled={disabled}
                                            className={`col-span-3 w-full px-3 py-2.5 bg-white dark:bg-gray-700 border-2 ${errors[key] ? 'border-red-400 focus:border-red-500' : 'border-gray-200 dark:border-gray-600 focus:border-blue-500'} rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-500 dark:disabled:bg-gray-700`}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </form>

                    <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        <Dialog.Close asChild>
                            <button type="button" className="px-5 py-2.5 bg-white text-gray-800 rounded-xl hover:bg-gray-100 border-2 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 text-sm font-semibold transition-all duration-200">Hủy</button>
                        </Dialog.Close>
                        <button type="button" onClick={handleSubmit} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
                            <Save className="w-4 h-4" /> Lưu
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
export default DotXetTuyenFormDialog;
