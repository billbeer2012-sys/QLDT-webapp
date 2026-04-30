/*
 * Đường dẫn file: client/src/features/credit-class-management/CreditClassList.jsx
 * Tạo mới: 10/03/2026
 * Tóm tắt:
 * - Chức năng 2: Hiển thị "Danh sách lớp HP" khi người dùng chọn cấp 2 - cấp 4
 * - Tách từ CreditClassManagementPage.jsx để dễ bảo trì
 * - UI/UX mobile
 */
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
    Search, ChevronRight, ChevronDown, ChevronUp, ArrowUpDown, ArrowUp, ArrowDown,
    Download, XCircle, ListChecks, Save, Ban, Edit, View,
    Settings2, FileCheck2, FileCheck,
    ClipboardEdit, ShieldCheck, UserCheck, LayoutGrid, PenTool, Lock, Star,
    DoorOpen, Award, FileSpreadsheet, FileText, MoreHorizontal
} from 'lucide-react';
import { useDebounce } from 'use-debounce';
import PaginationControls from '../../components/ui/PaginationControls';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import moment from 'moment';
import { cn } from '../../lib/utils';
import { exportToExcel, exportToCSV } from '../../lib/excelExporter';
import useAuthStore from '../../store/authStore';
import axiosInstance from '../../api/axios';

// --- HELPERS ---
const CheckmarkCell = ({ value }) => (value ? '✓' : '');
const DateCell = ({ value, format = "DD/MM/YYYY" }) => (value ? moment(value).format(format) : '');

