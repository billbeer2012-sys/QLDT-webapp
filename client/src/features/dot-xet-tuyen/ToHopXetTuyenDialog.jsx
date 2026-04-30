/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\dot-xet-tuyen\ToHopXetTuyenDialog.jsx
 * Cập nhật: 10/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Gradient header, backdrop blur overlay
 * - Rounded-2xl container, gradient table header
 * - Upgraded selects, inputs, buttons
 * - Animations and transitions
 */
import React, { useState, useEffect, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Plus, Edit, Save, Trash2, Loader2, Layers } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { fetchNganhHocCoChiTieu, fetchAllToHopMon, fetchToHopDaGan, saveToHop } from '../../api/dotxettuyen';
import useAuthStore from '../../store/authStore';

const ToHopXetTuyenDialog = ({ isOpen, onClose, dotXetTuyen }) => {
    const [nganhHocList, setNganhHocList] = useState([]);
    const [allToHopList, setAllToHopList] = useState([]);
    const [selectedNganh, setSelectedNganh] = useState('');
    const [toHopData, setToHopData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const user = useAuthStore((state) => state.user);
    const canEdit = user?.isAdmin || (user?.isXepTKB && user?.isTuyensinh);

    const loadInitialData = useCallback(async () => {
        if (!dotXetTuyen?.MaDXT) return;
        setIsLoading(true);
        try {
            const [nganhHocRes, allToHopRes] = await Promise.all([
                fetchNganhHocCoChiTieu(dotXetTuyen.MaDXT),
                fetchAllToHopMon()
            ]);
            setNganhHocList(nganhHocRes);
            setAllToHopList(allToHopRes);
            if (nganhHocRes.length > 0) {
                setSelectedNganh(nganhHocRes[0].MaNG);
            } else {
                setToHopData([]);
            }
        } catch (error) {
            toast.error("Lỗi khi tải dữ liệu khởi tạo.");
        } finally {
            setIsLoading(false);
        }
    }, [dotXetTuyen]);

    useEffect(() => {
        if (isOpen) {
            loadInitialData();
            setIsEditing(false);
        }
    }, [isOpen, loadInitialData]);

    useEffect(() => {
        const loadToHopDaGan = async () => {
            if (selectedNganh && dotXetTuyen?.MaDXT) {
                setIsLoading(true);
                try {
                    const data = await fetchToHopDaGan(dotXetTuyen.MaDXT, selectedNganh);
                    setToHopData(data);
                } catch (error) {
                    toast.error("Lỗi khi tải tổ hợp của ngành.");
                    setToHopData([]);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadToHopDaGan();
        setIsEditing(false);
    }, [selectedNganh, dotXetTuyen]);

    const handleDataChange = (index, field, value) => {
        const newData = [...toHopData];
        newData[index] = { ...newData[index], [field]: value };

        if (field === 'MaTHXT') {
            const selectedToHop = allToHopList.find(th => th.MaTHXT === value);
            newData[index].TohopXT = selectedToHop ? selectedToHop.TohopXT : '';
        }

        setToHopData(newData);
    };

    const handleAddNewRow = () => {
        setToHopData([...toHopData, { MaTHXT: '', TT: '', isNew: true }]);
    };

    const handleRemoveRow = (index) => {
        const newData = toHopData.filter((_, i) => i !== index);
        setToHopData(newData);
    };

    const handleSave = async () => {
        for (const item of toHopData) {
            if (item.MaTHXT && !item.TT) {
                toast.error(`Vui lòng nhập Thứ tự cho tổ hợp "${item.TohopXT}".`);
                return;
            }
            if (!item.MaTHXT && item.TT) {
                toast.error(`Vui lòng chọn Tổ hợp XT cho dòng có thứ tự "${item.TT}".`);
                return;
            }
        }

        setIsSaving(true);
        try {
            const tenNganh = nganhHocList.find(n => n.MaNG === selectedNganh)?.Tennganh || '';
            const payload = {
                maDxt: dotXetTuyen.MaDXT,
                maNganh: selectedNganh,
                toHopData: toHopData,
                dotXT: dotXetTuyen.DotXT,
                tenNganh: tenNganh,
            };
            const response = await saveToHop(payload);
            toast.success(response.message);
            setIsEditing(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu thất bại.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col z-50 animate-scale-in">
                    {/* Gradient header */}
                    <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                    <Layers className="w-5 h-5" />
                                    Tổ hợp xét tuyển theo Ngành học
                                </Dialog.Title>
                                <p className="text-sm text-white/60 mt-0.5">Đợt xét tuyển: <span className="font-semibold text-white/80">{dotXetTuyen?.DotXT}</span></p>
                            </div>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
                            </Dialog.Close>
                        </div>
                    </div>

                    {/* Ngành học selector */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        <div className="grid grid-cols-3 gap-4 items-center">
                            <label htmlFor="nganh-hoc-select" className="text-sm font-semibold text-gray-700 dark:text-gray-300 col-span-1">Ngành học</label>
                            <select
                                id="nganh-hoc-select"
                                value={selectedNganh}
                                onChange={(e) => setSelectedNganh(e.target.value)}
                                className="col-span-2 w-full px-3 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl dark:bg-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                            >
                                {nganhHocList.map(nganh => (
                                    <option key={nganh.MaNG} value={nganh.MaNG}>{nganh.Tennganh}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="flex-grow overflow-y-auto">
                        <div className="border-b-2 border-gray-200 dark:border-gray-600">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-teal-500 mb-2" />
                                    <span className="text-sm text-gray-500">Đang tải dữ liệu...</span>
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-700/30 sticky top-0 z-10 border-b-2 border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <th className="py-3 px-3 text-center text-xs font-semibold uppercase tracking-wider w-16">STT</th>
                                            <th className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider">Tổ hợp xét tuyển</th>
                                            <th className="py-3 px-3 text-center text-xs font-semibold uppercase tracking-wider w-24">TT</th>
                                            {isEditing && <th className="py-3 px-3 text-center text-xs font-semibold uppercase tracking-wider w-16">Xóa</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {toHopData.map((item, index) => (
                                            <tr key={index} className="hover:bg-teal-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="py-2 px-3 text-center text-sm">{index + 1}</td>
                                                <td className="py-2 px-3">
                                                    <select
                                                        value={item.MaTHXT}
                                                        onChange={(e) => handleDataChange(index, 'MaTHXT', e.target.value)}
                                                        disabled={!isEditing}
                                                        className="w-full px-2 py-1.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl disabled:bg-gray-50 dark:disabled:bg-gray-700 dark:bg-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                                                    >
                                                        <option value="">-- Chọn tổ hợp --</option>
                                                        {allToHopList.map(th => (
                                                            <option key={th.MaTHXT} value={th.MaTHXT}>{th.TohopXT}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <input
                                                        type="number"
                                                        value={item.TT}
                                                        onChange={(e) => handleDataChange(index, 'TT', e.target.value)}
                                                        disabled={!isEditing}
                                                        className="w-full text-center px-2 py-1.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl disabled:bg-gray-50 dark:disabled:bg-gray-700 dark:bg-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                                                        min="1"
                                                    />
                                                </td>
                                                {isEditing && (
                                                    <td className="py-2 px-3 text-center">
                                                        <button onClick={() => handleRemoveRow(index)} className="p-1.5 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    {canEdit && isEditing && (
                        <div className="px-4 pt-3">
                            <button onClick={handleAddNewRow} className="text-sm text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 flex items-center gap-1 font-medium transition-colors">
                                <Plus className="w-4 h-4" /> Thêm dòng
                            </button>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        {canEdit && !isEditing && (
                            <button onClick={() => setIsEditing(true)} className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
                                <Edit className="h-4 w-4" /> Chỉnh sửa
                            </button>
                        )}
                        {canEdit && isEditing && (
                            <button onClick={handleSave} disabled={isSaving} className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl hover:from-teal-600 hover:to-emerald-700 disabled:opacity-50 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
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

export default ToHopXetTuyenDialog;
