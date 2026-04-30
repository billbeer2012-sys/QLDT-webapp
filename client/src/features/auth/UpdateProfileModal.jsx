/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\auth\UpdateProfileModal.jsx
 * Cập nhật: 06/03/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Gradient card header (Blue -> Violet)
 * - Premium rounded-2xl container với shadow-2xl
 * - Upgraded inputs (border-2, focus ring, icons)
 * - Lấy danh mục Học vị từ API và cho phép cập nhật.
 * - Hiển thị quyền và ảnh đại diện chuyên nghiệp
 */

import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import { User, Briefcase, Phone, Mail, Save, UserCog, Loader2, BadgeCheck, X, ChevronDown, GraduationCap } from 'lucide-react';
import { cn } from '../../lib/utils';
import { usePageLogger } from '../../hooks/usePageLogger';

// Component ảnh đại diện với logic fallback
const ProfilePicture = ({ maso }) => {
    const [imageSrc, setImageSrc] = useState(maso ? `https://camauvkc.edu.vn/Images/HinhGV/${maso}.jpg` : '');
    const [error, setError] = useState(false);

    useEffect(() => {
        if (maso) {
            setImageSrc(`https://camauvkc.edu.vn/Images/HinhGV/${maso}.jpg`);
            setError(false);
        }
    }, [maso]);

    const handleImageError = () => {
        if (!imageSrc.endsWith('.png')) {
            setImageSrc(`https://camauvkc.edu.vn/Images/HinhGV/${maso}.png`);
        } else {
            setError(true);
        }
    };

    if (error || !maso) {
        return (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center ring-4 ring-offset-4 ring-blue-500/30 dark:ring-offset-gray-800 shadow-lg mb-3 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <User className="w-12 h-12 sm:w-14 sm:h-14 text-gray-400 group-hover:scale-110 transition-transform duration-300" />
            </div>
        );
    }

    return (
        <div className="relative group mb-3">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full opacity-75 group-hover:opacity-100 transition duration-300 blur-sm"></div>
            <img
                src={imageSrc}
                onError={handleImageError}
                alt="Ảnh đại diện"
                className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-4 ring-white dark:ring-gray-800 shadow-xl transform transition duration-300 group-hover:scale-[1.02]"
            />
        </div>
    );
};

