/*
* Đường dẫn file: D:\QLDT-app\client\src\pages\DanhMucTruongPTPage.jsx
* Phiên bản cập nhật: 08/04/2026
Xây dựng giao diện DanhMucTruongPTPage.jsx
[x] Component Layout và Toolbar (Search, Thêm, Paste, Xuất Excel).
[x] Bảng dữ liệu chuẩn có EditableCell.
[x] Hàm gọi API (Xóa, Save inline).
[x] Tính năng phân trang (Pagination).
[x] Logic Paste from Excel.
*/
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import {
    Loader, Search, FileDown, Edit,
    ChevronDown, ChevronUp, Trash2, Plus, ClipboardPaste, Eye, Settings2, Info
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { cn } from '../lib/utils';
import useAuthStore from '../store/authStore';
import PaginationControls from '../components/ui/PaginationControls';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import { usePageLogger } from '../hooks/usePageLogger';
import { exportToExcel } from '../lib/excelExporter';
import moment from 'moment';

const ALL_COLUMNS = [
    { key: 'MaTHPT', label: 'Mã trường', defaultVisible: true, sortable: true },
    { key: 'TruongTHPT', label: 'Tên trường', defaultVisible: true, sortable: true },
    { key: 'Diachi', label: 'Địa chỉ', defaultVisible: true, sortable: true },
    { key: 'Maso', label: 'Mã số', defaultVisible: true, sortable: true },
    { key: 'Khuvuc', label: 'Khu vực', defaultVisible: true, sortable: true }
];

const columnConfigs = {
    MaTHPT: { editor: 'text', updateField: 'MaTHPT' },
    TruongTHPT: { editor: 'text', updateField: 'TruongTHPT' },
    Diachi: { editor: 'text', updateField: 'Diachi' },
    Maso: { editor: 'text', updateField: 'Maso' },
    Khuvuc: { editor: 'select', updateField: 'MaKV' }
};

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => { const handler = setTimeout(() => { setDebouncedValue(value); }, delay); return () => clearTimeout(handler); }, [value, delay]);
    return debouncedValue;
}

const EditableCell = ({ row, column, onSave, khuVucs }) => {
    const { isAdmin, isTuyensinh } = useAuthStore();
    const config = columnConfigs[column.key];
    const updateField = config?.updateField || column.key;

    const [isEditing, setIsEditing] = useState(false);
    const [value, setValue] = useState(row[updateField]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setValue(row[updateField]);
    }, [row, updateField]);

    const isEditable = isAdmin || isTuyensinh;

    const handleDoubleClick = () => {
        if (isEditable) setIsEditing(true);
    };

    const handleSave = async () => {
        if (value === row[updateField]) {
            setIsEditing(false);
            return;
        }
        setIsSaving(true);
        await onSave(row.MaTHPT, updateField, value);
        setIsSaving(false);
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') { setValue(row[updateField]); setIsEditing(false); }
    };

    const renderEditor = () => {
        if (config?.editor === 'select') {
            return (
                <select
                    value={value || ''}
                    onChange={(e) => setValue(e.target.value)}
                    onBlur={handleSave}
                    autoFocus
                    className="absolute top-1/2 -translate-y-1/2 left-0 z-50 bg-white border-2 border-blue-500 rounded p-1"
                >
                    <option value="">-- Chọn --</option>
                    {khuVucs.map(kv => <option key={kv.MaKV} value={kv.MaKV}>{kv.Khuvuc}</option>)}
                </select>
            );
        }
        return (
            <input
                type="text"
                value={value || ''}
                onChange={(e) => setValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                autoFocus
                className="absolute top-1/2 -translate-y-1/2 left-0 z-50 bg-white border-2 border-blue-500 rounded px-1 min-w-[200px]"
            />
        );
    };

    return (
        <div className="relative w-full h-full min-h-[24px]">
            {isSaving ? <Loader className="w-4 h-4 animate-spin text-blue-500" /> : isEditing ? renderEditor() : (
                <div onDoubleClick={handleDoubleClick} className={cn("truncate", isEditable && "cursor-pointer hover:bg-blue-50")} title="Nhấp đúp để sửa">
                    {column.key === 'Khuvuc' ? row.Khuvuc : row[column.key]}
                </div>
            )}
        </div>
    );
};

