/*
 * Đường dẫn file: D:\QLDT-app\client\src\pages\DanhMucLopHocPage.jsx
 * Cập nhật: 10/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Gradient page header, rounded-2xl containers
 * - Upgraded table with gradient thead, hover transitions
 * - Premium action buttons with gradients
 * - Improved form inputs and select styling
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { Edit, Save, X, Loader2, GraduationCap, Users } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { fetchKhoaHocList, fetchLopHocList, fetchDataSources, updateLopHocList } from '../api/danhmuc-lophoc';
import _ from 'lodash';
//Bước 1: Bổ sung Import hook
import { usePageLogger } from '../hooks/usePageLogger';


const inputStyles = "w-full text-left px-2.5 py-1.5 border-2 border-gray-200 rounded-lg disabled:bg-gray-50 dark:disabled:bg-gray-700 dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200";
const selectStyles = "w-full px-2.5 py-1.5 border-2 border-gray-200 rounded-lg disabled:bg-gray-50 dark:disabled:bg-gray-700 dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200";

const DanhMucLopHocPage = () => {
    //Bước 2: Gọi ghi log
    // Tên '...' sẽ được ghi vào cột 'Cuaso'
    usePageLogger('DM lớp SH');

    const [khoaHocList, setKhoaHocList] = useState([]);
    const [selectedKhoaHoc, setSelectedKhoaHoc] = useState('');
    const [lopHocList, setLopHocList] = useState([]);
    const [originalLopHocList, setOriginalLopHocList] = useState([]);
    const [dataSources, setDataSources] = useState({ giaoVien: [], nganhHoc: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const user = useAuthStore(state => state.user);

    const canEdit = useMemo(() => user?.isAdmin || (user?.isXepTKB && user?.isKhaothi), [user]);

    const loadInitialData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [khoaHocRes, dataSourcesRes] = await Promise.all([fetchKhoaHocList(), fetchDataSources()]);
            setKhoaHocList(khoaHocRes);
            setDataSources(dataSourcesRes);
            if (khoaHocRes.length > 0) {
                setSelectedKhoaHoc(khoaHocRes[0].MaKH);
            }
        } catch (error) {
            toast.error("Lỗi khi tải dữ liệu khởi tạo.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    useEffect(() => {
        const loadLopHoc = async () => {
            if (selectedKhoaHoc) {
                setIsLoading(true);
                try {
                    const data = await fetchLopHocList(selectedKhoaHoc);
                    setLopHocList(data);
                    setOriginalLopHocList(_.cloneDeep(data));
                } catch (error) {
                    toast.error("Lỗi khi tải danh sách lớp học.");
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadLopHoc();
    }, [selectedKhoaHoc]);

    const handleRowChange = (mal, field, value) => {
        const newList = lopHocList.map(lop => {
            if (lop.MaL === mal) {
                return { ...lop, [field]: value };
            }
            return lop;
        });
        setLopHocList(newList);
    };

    const handleEditClick = () => {
        setIsEditing(true);
    };

    const handleCancelClick = () => {
        setLopHocList(_.cloneDeep(originalLopHocList));
        setIsEditing(false);
    };

    const handleSaveClick = async () => {
        setIsSaving(true);
        const updatedLops = lopHocList.filter((lop, index) => {
            return !_.isEqual(lop, originalLopHocList[index]);
        });

        if (updatedLops.length === 0) {
            toast.success("Không có thay đổi nào để lưu.");
            setIsEditing(false);
            setIsSaving(false);
            return;
        }

        try {
            const response = await updateLopHocList(updatedLops);
            toast.success(response.message);
            setOriginalLopHocList(_.cloneDeep(lopHocList));
            setIsEditing(false);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lưu thất bại.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-100 dark:bg-gray-900">
            {/* Premium Page Header */}
            <div className="mb-4">
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-3">
                        <GraduationCap className="w-7 h-7" />
                        DANH MỤC LỚP SINH HOẠT
                    </h1>
                </div>
            </div>

            {/* Control Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                    <label htmlFor="khoa-hoc-select" className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap flex items-center gap-2">
                        <Users className="w-4 h-4 text-teal-500" />
                        Khóa đào tạo:
                    </label>
                    <select id="khoa-hoc-select" value={selectedKhoaHoc} onChange={e => setSelectedKhoaHoc(e.target.value)} className={selectStyles + " max-w-xs"}>
                        {khoaHocList.map(kh => <option key={kh.MaKH} value={kh.MaKH}>{kh.Khoahoc}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    {canEdit && !isEditing && (
                        <button onClick={handleEditClick} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-sm transition-all duration-200">
                            <Edit className="h-4 w-4" />Chỉnh sửa
                        </button>
                    )}
                    {canEdit && isEditing && (
                        <>
                            <button onClick={handleSaveClick} disabled={isSaving} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 shadow-sm transition-all duration-200">
                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Lưu thay đổi
                            </button>
                            <button onClick={handleCancelClick} disabled={isSaving} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 transition-all duration-200">
                                <X className="h-4 w-4" />Hủy bỏ
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Table Container */}
            <div className="flex-grow overflow-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Loader2 className="w-10 h-10 animate-spin text-teal-600 mb-2" />
                        <span className="text-sm text-gray-500">Đang tải dữ liệu...</span>
                    </div>
                ) : (
                    <table className="min-w-[1200px] w-full bg-white dark:bg-gray-800">
                        <thead className="sticky top-0 z-10">
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800 text-white">
                                <th className="py-3 px-3 w-12 text-sm font-semibold">STT</th>
                                <th className="py-3 px-3 w-24 text-sm font-semibold">ID</th>
                                <th className="py-3 px-3 text-left min-w-[250px] text-sm font-semibold">Tên lớp</th>
                                <th className="py-3 px-3 w-32 text-sm font-semibold">SL đầu vào</th>
                                <th className="py-3 px-3 text-left w-64 text-sm font-semibold">Cố vấn học tập</th>
                                <th className="py-3 px-3 text-left w-64 text-sm font-semibold">Ngành nghề đào tạo</th>
                                <th className="py-3 px-3 w-48 text-sm font-semibold">Khóa học</th>
                                <th className="py-3 px-3 w-20 text-sm font-semibold">Khóa</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {lopHocList.map((lop, index) => (
                                <tr key={lop.MaL} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                                    <td className="py-1.5 px-3 text-center text-sm text-gray-500">{index + 1}</td>
                                    <td className="py-1.5 px-3 text-center font-mono text-sm text-gray-600 dark:text-gray-400">{lop.MaL}</td>
                                    <td className="py-1.5 px-3">
                                        <input type="text" value={lop.Tenlop || ''} onChange={e => handleRowChange(lop.MaL, 'Tenlop', e.target.value)} disabled={!isEditing} className={inputStyles} />
                                    </td>
                                    <td className="py-1.5 px-3">
                                        <input type="number" value={lop.Soluong || ''} onChange={e => handleRowChange(lop.MaL, 'Soluong', e.target.value)} disabled={!isEditing} className={`${inputStyles} text-center`} />
                                    </td>
                                    <td className="py-1.5 px-3">
                                        <select value={lop.MaGV || ''} onChange={e => handleRowChange(lop.MaL, 'MaGV', e.target.value)} disabled={!isEditing} className={selectStyles}>
                                            <option value="">-- Chọn CVHT --</option>
                                            {dataSources.giaoVien.map(gv => <option key={gv.MaGV} value={gv.MaGV}>{gv.HoTen}</option>)}
                                        </select>
                                    </td>
                                    {/* ĐIỀU CHỈNH: Thay đổi <select> thành <input> chỉ đọc */}
                                    <td className="py-1.5 px-3">
                                        <input
                                            type="text"
                                            value={dataSources.nganhHoc.find(ng => ng.MaNG === lop.MaNG)?.Tennganh || ''}
                                            disabled
                                            className={inputStyles}
                                        />
                                    </td>
                                    <td className="py-1.5 px-3">
                                        <input type="text" value={lop.Khoahoc || ''} onChange={e => handleRowChange(lop.MaL, 'Khoahoc', e.target.value)} disabled={!isEditing} className={inputStyles} />
                                    </td>
                                    <td className="py-1.5 px-3 text-center">
                                        <input type="checkbox" checked={lop.Lock || false} onChange={e => handleRowChange(lop.MaL, 'Lock', e.target.checked)} disabled={!isEditing} className="h-5 w-5 rounded border-2 border-gray-300 text-teal-600 focus:ring-teal-500 transition-all duration-200" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default DanhMucLopHocPage;
