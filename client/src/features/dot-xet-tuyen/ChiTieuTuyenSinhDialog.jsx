/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\dot-xet-tuyen\ChiTieuTuyenSinhDialog.jsx
 * Cập nhật: 10/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Gradient header, backdrop blur overlay
 * - Rounded-2xl container, gradient table header
 * - Upgraded buttons, improved loading state
 */
import React, { useState, useEffect, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Edit, Save, Loader2, Target } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { fetchChiTieu, saveChiTieu } from '../../api/dotxettuyen';
import useAuthStore from '../../store/authStore';

const ChiTieuTuyenSinhDialog = ({ isOpen, onClose, dotXetTuyen }) => {
    const [chiTieuData, setChiTieuData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const user = useAuthStore((state) => state.user);
    const canEdit = user?.isAdmin || (user?.isXepTKB && user?.isTuyensinh);

    const loadChiTieu = useCallback(async () => {
        if (!dotXetTuyen?.MaDXT) return;
        setIsLoading(true);
        try {
            const data = await fetchChiTieu(dotXetTuyen.MaDXT);
            setChiTieuData(data.map(item => ({ ...item, Chitieu: item.Chitieu || '' })));
        } catch (error) {
            toast.error("Lỗi khi tải dữ liệu chỉ tiêu.");
        } finally {
            setIsLoading(false);
        }
    }, [dotXetTuyen]);

    useEffect(() => {
        if (isOpen) {
            loadChiTieu();
            setIsEditing(false);
        }
    }, [isOpen, loadChiTieu]);

    const handleChiTieuChange = (maNG, value) => {
        const newData = chiTieuData.map(item =>
            item.MaNG === maNG ? { ...item, Chitieu: value } : item
        );
        setChiTieuData(newData);
    };

    const handleSave = async () => {
        setIsSaving(true);
        const dataToSave = {
            chiTieuData: chiTieuData,
            dotXT: dotXetTuyen.DotXT
        }
        try {
            const response = await saveChiTieu(dotXetTuyen.MaDXT, dataToSave);
            toast.success(response.message);
            setIsEditing(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu chỉ tiêu thất bại.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col z-50 animate-scale-in">
                    {/* Gradient header */}
                    <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                    <Target className="w-5 h-5" />
                                    Chỉ tiêu tuyển sinh
                                </Dialog.Title>
                                <p className="text-sm text-white/60 mt-0.5">
                                    Đợt xét tuyển: <span className="font-semibold text-white/80">{dotXetTuyen?.DotXT}</span>
                                </p>
                            </div>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
                            </Dialog.Close>
                        </div>
                    </div>

                    <div className="flex-grow overflow-y-auto">
                        <div className="border-b-2 border-gray-200 dark:border-gray-600">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
                                    <span className="text-sm text-gray-500">Đang tải dữ liệu...</span>
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-700/30 sticky top-0 z-10 border-b-2 border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <th className="py-3 px-3 text-center text-xs font-semibold uppercase tracking-wider w-16">STT</th>
                                            <th className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider">Ngành học</th>
                                            <th className="py-3 px-3 text-center text-xs font-semibold uppercase tracking-wider w-28">Chỉ tiêu</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {chiTieuData.map((item, index) => (
                                            <tr key={item.MaNG} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="py-2 px-3 text-center text-sm">{index + 1}</td>
                                                <td className="py-2 px-3 text-sm">{item.Tennganh}</td>
                                                <td className="py-2 px-3">
                                                    <input
                                                        type="number"
                                                        value={item.Chitieu}
                                                        onChange={(e) => handleChiTieuChange(item.MaNG, e.target.value)}
                                                        disabled={!isEditing}
                                                        className="w-full text-center px-2 py-1.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl disabled:bg-gray-50 dark:disabled:bg-gray-700 dark:bg-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                                                        min="0"
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        {canEdit && !isEditing && (
                            <button onClick={() => setIsEditing(true)} className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
                                <Edit className="h-4 w-4" /> Chỉnh sửa
                            </button>
                        )}
                        {canEdit && isEditing && (
                            <button onClick={handleSave} disabled={isSaving} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Lưu
                            </button>
                        )}
                        <Dialog.Close asChild>
                            <button className="px-5 py-2.5 bg-white text-gray-800 rounded-xl hover:bg-gray-100 border-2 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 text-sm font-semibold transition-all duration-200">Đóng</button>
                        </Dialog.Close>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default ChiTieuTuyenSinhDialog;
