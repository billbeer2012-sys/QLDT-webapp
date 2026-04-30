/*
 * Đường dẫn file: D:\QLDT-app\client\src\pages\QuanLyDotXetTuyenPage.jsx
 * Cập nhật: 03/04/2026
 * bổ sung ẩn hiện/khóa đợt xét tuyển
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, BookUser, Layers, Loader, Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import moment from 'moment';

import { fetchDotXetTuyens, addDotXetTuyen, updateDotXetTuyen, deleteDotXetTuyen } from '../api/dotxettuyen';
import DotXetTuyenFormDialog from '../features/dot-xet-tuyen/DotXetTuyenFormDialog';
import DeleteDotXetTuyenDialog from '../features/dot-xet-tuyen/DeleteDotXetTuyenDialog';
import ChiTieuTuyenSinhDialog from '../features/dot-xet-tuyen/ChiTieuTuyenSinhDialog';
import ToHopXetTuyenDialog from '../features/dot-xet-tuyen/ToHopXetTuyenDialog';
import { usePageLogger } from '../hooks/usePageLogger';
import { cn } from '../lib/utils';

const QuanLyDotXetTuyenPage = () => {
    usePageLogger('DM đợt xét tuyển');

    const [dotXetTuyens, setDotXetTuyens] = useState([]);
    const [selectedDotXT, setSelectedDotXT] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const user = useAuthStore((state) => state.user);

    const [isChiTieuOpen, setIsChiTieuOpen] = useState(false);
    const [isToHopOpen, setIsToHopOpen] = useState(false);

    const canManage = user?.isAdmin || (user?.isXepTKB && user?.isTuyensinh);
    const canDelete = user?.isAdmin;

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await fetchDotXetTuyens();
            setDotXetTuyens(data);
            setSelectedDotXT(null);
        } catch (error) {
            toast.error('Lỗi: Không thể tải danh sách đợt xét tuyển.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleAddNew = () => { setSelectedDotXT(null); setIsFormOpen(true); };
    const handleEdit = (dotXT) => { setSelectedDotXT(dotXT); setIsFormOpen(true); };
    const handleDelete = (dotXT) => { setSelectedDotXT(dotXT); setIsDeleteConfirmOpen(true); };
    const handleOpenChiTieu = () => {
        if (selectedDotXT) { setIsChiTieuOpen(true); }
    };
    const handleOpenToHop = () => {
        if (selectedDotXT) { setIsToHopOpen(true); }
    };

    const handleSave = async (formData) => {
        const isEditing = !!selectedDotXT;
        const promise = isEditing ? updateDotXetTuyen(selectedDotXT.MaDXT, formData) : addDotXetTuyen(formData);
        await toast.promise(promise, {
            loading: 'Đang xử lý...',
            success: (res) => { loadData(); return res.message; },
            error: (err) => err.response?.data?.message || 'Đã xảy ra lỗi.',
        });
        setIsFormOpen(false);
    };

    const confirmDelete = async () => {
        if (!selectedDotXT) return;
        await toast.promise(deleteDotXetTuyen(selectedDotXT.MaDXT), {
            loading: 'Đang xóa...',
            success: (res) => {
                setIsDeleteConfirmOpen(false);
                loadData();
                return res.message;
            },
            error: (err) => err.response?.data?.message || 'Lỗi khi xóa.',
        });
    };

    const formatDate = (dateString, format = 'DD/MM/YYYY') => dateString ? moment(dateString).format(format) : '';

    const buttonBase = "h-10 flex items-center gap-2 px-4 text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-100 dark:bg-gray-900">
            {/* Premium Page Header */}
            <div className="mb-4">
                <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10">
                        DANH MỤC ĐỢT XÉT TUYỂN
                    </h1>
                </div>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap justify-between items-center mb-4 gap-3">
                <div className="flex flex-wrap gap-2">
                    {canManage && (
                        <button onClick={handleAddNew} className={`${buttonBase} bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800`}>
                            <Plus className="h-4 w-4" /> Thêm mới
                        </button>
                    )}
                    {canManage && (
                        <button onClick={() => selectedDotXT && handleEdit(selectedDotXT)} disabled={!selectedDotXT} className={`${buttonBase} bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600`}>
                            <Edit className="h-4 w-4" /> Chỉnh sửa
                        </button>
                    )}
                    {canDelete && (
                        <button onClick={() => selectedDotXT && handleDelete(selectedDotXT)} disabled={!selectedDotXT} className={`${buttonBase} bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700`}>
                            <Trash2 className="h-4 w-4" /> Xóa
                        </button>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={handleOpenChiTieu} disabled={!selectedDotXT} className={`${buttonBase} bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:from-gray-700 hover:to-gray-800`}>
                        <BookUser className="h-4 w-4" /> Chỉ tiêu TS
                    </button>
                    <button onClick={handleOpenToHop} disabled={!selectedDotXT} className={`${buttonBase} bg-gradient-to-r from-teal-500 to-emerald-600 text-white hover:from-teal-600 hover:to-emerald-700`}>
                        <Layers className="h-4 w-4" /> Tổ hợp XT
                    </button>
                </div>
            </div>

            {/* Table container */}
            <div className="flex-grow overflow-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Loader className="w-10 h-10 animate-spin text-purple-600 mb-2" />
                        <span className="text-sm text-gray-500">Đang tải dữ liệu...</span>
                    </div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-700/30 sticky top-0 z-10 border-b-2 border-gray-200 dark:border-gray-600">
                            <tr>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">ID</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider">Tên ĐXT</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider">Mã ĐXT</th>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">Hết hạn nộp HS</th>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">Ngày xét tuyển</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider">Địa điểm làm thủ tục</th>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">Ngày nhập học</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider">Địa điểm nhập học</th>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">Khóa</th>
                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-wider">Ẩn</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                            {dotXetTuyens.map((dxt) => (
                                <tr
                                    key={dxt.MaDXT}
                                    onClick={() => setSelectedDotXT(dxt)}
                                    className={cn(
                                        "cursor-pointer transition-colors duration-150 hover:bg-purple-50/50 dark:hover:bg-gray-700/30",
                                        selectedDotXT?.MaDXT === dxt.MaDXT && "bg-purple-50 dark:bg-purple-900/20 border-l-4 border-l-purple-500 font-semibold text-purple-700 dark:text-purple-300"
                                    )}
                                >
                                    <td className="py-2.5 px-4 text-center text-sm">{dxt.MaDXT}</td>
                                    <td className="py-2.5 px-4 text-sm">{dxt.DotXT}</td>
                                    <td className="py-2.5 px-4 text-sm">{dxt.Ma_DXT}</td>
                                    <td className="py-2.5 px-4 text-center text-sm">{formatDate(dxt.Ngayketthuc)}</td>
                                    <td className="py-2.5 px-4 text-center text-sm">{formatDate(dxt.NgayXetTuyen)}</td>
                                    <td className="py-2.5 px-4 text-sm">{dxt.DiadiemThutuc}</td>
                                    <td className="py-2.5 px-4 text-center text-sm">{formatDate(dxt.NgayNhapHoc, 'DD/MM/YYYY HH:mm')}</td>
                                    <td className="py-2.5 px-4 text-sm">{dxt.DiadiemNhaphoc}</td>
                                    <td className="py-2.5 px-4 text-center">
                                        {dxt.Lock ? <Lock className="w-4 h-4 mx-auto text-red-500" /> : <Unlock className="w-4 h-4 mx-auto text-green-500" />}
                                    </td>
                                    <td className="py-2.5 px-4 text-center">
                                        {dxt.Hidden ? <EyeOff className="w-4 h-4 mx-auto text-gray-500" /> : <Eye className="w-4 h-4 mx-auto text-blue-500" />}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            <DotXetTuyenFormDialog isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={handleSave} initialData={selectedDotXT} />
            <DeleteDotXetTuyenDialog isOpen={isDeleteConfirmOpen} onClose={() => setIsDeleteConfirmOpen(false)} onConfirm={confirmDelete} dotXetTuyen={selectedDotXT} />
            <ChiTieuTuyenSinhDialog isOpen={isChiTieuOpen} onClose={() => setIsChiTieuOpen(false)} dotXetTuyen={selectedDotXT} />
            <ToHopXetTuyenDialog isOpen={isToHopOpen} onClose={() => setIsToHopOpen(false)} dotXetTuyen={selectedDotXT} />
        </div>
    );
};
export default QuanLyDotXetTuyenPage;