const DanhMucTruongPTPage = () => {
    usePageLogger('DM Trường PT');
    const { isAdmin, isTuyensinh } = useAuthStore();
    const canPerformActions = isAdmin || isTuyensinh;

    const [data, setData] = useState([]);
    const [khuVucs, setKhuVucs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [sortConfig, setSortConfig] = useState({ key: 'MaTHPT', direction: 'asc' });
    const [pageSize, setPageSize] = useState(50);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [visibleColumns, setVisibleColumns] = useState(ALL_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: col.defaultVisible }), {}));

    // Modal Delete
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [selectedItemId, setSelectedItemId] = useState(null);

    // State cho Modal Add nhanh
    const [isAddMode, setIsAddMode] = useState(false);
    const [newRow, setNewRow] = useState({ MaTHPT: '', TruongTHPT: '', Diachi: '', Maso: '', MaKV: '' });

    useEffect(() => {
        axiosInstance.get('/danhmuc-truongpt/khuvuc')
            .then(res => setKhuVucs(res.data))
            .catch(() => toast.error('Lỗi tải danh sách Khu vực'));
    }, []);

    const fetchData = useCallback((page = 1) => {
        setLoading(true);
        axiosInstance.get('/danhmuc-truongpt', {
            params: { page, pageSize, searchTerm: debouncedSearchTerm, sortKey: sortConfig.key, sortDirection: sortConfig.direction }
        }).then(res => {
            setData(res.data.data);
            setTotalItems(res.data.total);
            setCurrentPage(page);
        }).catch(err => toast.error('Lỗi tải dữ liệu'))
            .finally(() => setLoading(false));
    }, [pageSize, debouncedSearchTerm, sortConfig]);

    useEffect(() => { fetchData(1); }, [fetchData]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const handleSaveCell = async (id, field, value) => {
        const row = data.find(r => r.MaTHPT === id);
        if (!row) return;

        const originalValue = row[field];
        row[field] = value;

        try {
            await axiosInstance.put(`/danhmuc-truongpt/${id}`, row);
            toast.success("Cập nhật thành công");
            fetchData(currentPage);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi cập nhật');
            // Revert
            row[field] = originalValue;
            setData([...data]);
        }
    };

    const handleDeleteClick = (id) => {
        setSelectedItemId(id);
        setIsDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        try {
            await axiosInstance.delete(`/danhmuc-truongpt/${selectedItemId}`);
            toast.success("Xóa thành công");
            fetchData(currentPage);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa');
        } finally {
            setIsDeleteConfirmOpen(false);
            setSelectedItemId(null);
        }
    };

    const handleAddClick = () => {
        setIsAddMode(true);
        setNewRow({ MaTHPT: '', TruongTHPT: '', Diachi: '', Maso: '', MaKV: '' });
    };

    const handleSaveNew = async () => {
        if (!newRow.MaTHPT || !newRow.TruongTHPT) {
            toast.error('Vui lòng nhập Mã trường và Tên trường');
            return;
        }
        try {
            await axiosInstance.post('/danhmuc-truongpt', newRow);
            toast.success("Thêm mới thành công");
            setIsAddMode(false);
            fetchData(1);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi khi thêm mới');
        }
    };

    // Paste from Excel
    const handlePasteObj = async (e) => {
        if (!canPerformActions) return;
        const clipboardData = e.clipboardData;
        const pastedData = clipboardData.getData('Text');
        if (!pastedData) return;

        const lines = pastedData.split(/\r?\n/).filter(l => l.trim() !== '');
        if (lines.length === 0) return;

        // Bỏ Header nếu có (tuỳ heuristic)
        let startIndex = 0;
        if (lines[0].toLowerCase().includes('mã trường') || lines[0].toLowerCase().includes('tên trường')) {
            startIndex = 1;
        }

        const itemsToInsert = [];
        for (let i = startIndex; i < lines.length; i++) {
            const cols = lines[i].split('\t');
            if (cols.length >= 2) {
                // Giả sử copy theo thứ tự: Mã trường | Tên trường | Địa chỉ | Mã số | Khu vực
                itemsToInsert.push({
                    MaTHPT: cols[0]?.trim(),
                    TruongTHPT: cols[1]?.trim(),
                    Diachi: cols[2]?.trim(),
                    Maso: cols[3]?.trim(),
                    Khuvuc: cols[4]?.trim()
                });
            }
        }

        if (itemsToInsert.length === 0) return;

        const toastId = toast.loading('Đang xử lý dữ liệu dán...');
        try {
            const res = await axiosInstance.post('/danhmuc-truongpt/paste', { items: itemsToInsert });
            if (res.data.errors && res.data.errors.length > 0) {
                toast.error(`Có ${res.data.errors.length} dòng lỗi, không được lưu. Đã insert thành công ${res.data.message.match(/\d+/)[0]} dòng.`, { id: toastId });
            } else {
                toast.success(res.data.message, { id: toastId });
            }
            fetchData(currentPage);
        } catch (error) {
            toast.error('Lỗi khi lưu dữ liệu paste', { id: toastId });
        }
    };

    const handleExportExcel = () => {
        const columnsToExport = ALL_COLUMNS.filter(col => visibleColumns[col.key]);
        const dataToExport = data.map((row, idx) => {
            let exportRow = { 'STT': idx + 1 };
            columnsToExport.forEach(col => {
                exportRow[col.label] = row[col.key] || '';
            });
            return exportRow;
        });

        const columnConfig = { 'STT': { align: 'center' } };

        exportToExcel({
            data: dataToExport,
            filename: `DanhMucTruongPT_${moment().format('YYYYMMDD')}`,
            columnConfig,
            mainTitle: "DANH MỤC TRƯỜNG PHỔ THÔNG"
        });
    };

    return (
        <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 rounded-lg" onPaste={handlePasteObj}>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 gap-4">
                <div className="relative flex-grow max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="flex gap-2">
                    {canPerformActions && (
                        <>
                            <button onClick={handleAddClick} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                                <Plus className="w-4 h-4" /> Thêm mới
                            </button>
                            <button onClick={() => toast("Copy từ Excel (Mã trường, Tên trường, Địa chỉ, Mã số, Khu vực) sau đó nhấn Ctrl+V ở màn hình này để dán", { icon: 'ℹ️' })} className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
                                <ClipboardPaste className="w-4 h-4" /> HD dán từ Excel
                            </button>
                        </>
                    )}
                    <button onClick={handleExportExcel} className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
                        <FileDown className="w-4 h-4" /> Xuất Excel
                    </button>
                </div>
            </div>

            {/* Content Table */}
            <div className="flex-1 overflow-auto bg-white dark:bg-gray-800 shadow-inner">
                {loading ? (
                    <div className="flex h-full items-center justify-center">
                        <Loader className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                ) : (
                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-20 shadow-sm border-b">
                            <tr>
                                <th className="px-4 py-3 font-semibold text-gray-600 w-16 text-center border-r">STT</th>
                                {ALL_COLUMNS.filter(c => visibleColumns[c.key]).map(col => (
                                    <th
                                        key={col.key}
                                        onClick={() => handleSort(col.key)}
                                        className="px-4 py-3 font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 border-r select-none whitespace-nowrap"
                                    >
                                        <div className="flex items-center gap-2">
                                            {col.label}
                                            {sortConfig.key === col.key && (
                                                sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4 text-blue-500" /> : <ChevronDown className="w-4 h-4 text-blue-500" />
                                            )}
                                        </div>
                                    </th>
                                ))}
                                {canPerformActions && <th className="px-4 py-3 font-semibold text-gray-600 w-16 text-center border-l">Xóa</th>}
                            </tr>
                        </thead>
                        <tbody>

                            {/* Dòng thêm mới (khi bật isAddMode) */}
                            {isAddMode && (
                                <tr className="border-b bg-blue-50/50">
                                    <td className="px-4 border-r text-center">New</td>
                                    {ALL_COLUMNS.filter(c => visibleColumns[c.key]).map(col => (
                                        <td key={`new-${col.key}`} className="px-4 py-2 border-r relative">
                                            {col.key === 'Khuvuc' ? (
                                                <select
                                                    value={newRow.MaKV}
                                                    onChange={e => setNewRow({ ...newRow, MaKV: e.target.value })}
                                                    className="w-full border rounded px-2 py-1"
                                                >
                                                    <option value="">-Chọn-</option>
                                                    {khuVucs.map(kv => <option key={kv.MaKV} value={kv.MaKV}>{kv.Khuvuc}</option>)}
                                                </select>
                                            ) : (
                                                <input
                                                    type="text"
                                                    value={newRow[columnConfigs[col.key]?.updateField || col.key]}
                                                    onChange={e => setNewRow({ ...newRow, [columnConfigs[col.key]?.updateField || col.key]: e.target.value })}
                                                    className="w-full border rounded px-2 py-1"
                                                    placeholder={col.label}
                                                />
                                            )}
                                        </td>
                                    ))}
                                    <td className="px-4 border-l text-center">
                                        <div className="flex gap-1 justify-center">
                                            <button onClick={handleSaveNew} className="text-green-600 text-xs bg-green-100 px-2 rounded font-bold hover:bg-green-200">Lưu</button>
                                            <button onClick={() => setIsAddMode(false)} className="text-red-500 text-xs bg-red-100 px-2 rounded hover:bg-red-200">Hủy</button>
                                        </div>
                                    </td>
                                </tr>
                            )}

                            {/* Dữ liệu thật */}
                            {data.map((row, index) => (
                                <tr key={row.MaTHPT} className="border-b hover:bg-gray-50 transition-colors">
                                    <td className="px-4 border-r text-gray-500 text-center">{(currentPage - 1) * pageSize + index + 1}</td>
                                    {ALL_COLUMNS.filter(c => visibleColumns[c.key]).map(col => (
                                        <td key={col.key} className="px-4 py-2 border-r relative align-middle whitespace-normal">
                                            <EditableCell
                                                row={row}
                                                column={col}
                                                onSave={handleSaveCell}
                                                khuVucs={khuVucs}
                                            />
                                        </td>
                                    ))}
                                    {canPerformActions && (
                                        <td className="px-4 border-l text-center align-middle">
                                            <button
                                                onClick={() => handleDeleteClick(row.MaTHPT)}
                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded-md transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {data.length === 0 && !isAddMode && (
                                <tr>
                                    <td colSpan={ALL_COLUMNS.length + 2} className="text-center py-8 text-gray-500">
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            <div className="p-4 border-t bg-white dark:bg-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Hiển thị:</span>
                    <select
                        value={pageSize}
                        onChange={e => setPageSize(Number(e.target.value))}
                        className="border rounded px-2 py-1 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500"
                    >
                        <option value={10}>10</option>
                        <option value={30}>30</option>
                        <option value={50}>50</option>
                        <option value={10000}>Tất cả</option>
                    </select>
                    <span>dòng / trang. Tổng số: {totalItems}</span>
                </div>

                <PaginationControls
                    currentPage={currentPage}
                    totalPages={Math.ceil(totalItems / pageSize)}
                    onPageChange={fetchData}
                />
            </div>

            {/* Delete Modal */}
            <ConfirmationModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Xóa trường học"
                message="Bạn có chắc chắn muốn xóa trường này? Hành động này không thể hoàn tác nếu chưa được áp dụng cho hồ sơ nào."
                confirmText="Xóa"
                cancelText="Hủy"
                type="danger"
            />
        </div>
    );
};

export default DanhMucTruongPTPage;