// --- COLUMN DEFINITIONS ---
const classColumnsConfig = [
    { accessor: 'stt', header: 'Stt', defaultVisible: true, isLocked: true, cell: ({ rowIndex, currentPage, itemsPerPage }) => (currentPage - 1) * itemsPerPage + rowIndex + 1, className: 'text-center' },
    { accessor: 'DonviQuanLy', header: 'Đơn vị quản lý', defaultVisible: false, sortable: true, mobileHide: true },
    { accessor: 'MaLHP', header: 'Mã LHP', defaultVisible: false, mobileHide: true },
    { accessor: 'Tenlop', header: 'Tên lớp', defaultVisible: true, isLocked: true, cell: ({ value }) => <span className="font-bold">{value}</span>, sortable: true },
    { accessor: 'TenHocPhan', header: 'Tên học phần', defaultVisible: false, sortable: true, mobileHide: true },
    { accessor: 'ViettatHP', header: 'Tên HP (viết tắt)', defaultVisible: true, isLocked: false, sortable: true },
    { accessor: 'Giangvien', header: 'Giảng viên', defaultVisible: true, isLocked: false, sortable: true },
    { accessor: 'SLgDanhSach', header: 'SLg danh sách', defaultVisible: true, isLocked: false, className: 'text-center', mobileHide: true },
    { accessor: 'LockDK', header: 'Khoá đăng ký', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox', mobileHide: true },
    { accessor: 'SoTC', header: 'Tín chỉ', defaultVisible: true, isLocked: false, className: 'text-center', mobileHide: true },
    { accessor: 'Tongsotiet', header: 'Số giờ', defaultVisible: true, isLocked: false, className: 'text-center', mobileHide: true },
    { accessor: 'GioTKB', header: 'Giờ TKB', defaultVisible: true, isLocked: false, className: 'text-center', mobileHide: true },
    { accessor: 'NgayBatDau', header: 'Ngày bắt đầu', defaultVisible: true, isLocked: false, cell: DateCell, className: 'text-center', mobileHide: true },
    {
        accessor: 'NgayKetThuc',
        header: 'Ngày kết thúc',
        defaultVisible: true,
        isLocked: false,
        className: 'text-center',
        cell: ({ value }) => {
            const date = moment(value);
            if (!date.isValid()) return '';
            const isPastOrToday = date.isSameOrBefore(moment(), 'day');
            const dateString = date.format("DD/MM/YYYY");
            if (isPastOrToday) { return <span className="bg-yellow-100 text-red-600 font-semibold px-2 py-0.5 rounded-md">{dateString}</span>; }
            return dateString;
        }
    },
    { accessor: 'Tuanhoc', header: 'Tuần học', defaultVisible: false },
    { accessor: 'TKB', header: 'Thời khóa biểu', defaultVisible: false },
    {
        accessor: 'NgayThiL1',
        header: 'Ngày thi L1',
        defaultVisible: true,
        isLocked: false,
        className: 'text-center',
        cell: ({ value }) => {
            const date = moment(value);
            if (!date.isValid()) return '';
            const isPastOrToday = date.isSameOrBefore(moment(), 'day');
            const dateString = date.format("DD/MM/YYYY");
            if (isPastOrToday) { return <span className="bg-blue-200 text-red-600 font-semibold px-2 py-0.5 rounded-md">{dateString}</span>; }
            return dateString;
        }
    },
    { accessor: 'NhapdiemKiemtraL1', header: 'Cho nhập KT L1', defaultVisible: false, cell: CheckmarkCell, className: 'text-center', editable: 'checkbox' },
    { accessor: 'NhapdiemKiemtraL2', header: 'Cho nhập KT L2', defaultVisible: false, cell: CheckmarkCell, className: 'text-center', editable: 'checkbox' },
    { accessor: 'NhapdiemThiL1', header: 'Cho nhập THI L1', defaultVisible: false, cell: CheckmarkCell, className: 'text-center', editable: 'checkbox' },
    { accessor: 'NhapdiemThiL2', header: 'Cho nhập THI L2', defaultVisible: false, cell: CheckmarkCell, className: 'text-center', editable: 'checkbox' },
    { accessor: 'LockDiemdanh', header: 'Khoá điểm danh', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox' },
    { accessor: 'LockXetthi', header: 'Khoá xét thi', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox' },
    { accessor: 'LockND', header: 'Khóa nhập điểm', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox' },
    { accessor: 'Daxacnhan', header: 'Đã xác nhận', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox' },
    { accessor: 'Dacongbo', header: 'Đã công bố', defaultVisible: false, isLocked: false, cell: ({ value }) => (value === 1 ? '✓' : ''), sortable: true, className: 'text-center' },
    { accessor: 'DaxacnhanL2', header: 'Đã XN L2', defaultVisible: false, cell: CheckmarkCell, sortable: true, className: 'text-center', editable: 'checkbox' },
    { accessor: 'DacongboL2', header: 'Đã CB L2', defaultVisible: false, isLocked: false, cell: ({ value }) => (value === 1 ? '✓' : ''), sortable: true, className: 'text-center' },
    { accessor: 'Kieunhapdiem', header: 'Kiểu nhập điểm', defaultVisible: false },
    { accessor: 'CotNhapDiem', header: 'Cột nhập điểm', defaultVisible: false },
    { accessor: 'PhieuDanhgia', header: 'Đánh giá HP', defaultVisible: true, sortable: true, editable: 'combobox', mobileHide: true },
    { accessor: 'DanhgiatungayCK', header: 'ĐG từ ngày', defaultVisible: false, cell: DateCell, className: 'text-center', editable: 'date' },
    { accessor: 'DanhgiadenngayCK', header: 'ĐG đến ngày', defaultVisible: false, cell: DateCell, className: 'text-center', editable: 'date' },
    { accessor: 'SLgDGHP', header: 'SLg ĐGHP', defaultVisible: true, className: 'text-center', mobileHide: true },
    { accessor: 'LockDGCK', header: 'ĐG khóa', defaultVisible: false, cell: CheckmarkCell, className: 'text-center', editable: 'checkbox' },
    { accessor: 'GhichuDGCK', header: 'ĐG Ghi chú', defaultVisible: false, editable: 'text' },
];

const classColumnPresets = {
    default: ['stt', 'Tenlop', 'ViettatHP', 'Giangvien', 'SLgDanhSach', 'SoTC', 'Tongsotiet', 'GioTKB', 'NgayBatDau', 'NgayKetThuc', 'NgayThiL1', 'Daxacnhan', 'Dacongbo', 'PhieuDanhgia', 'SLgDGHP'],
    exam: ['stt', 'Tenlop', 'ViettatHP', 'Giangvien', 'NhapdiemKiemtraL1', 'NhapdiemKiemtraL2', 'NhapdiemThiL1', 'NhapdiemThiL2', 'Daxacnhan', 'Dacongbo', 'DaxacnhanL2', 'DacongboL2'],
    lock: ['stt', 'Tenlop', 'ViettatHP', 'Giangvien', 'Daxacnhan', 'Dacongbo', 'LockDK', 'LockDiemdanh', 'LockXetthi', 'LockND'],
    evaluation: ['stt', 'Tenlop', 'ViettatHP', 'Giangvien', 'Dacongbo', 'PhieuDanhgia', 'DanhgiatungayCK', 'DanhgiadenngayCK', 'SLgDGHP', 'LockDGCK', 'GhichuDGCK'],
};

// --- EDITABLE CELL (for class columns) ---
const EditableCell = ({ value, row, column, onUpdate, evaluationForms, pendingChanges }) => {
    const [currentValue, setCurrentValue] = useState(value);
    useEffect(() => { setCurrentValue(value); }, [value]);

    const handleBlur = () => {
        if (column.editable !== 'combobox' && currentValue !== value) {
            onUpdate(row.MaLHP, column.accessor, currentValue);
        }
    };

    const handleChange = (e) => {
        const newValue = e.target.value;
        setCurrentValue(newValue);
        if (column.editable === 'combobox') {
            if (column.accessor === 'PhieuDanhgia') {
                onUpdate(row.MaLHP, 'MaPDGCK', newValue);
            }
        }
    };

    const handleKeyDown = (e) => { if (e.key === 'Enter') e.target.blur(); };

    if (column.editable === 'combobox' && column.accessor === 'PhieuDanhgia') {
        const allowedFormIds = ['001', '002', '003', '004'];
        const filteredForms = evaluationForms.filter(form => allowedFormIds.includes(form.MaPDG));
        const selectedMaPDG = pendingChanges[row.MaLHP]?.MaPDGCK !== undefined ? pendingChanges[row.MaLHP].MaPDGCK : row.MaPDGCK;
        return (
            <select
                value={selectedMaPDG || ''}
                onChange={handleChange}
                onBlur={() => onUpdate(null, null, null)}
                autoFocus
                className="w-full bg-transparent border-b-2 border-blue-500 outline-none p-1"
            >
                <option value="">-- Chọn --</option>
                {filteredForms.map(form => (
                    <option key={form.MaPDG} value={form.MaPDG}>{form.PhieuDanhgia}</option>
                ))}
            </select>
        );
    }

    if (column.editable === 'date') {
        return <input type="date" value={currentValue ? moment(currentValue).format('YYYY-MM-DD') : ''} onChange={handleChange} onBlur={handleBlur} onKeyDown={handleKeyDown} className="w-full bg-transparent border-b-2 border-blue-500 outline-none p-1" />;
    }
    return <input type="text" value={currentValue === null || currentValue === undefined ? '' : currentValue} onChange={handleChange} onBlur={handleBlur} onKeyDown={handleKeyDown} className="w-full bg-transparent border-b-2 border-blue-500 outline-none p-1" />;
};

// ============================
// MAIN COMPONENT: CreditClassList
// ============================
const CreditClassList = ({
    data,
    title,
    sortConfig,
    onSort,
    pendingChanges,
    setPendingChanges,
    visibleColumns,
    onVisibleColumnsChange,
    evaluationForms,
    activePreset,
    onPresetChange,
    selectedNode,
    onOpenExamRoomBuilder,
    onRowDoubleClick,
    breadcrumbs = [],
}) => {
    const columns = classColumnsConfig;
    const uniqueKeyField = 'MaLHP';

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(50);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm] = useDebounce(searchTerm, 300);
    const [isMobileSearchExpanded, setIsMobileSearchExpanded] = useState(false);
    const [selectedRowIds, setSelectedRowIds] = useState({});
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [editingCell, setEditingCell] = useState(null);
    const [expandedRows, setExpandedRows] = useState({});

    const toggleRowExpand = (rowId) => {
        setExpandedRows(prev => ({ ...prev, [rowId]: !prev[rowId] }));
    };

    const { isAdmin, isKhaothi } = useAuthStore();
    const canUpdateClasses = isAdmin || isKhaothi;

    useEffect(() => {
        setIsSelectionMode(false);
        setSelectedRowIds({});
        setEditingCell(null);
        setCurrentPage(1);
    }, [data]);

    const filteredData = useMemo(() => {
        if (!debouncedSearchTerm) return data;
        return data.filter(row => columns.filter(c => visibleColumns.includes(c.accessor)).some(col => String(row[col.accessor]).toLowerCase().includes(debouncedSearchTerm.toLowerCase())));
    }, [data, debouncedSearchTerm, visibleColumns, columns]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const selectedClasses = useMemo(() => {
        const selectedIds = Object.keys(selectedRowIds).filter(id => selectedRowIds[id]);
        return data.filter(cls => selectedIds.includes(cls[uniqueKeyField]));
    }, [selectedRowIds, data]);

    const handleToggleSelectionMode = () => {
        setIsSelectionMode(!isSelectionMode);
        setSelectedRowIds({});
    };

    const handleRowSelect = (rowId) => {
        setSelectedRowIds(prev => ({ ...prev, [rowId]: !prev[rowId] }));
    };

    const handleSelectAllOnPage = () => {
        const pageIds = paginatedData.map(row => row[uniqueKeyField]);
        const allOnPageSelected = pageIds.length > 0 && pageIds.every(id => selectedRowIds[id]);
        const newSelected = { ...selectedRowIds };
        if (allOnPageSelected) { pageIds.forEach(id => delete newSelected[id]); }
        else { pageIds.forEach(id => newSelected[id] = true); }
        setSelectedRowIds(newSelected);
    };

    const SortIndicator = ({ columnKey }) => {
        if (!sortConfig || sortConfig.key !== columnKey) return <ArrowUpDown className="w-4 h-4 ml-2 text-gray-400" />;
        if (sortConfig.direction === 'asc') return <ArrowUp className="w-4 h-4 ml-2" />;
        return <ArrowDown className="w-4 h-4 ml-2" />;
    };

    const handleExport = (format) => {
        const dataToExport = filteredData.map((row, index) => {
            const newRow = {};
            columns.filter(c => visibleColumns.includes(c.accessor)).forEach(col => {
                let cellValue;
                if (col.accessor === 'stt') { cellValue = (currentPage - 1) * itemsPerPage + index + 1; }
                else if (col.cell) { const renderResult = col.cell({ value: row[col.accessor], row, rowIndex: index, currentPage, itemsPerPage }); if (React.isValidElement(renderResult)) { cellValue = renderResult.props.children; if (typeof cellValue === 'object' && cellValue !== null) { cellValue = Array.isArray(cellValue) ? cellValue.join('') : String(cellValue); } } else { cellValue = renderResult; } }
                else { cellValue = row[col.accessor]; }
                newRow[col.header] = cellValue;
            });
            return newRow;
        });

        // Xây dựng tên file, tiêu đề A1, A2 theo cấp chọn trên sidebar
        const mainTitle = 'DANH MỤC LỚP HỌC PHẦN';
        let subTitle = '';
        let filenameSuffix = '';

        // breadcrumbs: ['Quản lý lớp HP', 'Cấp 1 (NamHoc)', 'Cấp 2 (HK)', 'Cấp 3 (DonVi)', 'Cấp 4 (HP)', ...]
        if (breadcrumbs.length >= 3) {
            const cap1 = breadcrumbs[1] || ''; // Năm học
            const cap2 = breadcrumbs[2] || ''; // Học kỳ
            const cap3 = breadcrumbs[3] || ''; // Đơn vị
            const cap4 = breadcrumbs[4] || ''; // Học phần

            if (selectedNode?.level === 2) {
                // Cấp 2: Tên cấp 2 (Tên cấp 1)
                subTitle = `${cap2} (${cap1})`;
                filenameSuffix = cap2;
            } else if (selectedNode?.level === 3) {
                // Cấp 3: Tên cấp 3 - Tên cấp 2 (Tên cấp 1)
                subTitle = `${cap3} - ${cap2} (${cap1})`;
                filenameSuffix = cap3;
            } else if (selectedNode?.level === 4) {
                // Cấp 4: Tên cấp 4 - Tên cấp 2 (Tên cấp 1)
                subTitle = `${cap4} - ${cap2} (${cap1})`;
                filenameSuffix = cap4;
            } else {
                filenameSuffix = selectedNode?.name || 'Export';
            }
        } else {
            filenameSuffix = selectedNode?.name || 'Export';
        }

        const filename = `DM LOP HP_${filenameSuffix}`
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d").replace(/Đ/g, "D")
            .replace(/[^a-z0-9\s_]/gi, '').replace(/\s+/g, '_').toUpperCase();

        if (format === 'excel') { exportToExcel({ data: dataToExport, filename, mainTitle, subTitle }); }
        else if (format === 'csv') { exportToCSV({ data: dataToExport, filename }); }
    };

    const handleCellUpdate = (rowId, columnId, value) => {
        if (rowId === null) { setEditingCell(null); return; }
        setPendingChanges(prev => ({ ...prev, [rowId]: { ...prev[rowId], [columnId]: value } }));
        setEditingCell(null);
    };

    const handleBulkCheckboxChange = (columnId, newValue) => {
        const newChanges = { ...pendingChanges };
        const selectedIds = Object.keys(selectedRowIds).filter(id => selectedRowIds[id]);
        selectedIds.forEach(rowId => {
            newChanges[rowId] = { ...newChanges[rowId], [columnId]: newValue };
        });
        setPendingChanges(newChanges);
    };

    return (
        <div className="p-5 flex flex-col h-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/80 dark:border-gray-700/60">
            {/* Bulk update bar for classes */}
            {isSelectionMode && canUpdateClasses && selectedClasses.length > 0 && (
                <div className="flex-shrink-0 bg-blue-50 dark:bg-blue-900/20 p-2.5 rounded-xl mb-4 flex items-center justify-between border border-blue-100 dark:border-blue-800">
                    <span className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                        {`Đã chọn: ${selectedClasses.length} lớp`}
                    </span>
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                            <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gradient-to-r from-blue-600 to-sky-500 text-white rounded-xl hover:from-blue-700 hover:to-sky-600 shadow-sm cursor-pointer transition-all">
                                <Edit className="w-4 h-4" /> Cập nhật hàng loạt
                            </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                            <DropdownMenu.Content sideOffset={5} className="w-56 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                {columns.filter(c => c.editable === 'checkbox').map(col => (
                                    <DropdownMenu.Sub key={col.accessor}>
                                        <DropdownMenu.SubTrigger className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                            <span>{col.header}</span>
                                            <ChevronRight className="w-4 h-4" />
                                        </DropdownMenu.SubTrigger>
                                        <DropdownMenu.Portal>
                                            <DropdownMenu.SubContent sideOffset={5} alignOffset={-5} className="w-28 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                                <DropdownMenu.Item onSelect={() => handleBulkCheckboxChange(col.accessor, true)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">Bật</DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={() => handleBulkCheckboxChange(col.accessor, false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">Tắt</DropdownMenu.Item>
                                            </DropdownMenu.SubContent>
                                        </DropdownMenu.Portal>
                                    </DropdownMenu.Sub>
                                ))}
                            </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                </div>
            )}

            {/* Toolbar */}
            <div className="flex-shrink-0">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                        {/* Search Input - Desktop: luôn hiện, Mobile: toggle */}
                        <div className={cn("relative group transition-all duration-300", isMobileSearchExpanded ? "w-full sm:min-w-[200px] lg:w-80" : "hidden sm:block sm:min-w-[200px] lg:w-80")}>
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm lớp học phần..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className={cn(
                                    "py-2 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-200",
                                    isMobileSearchExpanded ? "pl-10 pr-10 w-full" : "pl-10 pr-4 w-full"
                                )}
                                autoFocus={isMobileSearchExpanded}
                            />
                            {isMobileSearchExpanded && (
                                <button onClick={() => { setIsMobileSearchExpanded(false); setSearchTerm(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 sm:hidden text-gray-400 hover:text-gray-600">
                                    <XCircle className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        {/* Nút Search Mobile - icon chỉ hiện khi chưa expand */}
                        {!isMobileSearchExpanded && (
                            <button onClick={() => setIsMobileSearchExpanded(true)} className="sm:hidden p-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 transition-colors cursor-pointer" title="Tìm kiếm">
                                <Search className="w-5 h-5" />
                            </button>
                        )}

                        {/* ===== MOBILE: Dropdown "Thao tác" gom tất cả nút ===== */}
                        <div className="sm:hidden">
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <button className="flex items-center gap-2 px-3 py-2 text-sm rounded-xl font-medium cursor-pointer bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">
                                        <MoreHorizontal className="w-4 h-4" />
                                        Thao tác
                                        <ChevronDown className="w-3 h-3 opacity-70" />
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content sideOffset={5} className="w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                        {/* Chọn nhiều (admin) */}
                                        {canUpdateClasses && (
                                            <DropdownMenu.Item onSelect={handleToggleSelectionMode} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                {isSelectionMode ? <XCircle className="w-4 h-4 text-red-500" /> : <ListChecks className="w-4 h-4 text-gray-500" />}
                                                {isSelectionMode ? 'Hủy chọn' : 'Chọn nhiều'}
                                            </DropdownMenu.Item>
                                        )}
                                        {/* Kiểu xem */}
                                        <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                        <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Kiểu xem</DropdownMenu.Label>
                                        {[{ value: 'default', label: 'Mặc định', icon: <LayoutGrid className="w-4 h-4 text-gray-500" /> }, { value: 'exam', label: 'Kiểm tra / Thi', icon: <PenTool className="w-4 h-4 text-red-500" /> }, { value: 'lock', label: 'Khóa / Mở khóa', icon: <Lock className="w-4 h-4 text-amber-500" /> }, { value: 'evaluation', label: 'ĐGCK học phần', icon: <Star className="w-4 h-4 text-purple-500" /> }].map(item => (
                                            <DropdownMenu.Item key={item.value} onSelect={() => onPresetChange(item.value)} className={cn('flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors', activePreset === item.value && 'font-semibold bg-blue-50 dark:bg-blue-900/20')}>
                                                {item.icon}{item.label}
                                                {activePreset === item.value && <FileCheck className="w-4 h-4 text-blue-600 ml-auto" />}
                                            </DropdownMenu.Item>
                                        ))}
                                        {/* Thi học phần */}
                                        {canUpdateClasses && selectedNode?.level === 4 && onOpenExamRoomBuilder && (<>
                                            <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                            <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Thi học phần</DropdownMenu.Label>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Phòng thi, Lịch thi" }); onOpenExamRoomBuilder('exam-room-schedule'); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <DoorOpen className="w-4 h-4 text-indigo-600" /> Phòng thi, Lịch thi
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Điểm phòng thi" }); onOpenExamRoomBuilder('exam-score'); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <Award className="w-4 h-4 text-orange-600" /> Điểm phòng thi
                                            </DropdownMenu.Item>
                                        </>)}
                                        {/* Xuất file */}
                                        <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                        <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Xuất dữ liệu</DropdownMenu.Label>
                                        <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Xuất Excel (.xlsx)
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                            <FileText className="w-4 h-4 text-blue-600" /> Xuất CSV (.csv)
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>

                        {/* ===== DESKTOP: nút lệnh riêng lẻ như cũ ===== */}
                        <div className="hidden sm:flex flex-wrap items-center gap-2">
                            {canUpdateClasses && (
                                <button onClick={handleToggleSelectionMode} className={cn(
                                    "px-3 py-2 text-sm rounded-xl flex items-center gap-2 transition-all duration-200 font-medium cursor-pointer",
                                    isSelectionMode
                                        ? "bg-gradient-to-r from-red-100 to-red-50 text-red-700 shadow-sm border border-red-200"
                                        : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600"
                                )}>
                                    {isSelectionMode ? <XCircle className="w-4 h-4" /> : <ListChecks className="w-4 h-4" />}
                                    {isSelectionMode ? 'Hủy' : 'Chọn'}
                                </button>
                            )}
                            {/* Kiểu xem dropdown */}
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 bg-gradient-to-r from-rose-500 to-pink-500 text-white dark:border-gray-600 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium cursor-pointer transition-colors">
                                        <View className="w-4 h-4" />
                                        <span>Kiểu xem</span>
                                        <ChevronDown className="w-4 h-4 opacity-60" />
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content sideOffset={5} className="w-56 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                        <DropdownMenu.Label className="px-2 py-1.5 text-xs font-semibold text-gray-500">Chế độ xem nhanh</DropdownMenu.Label>
                                        <DropdownMenu.RadioGroup value={activePreset} onValueChange={onPresetChange}>
                                            <DropdownMenu.RadioItem value="default" className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[state=checked]:font-semibold transition-colors"><DropdownMenu.ItemIndicator className="w-4 h-4"><FileCheck className="w-4 h-4 text-blue-600" /></DropdownMenu.ItemIndicator><LayoutGrid className="w-4 h-4 text-gray-500" /><span className="flex-grow">Mặc định</span></DropdownMenu.RadioItem>
                                            <DropdownMenu.RadioItem value="exam" className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[state=checked]:font-semibold transition-colors"><DropdownMenu.ItemIndicator className="w-4 h-4"><FileCheck className="w-4 h-4 text-blue-600" /></DropdownMenu.ItemIndicator><PenTool className="w-4 h-4 text-red-500" /><span className="flex-grow">Kiểm tra / Thi</span></DropdownMenu.RadioItem>
                                            <DropdownMenu.RadioItem value="lock" className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[state=checked]:font-semibold transition-colors"><DropdownMenu.ItemIndicator className="w-4 h-4"><FileCheck className="w-4 h-4 text-blue-600" /></DropdownMenu.ItemIndicator><Lock className="w-4 h-4 text-amber-500" /><span className="flex-grow">Khóa / Mở khóa</span></DropdownMenu.RadioItem>
                                            <DropdownMenu.RadioItem value="evaluation" className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[state=checked]:font-semibold transition-colors"><DropdownMenu.ItemIndicator className="w-4 h-4"><FileCheck className="w-4 h-4 text-blue-600" /></DropdownMenu.ItemIndicator><Star className="w-4 h-4 text-purple-500" /><span className="flex-grow">ĐGCK học phần</span></DropdownMenu.RadioItem>
                                        </DropdownMenu.RadioGroup>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                            {/* Thi học phần dropdown */}
                            {canUpdateClasses && selectedNode?.level === 4 && onOpenExamRoomBuilder && (
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-sm font-medium shadow-sm shadow-purple-500/20 cursor-pointer transition-all">
                                            <FileCheck2 className="w-4 h-4" />
                                            <span>Thi học phần</span>
                                            <ChevronDown className="w-4 h-4 opacity-60" />
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content sideOffset={5} className="w-48 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Phòng thi, Lịch thi" }); onOpenExamRoomBuilder('exam-room-schedule'); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <DoorOpen className="w-4 h-4 text-indigo-600" /> Phòng thi, Lịch thi
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Điểm phòng thi" }); onOpenExamRoomBuilder('exam-score'); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <Award className="w-4 h-4 text-orange-600" /> Điểm phòng thi
                                            </DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Xuất dữ liệu sang Excel — Ẩn trên mobile */}
                        <div className="hidden sm:flex">
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild><button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 shadow-sm shadow-emerald-500/20 text-sm cursor-pointer transition-all" title="Xuất danh mục lớp"><FileSpreadsheet className="w-4 h-4" /> </button></DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content sideOffset={5} className="w-48 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                        <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors"><FileSpreadsheet className="w-4 h-4 text-green-600" /> Xuất Excel (.xlsx)</DropdownMenu.Item>
                                        <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors"><FileText className="w-4 h-4 text-blue-600" /> Xuất CSV (.csv)</DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                        {/* Column visibility — Hiện cả mobile + desktop */}
                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild><button className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm cursor-pointer transition-colors" title="Ẩn/Hiện cột dữ liệu"><Settings2 className="w-4 h-4" /></button></DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                                <DropdownMenu.Content sideOffset={5} className="w-56 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-y-auto">
                                    {columns.map(col => (
                                        <DropdownMenu.CheckboxItem key={col.accessor} checked={visibleColumns.includes(col.accessor)} onCheckedChange={() => !col.isLocked && onVisibleColumnsChange(col.accessor)} onSelect={(e) => e.preventDefault()} disabled={col.isLocked} className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[disabled]:opacity-50"><DropdownMenu.ItemIndicator><FileCheck className="w-4 h-4 text-blue-600" /></DropdownMenu.ItemIndicator><span className={cn("flex-grow", !visibleColumns.includes(col.accessor) && "pl-5")}>{col.header}</span></DropdownMenu.CheckboxItem>
                                    ))}
                                </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                        {/* Items per page — ẩn trên mobile */}
                        <div className="hidden sm:flex items-center gap-2 text-sm">
                            <span></span>
                            <select value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="px-2 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                                <option value={15}>15</option>
                                <option value={35}>35</option>
                                <option value={50}>50</option>
                                <option value={Number.MAX_SAFE_INTEGER}>Tất cả</option>
                            </select>
                            <span>dòng</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="flex-grow overflow-auto border border-gray-200/80 dark:border-gray-700/60 rounded-xl shadow-sm">
                <table className="w-full text-sm text-left table-auto">
                    <thead className="bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 sticky top-0 z-10">
                        <tr>
                            {/* Nút expand — chỉ hiện mobile */}
                            <th className="md:hidden w-8 p-2 border-b-2 border-gray-200 dark:border-gray-600" />
                            {isSelectionMode && (
                                <th className="p-3 w-10 text-center border-b-2 border-gray-200 dark:border-gray-600">
                                    <input type="checkbox" onChange={handleSelectAllOnPage} checked={paginatedData.length > 0 && paginatedData.every(row => selectedRowIds[row[uniqueKeyField]])} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                </th>
                            )}
                            {columns.filter(c => visibleColumns.includes(c.accessor)).map(col => (
                                <th key={col.accessor} className={cn(
                                    "px-4 py-3 font-semibold whitespace-normal text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300",
                                    "border-b-2 border-gray-200 dark:border-gray-600",
                                    col.className,
                                    col.mobileHide && "hidden md:table-cell"
                                )}>
                                    {col.sortable ? (
                                        <button className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors" onClick={() => onSort(col.accessor)}>
                                            {col.header}
                                            <SortIndicator columnKey={col.accessor} />
                                        </button>
                                    ) : col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedData.map((row, rowIndex) => {
                            const rowId = row[uniqueKeyField];
                            const isExpanded = !!expandedRows[rowId];
                            // hiddenCols: TenHocPhan lên đầu, sau đó các cột mobileHide khác
                            const hiddenCols = [
                                ...(!visibleColumns.includes('TenHocPhan') ? columns.filter(c => c.accessor === 'TenHocPhan') : []),
                                ...columns.filter(c => visibleColumns.includes(c.accessor) && c.mobileHide)
                            ];

                            return (
                                <React.Fragment key={rowId}>
                                    <tr
                                        className={cn(
                                            "transition-all duration-150 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer",
                                            selectedRowIds[rowId] && "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500"
                                        )}
                                        onDoubleClick={() => onRowDoubleClick && onRowDoubleClick(row)}
                                    >
                                        {/* Nút expand — chỉ hiện mobile */}
                                        <td className="md:hidden w-8 px-1 py-2 text-center" onClick={e => e.stopPropagation()}>
                                            {hiddenCols.length > 0 && (
                                                <button
                                                    onClick={() => toggleRowExpand(rowId)}
                                                    className="p-1 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                                                >
                                                    {isExpanded
                                                        ? <ChevronUp className="w-3.5 h-3.5" />
                                                        : <ChevronDown className="w-3.5 h-3.5" />}
                                                </button>
                                            )}
                                        </td>
                                        {isSelectionMode && (
                                            <td className="p-3 w-10 text-center">
                                                <input type="checkbox" checked={!!selectedRowIds[rowId]} onChange={() => handleRowSelect(rowId)} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            </td>
                                        )}
                                        {columns.filter(c => visibleColumns.includes(c.accessor)).map(col => {
                                            const isEditing = editingCell?.rowId === rowId && editingCell?.columnId === col.accessor;
                                            const pendingValue = pendingChanges[rowId]?.[col.accessor];
                                            const displayValue = pendingValue !== undefined ? pendingValue : row[col.accessor];

                                            return (
                                                <td key={col.accessor}
                                                    className={cn(
                                                        "px-4 py-2 whitespace-nowrap",
                                                        col.className,
                                                        pendingValue !== undefined && "bg-yellow-100/50 dark:bg-yellow-900/20",
                                                        col.mobileHide && "hidden md:table-cell"
                                                    )}
                                                    onDoubleClick={(e) => {
                                                        if (col.editable) e.stopPropagation();
                                                        if (canUpdateClasses && col.editable && col.editable !== 'checkbox') {
                                                            setEditingCell({ rowId, columnId: col.accessor });
                                                        }
                                                    }}
                                                >
                                                    {isEditing ? (
                                                        <EditableCell value={displayValue} row={row} column={col} onUpdate={handleCellUpdate} evaluationForms={evaluationForms} pendingChanges={pendingChanges} />
                                                    ) : col.editable === 'checkbox' ? (
                                                        <input type="checkbox" checked={!!displayValue} onChange={(e) => canUpdateClasses && handleCellUpdate(rowId, col.accessor, e.target.checked)} disabled={!canUpdateClasses} />
                                                    ) : col.cell ? (
                                                        col.cell({ value: displayValue, row, rowIndex, currentPage, itemsPerPage })
                                                    ) : (displayValue === null || displayValue === undefined ? '' : displayValue)}
                                                </td>
                                            );
                                        })}
                                    </tr>

                                    {/* Expandable Row — chỉ hiện mobile */}
                                    {isExpanded && hiddenCols.length > 0 && (
                                        <tr className="md:hidden bg-blue-50/40 dark:bg-blue-900/10">
                                            <td colSpan={columns.filter(c => visibleColumns.includes(c.accessor)).length + 1} className="px-3 py-2">
                                                <div className="flex flex-col gap-y-2">
                                                    {hiddenCols.map(col => {
                                                        const displayValue = row[col.accessor];
                                                        const cellContent = col.cell
                                                            ? col.cell({ value: displayValue, row, rowIndex, currentPage, itemsPerPage })
                                                            : (displayValue === null || displayValue === undefined ? '—' : String(displayValue) || '—');
                                                        return (
                                                            <div key={col.accessor} className="flex items-baseline py-1 border-b border-gray-200/50 dark:border-gray-700/50 last:border-0 text-left">
                                                                <span className="w-28 shrink-0 text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{col.header}:</span>
                                                                <span className="text-sm font-medium text-blue-600 dark:text-blue-400 break-words whitespace-normal">{cellContent}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex-shrink-0 pt-2 hidden sm:block">
                    <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
            )}
        </div>
    );
};

export { classColumnsConfig, classColumnPresets };
export default CreditClassList;