const UpdateProfileModal = ({ open, onOpenChange }) => {
    //usePageLogger('Cập nhật thông tin user modal');
    // Chỉ ghi log khi modal thực sự mở
    usePageLogger(open ? 'Thông tin tài khoản' : null);

    const [formData, setFormData] = useState({
        chuyenNganh: '',
        dienThoai: '',
        email: '',
        maHV: ''
    });
    const [initialData, setInitialData] = useState(null);
    const [danhMucHocVi, setDanhMucHocVi] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Fetch dữ liệu khi modal mở
    useEffect(() => {
        if (open) {
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    // Start 2 request song song
                    const [profileRes, hocviRes] = await Promise.all([
                        axiosInstance.get('/user/profile'),
                        axiosInstance.get('/user/hocvi')
                    ]);

                    setDanhMucHocVi(hocviRes.data || []);

                    const data = profileRes.data;
                    setFormData({
                        chuyenNganh: data.Chuyennganh || '',
                        dienThoai: data.Dienthoai || '',
                        email: data.Email || '',
                        maHV: data.MaHV || ''
                    });
                    setInitialData({
                        maso: data.Maso,
                        hoTen: `${data.Holot} ${data.Ten}`,
                        isAdmin: data.isAdmin,
                        isXepTKB: data.isXepTKB,
                        isKhaothi: data.isKhaothi,
                        isHssv: data.isHssv,
                        isTuyensinh: data.isTuyensinh,
                        isKetoan: data.isKetoan,
                        Nhapdiem: data.Nhapdiem,
                        isVC: data.isVC
                    });
                } catch (error) {
                    toast.error('Không thể tải thông tin cá nhân.');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        } else {
            // Reset form when closed to ensure freshness next time
            setFormData({ chuyenNganh: '', dienThoai: '', email: '', maHV: '' });
            setInitialData(null);
        }
    }, [open]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                ...formData,
                maHV: formData.maHV ? formData.maHV : null
            };
            const { data } = await axiosInstance.put('/user/profile', payload);
            toast.success(data.message);
            onOpenChange(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu thông tin thất bại.');
        } finally {
            setIsSaving(false);
        }
    };

    // Tạo danh sách quyền format quyền1 / quyền2 based trên initialData
    const getRolesDisplay = () => {
        if (!initialData) return '';
        const roles = [];
        if (initialData.isAdmin === 1) roles.push('Admin');
        if (initialData.isXepTKB === 1) roles.push('CBQL');
        if (initialData.isKhaothi === 1) roles.push('Khảo thí/Giáo vụ');
        if (initialData.isHssv === 1) roles.push('Công tác SV');
        if (initialData.isTuyensinh === 1) roles.push('Tuyển sinh');
        if (initialData.isKetoan === 1) roles.push('Kế toán');
        if (initialData.Nhapdiem === 1) roles.push('Giảng viên');
        if (initialData.isVC === 1) roles.push('Viên chức');

        return roles.length > 0 ? roles.join(' / ') : 'Không có quyền';
    };

    const inputClass = cn(
        "mt-1.5 block w-full px-4 py-2.5 text-sm font-medium",
        "border-2 border-gray-200 dark:border-gray-600 rounded-xl",
        "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200",
        "focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10",
        "transition-all duration-200 appearance-none pointer-events-auto"
    );

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className={cn(
                    "fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-50",
                    "w-[95vw] max-w-xl max-h-[90vh]",
                    "bg-gray-50 dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700",
                    "p-0 animate-scale-in focus:outline-none overflow-y-auto overflow-x-hidden"
                )}>
                    {/* Header Gradient */}
                    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 sm:px-8 py-4 sm:py-6 relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />

                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm shadow-inner">
                                    <UserCog className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                                </div>
                                <div>
                                    <Dialog.Title className="text-xl sm:text-2xl font-bold text-white uppercase tracking-wide">
                                        THÔNG TIN TÀI KHOẢN
                                    </Dialog.Title>
                                </div>
                            </div>
                        </div>
                        <Dialog.Close asChild>
                            <button className="absolute top-4 right-4 z-20 p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                                <X className="w-5 h-5 sm:w-6 sm:h-6" />
                            </button>
                        </Dialog.Close>
                    </div>

                    <div className="p-6 sm:p-8 pt-0 mt-6 relative z-10">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-48 mt-12">
                                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-2" />
                                <span className="text-sm text-gray-500">Đang tải thông tin...</span>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6 relative z-10">

                                <div className="flex flex-col items-center -mt-16 sm:-mt-20 mb-2 z-10">
                                    <ProfilePicture maso={initialData?.maso} />
                                    <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">{initialData?.hoTen}</h2>
                                    <p className="text-gray-500 dark:text-gray-400 font-medium text-xs sm:text-sm flex items-center gap-1.5 bg-white shadow-sm border border-gray-100 dark:border-gray-700 dark:bg-gray-800 px-3 py-1 rounded-full mt-2">
                                        <BadgeCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                        {initialData?.maso}
                                    </p>
                                    <p className="mt-2 text-center text-[13px] sm:text-sm text-indigo-600 dark:text-indigo-400 font-medium tracking-wide">
                                        Quyền hạn: {getRolesDisplay()}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                    <div>
                                        <label htmlFor="maHV" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                            <GraduationCap className="w-4 h-4 inline mr-1.5 text-orange-500" />
                                            Học vị
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="maHV"
                                                name="maHV"
                                                value={formData.maHV}
                                                onChange={handleChange}
                                                className={inputClass}
                                            >
                                                <option value="">-- Không có --</option>
                                                {danhMucHocVi.map(hv => (
                                                    <option key={hv.MaHV} value={hv.MaHV}>{hv.Hocvi}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="chuyenNganh" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                            <Briefcase className="w-4 h-4 inline mr-1.5 text-blue-500" />
                                            Chuyên ngành
                                        </label>
                                        <input
                                            id="chuyenNganh"
                                            name="chuyenNganh"
                                            type="text"
                                            value={formData.chuyenNganh}
                                            onChange={handleChange}
                                            className={inputClass}
                                            placeholder="Nhập chuyên ngành..."
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                    <div>
                                        <label htmlFor="dienThoai" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                            <Phone className="w-4 h-4 inline mr-1.5 text-green-500" /> Điện thoại
                                        </label>
                                        <input
                                            id="dienThoai"
                                            name="dienThoai"
                                            type="text"
                                            value={formData.dienThoai}
                                            onChange={handleChange}
                                            className={inputClass}
                                            placeholder="Nhập số điện thoại..."
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                            <Mail className="w-4 h-4 inline mr-1.5 text-red-500" /> Email
                                        </label>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={inputClass}
                                            placeholder="Nhập địa chỉ email..."
                                        />
                                    </div>
                                </div>

                                <p className="text-xs sm:text-sm text-center mt-1 sm:mt-2 text-yellow-900 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/10 py-2.5 px-3 rounded-xl border border-yellow-200 dark:border-yellow-800/40 font-medium">
                                    ⚠️ <strong>Lưu ý:</strong> Vui lòng cập nhật Email chính xác để sử dụng tính năng "Đăng nhập bằng Google" và "Quên mật khẩu".
                                </p>

                                {/* Buttons */}
                                <div className="flex justify-end gap-3 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-700 mt-2 sm:mt-4">
                                    <Dialog.Close asChild>
                                        <button
                                            type="button"
                                            className="px-5 py-2.5 sm:px-6 text-sm font-bold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200"
                                        >
                                            Hủy
                                        </button>
                                    </Dialog.Close>
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="flex items-center justify-center gap-2 px-6 py-2.5 sm:px-8 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-70 disabled:shadow-none transition-all duration-200 transform active:scale-95"
                                    >
                                        {isSaving ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Save className="w-4 h-4 sm:w-5 sm:h-5" />}
                                        <span>Lưu thay đổi</span>
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default UpdateProfileModal;
