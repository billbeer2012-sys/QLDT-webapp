/*
 * Đường dẫn file: client/src/features/class-score-management/ExamConditionModal.jsx
 * Phiên bản: 04/03/2026
 * Tóm tắt:
 * - bổ sung status bar vào các API response    
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    Save, Printer, FileSpreadsheet, X, CheckCircle, ArrowUpDown, ArrowUp, ArrowDown,
    Users, Settings2, Edit3, Wand2, Calculator, Undo2
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ClassStatusBar from '../../components/ui/ClassStatusBar';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
//import { usePageLogger } from '../../hooks/usePageLogger';
import * as XLSX from 'xlsx';

// ========================================
// Helper: Format số theo VN locale (dấu phẩy)
// ========================================
const formatVN = (value, decimals = 1) => {
    if (value === null || value === undefined || value === '') return '';
    const num = parseFloat(value);
    if (isNaN(num)) return '';
    return (Math.round(num * 10) / 10).toFixed(decimals).replace('.', ',');
};

// ========================================
// Helper: NULL-aware TBHS calculation (client-side)
// Tham khảo logic từ ClassScoreModal.jsx
// ========================================
const calcTBHS_nullAware = (c11, c21, c22, c23, c24, c25, maCT) => {
    const maCTtoCount = { '002': 2, '003': 3, '004': 4, '005': 5, '006': 6 };
    const numCols = maCTtoCount[maCT] || 0;
    if (numCols === 0) return null;

    const vals = [c11, c21, c22, c23, c24, c25];
    for (let i = 0; i < numCols; i++) {
        if (vals[i] === null || vals[i] === undefined || vals[i] === '') return null;
    }

    const v11 = parseFloat(c11);
    const v21 = parseFloat(c21) || 0;
    const v22 = parseFloat(c22) || 0;
    const v23 = parseFloat(c23) || 0;
    const v24 = parseFloat(c24) || 0;
    const v25 = parseFloat(c25) || 0;

    switch (maCT) {
        case '002': return Math.round((v11 + v21 * 2) / 3 * 10) / 10;
        case '003': return Math.round((v11 + v21 * 2 + v22 * 2) / 5 * 10) / 10;
        case '004': return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2) / 7 * 10) / 10;
        case '005': return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2 + v24 * 2) / 9 * 10) / 10;
        case '006': return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2 + v24 * 2 + v25 * 2) / 11 * 10) / 10;
        default: return null;
    }
};

const VALID_MACT = ['002', '003', '004', '005', '006'];

// ========================================
// Component: ColumnVisibilityMenu
// ========================================
const ColumnVisibilityMenu = ({ columns, visibleColumns, onToggle }) => {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 cursor-pointer">
                    <Settings2 className="w-4 h-4" />
                </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content sideOffset={5} className="w-56 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-[60] max-h-96 overflow-y-auto">
                    {columns.map(col => (
                        <DropdownMenu.CheckboxItem
                            key={col.accessor}
                            checked={visibleColumns.includes(col.accessor)}
                            onCheckedChange={() => !col.isLocked && onToggle(col.accessor)}
                            onSelect={(e) => e.preventDefault()}
                            disabled={col.isLocked}
                            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm data-[disabled]:opacity-50"
                        >
                            <DropdownMenu.ItemIndicator className="w-4 h-4">
                                <CheckCircle className="w-4 h-4 text-blue-600" />
                            </DropdownMenu.ItemIndicator>
                            <span className={cn("flex-grow", !visibleColumns.includes(col.accessor) && "pl-5")}>{col.header}</span>
                        </DropdownMenu.CheckboxItem>
                    ))}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};

// ========================================
// Main Component: ExamConditionModal
// ========================================
const ExamConditionModal = ({
    isOpen,
    onClose,
    maLHP,
    tenLopHP,
    tenHP,
    disableButtons, // disable các nút Xét, Lưu
    isTeacher, // check right to save
    isAdminOrKhaothi,
    onScoresSaved, // reload parent after save
}) => {
    //usePageLogger('Xét điều kiện dự thi');

    // State
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedData, setEditedData] = useState({}); // { MaSV: { ThiL1, ThiL2, GhichuXetThi } }
    const [sortConfig, setSortConfig] = useState(null);
    const tableRef = useRef(null);

    // Fetch classInfo for StatusBar
    const [classInfo, setClassInfo] = useState(null);
    useEffect(() => {
        if (isOpen && maLHP) {
            axiosInstance.get(`/class-score/class-info/${maLHP}`)
                .then(res => setClassInfo(res.data))
                .catch(() => setClassInfo(null));
        }
    }, [isOpen, maLHP]);

    // ========================================
    // Fetch data
    // ========================================
    const fetchStudents = useCallback(async () => {
        if (!maLHP) return;
        setLoading(true);
        try {
            // Re-using the class-score endpoint since it now returns SoGioNghi and TyLeNghi
            const response = await axiosInstance.get(`/class-score/students/${maLHP}`);
            setStudents(response.data);
        } catch (error) {
            toast.error('Không thể tải danh sách sinh viên.');
        } finally {
            setLoading(false);
        }
    }, [maLHP]);

    useEffect(() => {
        if (isOpen && maLHP) {
            fetchStudents();
            setEditedData({});
            setIsEditing(false);
        }
    }, [isOpen, maLHP, fetchStudents]);

    // ========================================
    // Columns config
    // ========================================
    const maCT = students.length > 0 && students[0].MaCT2 ? students[0].MaCT2 : null;

    const columnsConfig = useMemo(() => {
        // Dynamic coefficient columns based on MaCT2 (tham khảo ClassScoreModal)
        const coefficientCols = [];
        const allCoeffDefs = [
            { accessor: 'C11', header: 'KTr 11' },
            { accessor: 'C21', header: 'KTr 21' },
            { accessor: 'C22', header: 'KTr 22' },
            { accessor: 'C23', header: 'KTr 23' },
            { accessor: 'C24', header: 'KTr 24' },
            { accessor: 'C25', header: 'KTr 25' },
        ];
        const maCTtoCount = { '002': 2, '003': 3, '004': 4, '005': 5, '006': 6 };
        const numCols = maCTtoCount[maCT] || 0;
        for (let i = 0; i < numCols; i++) {
            coefficientCols.push({
                accessor: allCoeffDefs[i].accessor,
                header: allCoeffDefs[i].header,
                className: 'text-center',
                sortable: true,
                format: (v) => formatVN(v, 1),
            });
        }

        return [
            { accessor: 'stt', header: 'Stt', isLocked: true, className: 'text-center w-12' },
            {
                accessor: 'Tinhtrang', header: 'TTr', className: 'text-center', sortable: true,
                format: (v) => {
                    const val = parseInt(v);
                    if (val === 0) return <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>;
                    if (val === 1) return <span className="text-amber-600 dark:text-amber-400 font-semibold">BL</span>;
                    if (val === 2) return <span className="text-red-600 dark:text-red-400 font-semibold">Nghỉ</span>;
                    if (val === 3) return <span className="text-blue-600 dark:text-blue-400 font-semibold">TN</span>;
                    return '';
                }
            },
            { accessor: 'Maso', header: 'Mã số', isLocked: true, className: 'text-center', sortable: true },
            { accessor: 'Holot', header: 'Họ lót', className: 'text-left', sortable: true },
            { accessor: 'Ten', header: 'Tên', isLocked: true, className: 'text-left', sortable: true },
            { accessor: 'SoGioNghi', header: 'Số giờ nghỉ', className: 'text-center', sortable: true, format: (v) => Number(v).toFixed(0) },
            {
                accessor: 'TyLeNghi', header: 'Tỷ lệ nghỉ (%)', className: 'text-center font-semibold', sortable: true,
                format: (v) => Number(v).toFixed(1),
                conditionalStyle: (value) => {
                    const num = parseFloat(value);
                    if (!isNaN(num) && num > 30) return { backgroundColor: '#dc2626', color: '#fbbf24', fontWeight: 'bold' };
                    return {};
                }
            },
            // Dynamic coefficient columns
            ...coefficientCols,
            // ĐTB KT - tính toán client-side (NULL-aware), KHÔNG load từ DB
            {
                accessor: 'TBHS_calc', header: 'ĐTB KT', className: 'text-center font-bold', sortable: true, bold: true,
                format: (_, row, getEditedValue) => {
                    if (!maCT || !VALID_MACT.includes(maCT)) return '';
                    const c11 = getEditedValue ? getEditedValue(row.MaSV, 'C11', row.C11) : row.C11;
                    const c21 = getEditedValue ? getEditedValue(row.MaSV, 'C21', row.C21) : row.C21;
                    const c22 = getEditedValue ? getEditedValue(row.MaSV, 'C22', row.C22) : row.C22;
                    const c23 = getEditedValue ? getEditedValue(row.MaSV, 'C23', row.C23) : row.C23;
                    const c24 = getEditedValue ? getEditedValue(row.MaSV, 'C24', row.C24) : row.C24;
                    const c25 = getEditedValue ? getEditedValue(row.MaSV, 'C25', row.C25) : row.C25;
                    const val = calcTBHS_nullAware(c11, c21, c22, c23, c24, c25, maCT);
                    return val !== null ? formatVN(val, 1) : '';
                },
                // Style riêng cho TBHS_calc: cần tính lại giá trị để so sánh
                conditionalStyle: (_, row) => {
                    if (!maCT || !VALID_MACT.includes(maCT)) return {};
                    const val = calcTBHS_nullAware(row?.C11, row?.C21, row?.C22, row?.C23, row?.C24, row?.C25, maCT);
                    if (val !== null && val < 5) return { backgroundColor: '#dc2626', color: '#fbbf24', fontWeight: 'bold' };
                    return {};
                }
            },
            { accessor: 'ThiL1', header: 'Xét thi L1', className: 'text-center', editable: 'checkbox', isBoolean: true },
            { accessor: 'CT1', header: 'Thi L1', className: 'text-center bg-red-50', sortable: true, format: (v) => formatVN(v, 1) },
            { accessor: 'DHP1', header: 'ĐHP L1', className: 'text-center bg-red-50', sortable: true, format: (v) => formatVN(v, 1), bold: true },
            { accessor: 'ThiL2', header: 'Xét thi L2', className: 'text-center bg-gray-50', editable: 'checkbox', isBoolean: true },
            { accessor: 'GhichuXetThi', header: 'Ghi chú xét thi', className: 'text-left', editable: 'text', noWrap: false, minWidth: 180 },
        ];
    }, [maCT]);

    // Column visibility
    const [visibleColumns, setVisibleColumns] = useState([]);
    useEffect(() => {
        setVisibleColumns(columnsConfig.filter(c => !c.defaultHidden).map(c => c.accessor));
    }, [columnsConfig]);

    const handleToggleColumn = useCallback((accessor) => {
        setVisibleColumns(prev =>
            prev.includes(accessor)
                ? prev.filter(c => c !== accessor)
                : [...prev, accessor]
        );
    }, []);

    // ========================================
    // Sorting
    // ========================================
    const sortedStudents = useMemo(() => {
        if (!students.length) return [];
        if (!sortConfig || !sortConfig.key) return students;
        const sorted = [...students];
        const { key, direction } = sortConfig;

        sorted.sort((a, b) => {
            let valA, valB;

            // TBHS_calc là cột tính toán, không có trong dữ liệu gốc
            if (key === 'TBHS_calc') {
                valA = calcTBHS_nullAware(a.C11, a.C21, a.C22, a.C23, a.C24, a.C25, maCT) ?? -1;
                valB = calcTBHS_nullAware(b.C11, b.C21, b.C22, b.C23, b.C24, b.C25, maCT) ?? -1;
            } else {
                valA = a[key];
                valB = b[key];
            }
            if (valA == null) valA = '';
            if (valB == null) valB = '';

            const numericFields = ['SoGioNghi', 'TyLeNghi', 'C11', 'C21', 'C22', 'C23', 'C24', 'C25', 'CT1', 'CT2', 'DHP1', 'DHP2', 'DHP', 'DHPBon', 'Tinhtrang'];
            if (numericFields.includes(key)) {
                valA = parseFloat(valA) || 0;
                valB = parseFloat(valB) || 0;
            }

            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [students, sortConfig, maCT]);

    const handleSort = useCallback((columnKey) => {
        setSortConfig(prev => ({
            key: columnKey,
            direction: prev.key === columnKey && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    }, []);

    // ========================================
    // Edit helpers
    // ========================================
    const getEditedValue = useCallback((maSV, field, originalValue) => {
        return editedData[maSV]?.[field] !== undefined ? editedData[maSV][field] : originalValue;
    }, [editedData]);

    const handleDataChange = useCallback((maSV, field, value) => {
        setEditedData(prev => ({
            ...prev,
            [maSV]: {
                ...prev[maSV],
                [field]: value
            }
        }));
    }, []);

    const handleAutoConditionCheck = useCallback(() => {
        setIsEditing(true);
        const newData = { ...editedData };

        students.forEach(student => {
            // Tính ĐTB KT client-side thay vì load từ DB
            const tbhS = calcTBHS_nullAware(student.C11, student.C21, student.C22, student.C23, student.C24, student.C25, maCT);
            const tbhSValue = tbhS !== null ? tbhS : 0;
            const tyLeNghi = student.TyLeNghi !== null ? parseFloat(student.TyLeNghi) : 0;
            const hasCT1 = student.CT1 !== null && student.CT1 !== undefined;

            let ghiChu = student.GhichuXetThi || '';
            let thiL1 = student.ThiL1 === 1 || student.ThiL1 === true;

            // Logic xét L1 (nếu chưa có điểm thi L1)
            if (!hasCT1) {
                if (tbhSValue >= 5 && tyLeNghi <= 30) {
                    thiL1 = true;
                } else {
                    thiL1 = false;
                }
            }

            // Logic set Ghi chú
            if (tbhSValue < 5 && tyLeNghi > 30) {
                ghiChu = "HỌC LẠI: Nghỉ quá quy định + Không đủ điểm";
            } else if (tyLeNghi > 30) {
                ghiChu = "HỌC LẠI: Nghỉ quá quy định";
            } else if (tbhSValue < 5) {
                ghiChu = "HỌC LẠI: Không đủ điểm";
            } else {
                ghiChu = ""; // Đã đủ điều kiện thì xóa ghi chú
            }

            // Chỉ cập nhật nếu có thay đổi
            const currentThiL1 = getEditedValue(student.MaSV, 'ThiL1', student.ThiL1) === 1 || getEditedValue(student.MaSV, 'ThiL1', student.ThiL1) === true;
            const currentGhiChu = getEditedValue(student.MaSV, 'GhichuXetThi', student.GhichuXetThi) || '';

            if (currentThiL1 !== thiL1 || currentGhiChu !== ghiChu) {
                if (!newData[student.MaSV]) newData[student.MaSV] = {};
                if (!hasCT1) newData[student.MaSV].ThiL1 = thiL1 ? 1 : 0;
                newData[student.MaSV].GhichuXetThi = ghiChu;
            }
        });

        setEditedData(newData);
        toast.success("Đã chạy xét điều kiện tự động!");
    }, [students, editedData, getEditedValue, maCT]);


    // ========================================
    // Save logic
    // ========================================
    const handleSaveConditions = useCallback(async () => {
        const hasChanges = Object.keys(editedData).length > 0;
        if (!hasChanges) {
            toast('Không có thay đổi nào để lưu.', { icon: 'ℹ️' });
            setIsEditing(false);
            return;
        }

        const loadingToast = toast.loading('Đang lưu xét điều kiện thi...');
        try {
            const updates = [];
            for (const [maSV, changes] of Object.entries(editedData)) {
                // Ensure we don't send undefined, map missing values back from original student
                const student = students.find(s => s.MaSV === maSV);
                const thiL1 = changes.ThiL1 !== undefined ? (changes.ThiL1 ? 1 : 0) : student.ThiL1;
                const thiL2 = changes.ThiL2 !== undefined ? (changes.ThiL2 ? 1 : 0) : student.ThiL2;
                const ghichu = changes.GhichuXetThi !== undefined ? changes.GhichuXetThi : student.GhichuXetThi;

                updates.push({
                    MaSV: maSV,
                    ThiL1: thiL1,
                    ThiL2: thiL2,
                    Sotietnghi: student.SoGioNghi || 0, // Cập nhật luôn Sotietnghi theo yêu cầu
                    GhichuXetThi: ghichu
                });
            }

            await axiosInstance.post('/class-score/save-exam-conditions', {
                maLHP,
                tenLopHP,
                tenHP,
                conditions: updates
            });

            toast.success('Lưu xét thi thành công!', { id: loadingToast });
            setIsEditing(false);
            setEditedData({});

            try {
                await fetchStudents();
                if (onScoresSaved) onScoresSaved();
            } catch (err) {
                console.error('Refresh error:', err);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu xét thi thất bại.', { id: loadingToast });
        }
    }, [editedData, students, maLHP, tenLopHP, tenHP, fetchStudents, onScoresSaved]);


    const handleToggleEdit = () => setIsEditing(true);

    const handleCancelEdit = useCallback(() => {
        setIsEditing(false);
        setEditedData({});
    }, []);

    // ========================================
    // Export Excel
    // ========================================
    const handleExport = useCallback(() => {
        if (!sortedStudents.length) {
            toast.error('Không có dữ liệu để xuất!');
            return;
        }

        const wb = XLSX.utils.book_new();

        // Define columns to export, respect visibleColumns
        const exportCols = columnsConfig.filter(c => visibleColumns.includes(c.accessor));

        // Create headers
        const headers = exportCols.map(c => c.header);

        // Create data rows
        const dataRows = sortedStudents.map((student, index) => {
            return exportCols.map(col => {
                if (col.accessor === 'stt') return index + 1;

                const rawValue = getEditedValue(student.MaSV, col.accessor, student[col.accessor]);

                if (col.isBoolean) {
                    return (rawValue === 1 || rawValue === true) ? 'x' : '';
                }

                if (col.format && typeof col.format === 'function') {
                    // TBHS_calc: tính client-side cho Excel
                    if (col.accessor === 'TBHS_calc') {
                        const val = calcTBHS_nullAware(student.C11, student.C21, student.C22, student.C23, student.C24, student.C25, maCT);
                        return val !== null ? val : '';
                    }
                    // Tránh dùng formatVN cho Excel vì Excel xử lý số chuẩn tiếng Anh tốt hơn
                    // Trả về số để Excel có thể parse thành Number
                    const numericFields = ['SoGioNghi', 'TyLeNghi', 'C11', 'C21', 'C22', 'C23', 'C24', 'C25', 'CT1', 'CT2', 'DHP1', 'DHP2', 'DHP', 'DHPBon', 'Tinhtrang'];
                    if (numericFields.includes(col.accessor)) {
                        return rawValue !== null && rawValue !== undefined ? Number(rawValue) : '';
                    }
                    return typeof rawValue === 'object' ? '' : rawValue;
                }

                return rawValue;
            });
        });

        const wsData = [headers, ...dataRows];
        const ws = XLSX.utils.aoa_to_sheet(wsData);

        // Customize column widths
        const colWidths = exportCols.map(c => {
            if (c.accessor === 'stt') return { wch: 5 };
            if (c.accessor === 'Maso') return { wch: 15 };
            if (c.accessor === 'Holot') return { wch: 20 };
            if (c.accessor === 'Ten') return { wch: 10 };
            if (c.accessor === 'GhichuXetThi') return { wch: 40 };
            return { wch: 12 };
        });
        ws['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, 'Danh_Sach_Xet_Thi');
        XLSX.writeFile(wb, `Danh_Sach_Xet_Thi_${tenLopHP || maLHP}.xlsx`);
        toast.success(`Đã xuất file Excel: Danh_Sach_Xet_Thi_${tenLopHP || maLHP}.xlsx`, { duration: 3000 });
    }, [sortedStudents, columnsConfig, visibleColumns, getEditedValue, tenLopHP, maLHP]);

    // ========================================
    // Sort indicator
    // ========================================
    const SortIndicator = ({ columnKey }) => {
        if (!sortConfig || sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 text-blue-500" /> : <ArrowDown className="w-3 h-3 ml-1 text-blue-500" />;
    };

    if (!isOpen) return null;
    const visibleCols = columnsConfig.filter(c => visibleColumns.includes(c.accessor));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="flex flex-col w-[95vw] h-[92vh] bg-gray-100 dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">

                {/* Gradient Header */}
                <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white px-5 py-3 shadow-xl shadow-blue-500/15">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">XÉT ĐIỀU KIỆN DỰ THI</h1>
                            <p className="text-sm text-white/80 mt-0.5">
                                {tenLopHP} — {tenHP}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                            title="Đóng"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800 px-4 py-3 border-b border-gray-200/80 dark:border-gray-700/60">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">Danh sách cần xét</h3>
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
                                {sortedStudents.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 flex-nowrap">
                            <button
                                onClick={handleToggleEdit}
                                disabled={disableButtons || isEditing}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                                    disableButtons || isEditing
                                        ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none"
                                        : "bg-gradient-to-r from-blue-600 to-sky-500 hover:shadow-xl hover:scale-105 text-white shadow-blue-500/30"
                                )}
                            >
                                <Edit3 className="w-4 h-4" />
                                <span>Xét</span>
                            </button>

                            {isEditing && (
                                <button
                                    onClick={handleCancelEdit}
                                    className="flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer bg-gradient-to-r from-rose-500 to-red-500 hover:shadow-xl hover:scale-105 text-white shadow-rose-500/30"
                                >
                                    <Undo2 className="w-4 h-4" />
                                    <span>Hủy</span>
                                </button>
                            )}

                            <button
                                onClick={handleAutoConditionCheck}
                                disabled={disableButtons || isEditing === false}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                                    disableButtons || !isEditing
                                        ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none"
                                        : "bg-gradient-to-r from-violet-500 to-purple-500 hover:shadow-xl hover:scale-105 text-white shadow-violet-500/30"
                                )}
                            >
                                <Wand2 className="w-4 h-4" />
                                <span className="hidden sm:inline">Xét tự động</span>
                            </button>

                            <div className="w-px h-8 bg-gray-300 mx-1 hidden sm:block"></div>

                            <button
                                onClick={handleSaveConditions}
                                disabled={disableButtons || !isEditing}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                                    disableButtons || !isEditing
                                        ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none opacity-50"
                                        : "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:shadow-xl hover:scale-105 text-white shadow-emerald-500/30"
                                )}
                            >
                                <Save className="w-4 h-4" />
                                <span className="hidden sm:inline">Lưu xét</span>
                            </button>


                            {/* Column visibility */}
                            <ColumnVisibilityMenu columns={columnsConfig} visibleColumns={visibleColumns} onToggle={handleToggleColumn} />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="flex-grow overflow-auto m-4 border border-gray-200/80 dark:border-gray-700/60 rounded-xl shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm" ref={tableRef}>
                    {loading ? (
                        <div className="flex items-center justify-center h-32">
                            <LoadingSpinner size="md" text="Đang tải..." />
                        </div>
                    ) : sortedStudents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400">
                            <Users className="w-10 h-10 mb-2 opacity-30" />
                            <p className="text-sm">Không có sinh viên nào</p>
                        </div>
                    ) : (
                        <table className="min-w-full text-sm">
                            <thead className="sticky top-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 z-10">
                                <tr>
                                    {visibleCols.map(col => (
                                        <th
                                            key={col.accessor}
                                            className={cn(
                                                "px-3 py-3 font-semibold text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300",
                                                "border-b-2 border-gray-200 dark:border-gray-600",
                                                col.className || 'text-center'
                                            )}
                                            style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                                        >
                                            {col.sortable ? (
                                                <button
                                                    className="flex items-center gap-0.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mx-auto cursor-pointer"
                                                    onClick={() => handleSort(col.accessor)}
                                                >
                                                    {col.header}
                                                    <SortIndicator columnKey={col.accessor} />
                                                </button>
                                            ) : col.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {sortedStudents.map((row, rowIndex) => (
                                    <tr key={row.MaSV} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        {visibleCols.map(col => {
                                            // STT
                                            if (col.accessor === 'stt') {
                                                return <td key={col.accessor} className={cn("px-3 py-2.5 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300", col.className)}>{rowIndex + 1}</td>;
                                            }

                                            // Editable Cell
                                            if (isEditing && col.editable) {
                                                const currentVal = getEditedValue(row.MaSV, col.accessor, row[col.accessor]);

                                                if (col.isBoolean) {
                                                    // Nếu vô hiệu hóa do đã có điểm thi L1 -> false.
                                                    const hasCT1 = row.CT1 !== null && row.CT1 !== undefined;
                                                    const disCT1 = col.accessor === 'ThiL1' && hasCT1;
                                                    const isChecked = currentVal === 1 || currentVal === true;

                                                    return (
                                                        <td key={col.accessor} className={cn("px-1 py-1 text-center", col.className)}>
                                                            <input
                                                                type="checkbox"
                                                                className={cn("w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500", disCT1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer")}
                                                                checked={isChecked}
                                                                disabled={disCT1}
                                                                onChange={(e) => handleDataChange(row.MaSV, col.accessor, e.target.checked ? 1 : 0)}
                                                            />
                                                        </td>
                                                    );
                                                }

                                                if (col.editable === 'text') {
                                                    return (
                                                        <td key={col.accessor} className={cn("px-1 py-1 text-center", col.className)}>
                                                            <div className="relative flex items-center">
                                                                <input
                                                                    type="text"
                                                                    value={currentVal || ''}
                                                                    onChange={(e) => handleDataChange(row.MaSV, col.accessor, e.target.value)}
                                                                    className="w-full px-2 py-1 pr-7 border-2 border-indigo-400 dark:border-indigo-600 rounded bg-indigo-50 dark:bg-indigo-900/20 focus:outline-none focus:border-indigo-500 text-sm"
                                                                />
                                                                {currentVal && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDataChange(row.MaSV, col.accessor, '')}
                                                                        className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                                                        title="Xóa ghi chú"
                                                                    >
                                                                        <X className="w-3.5 h-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    );
                                                }
                                            }

                                            // Display cell
                                            const rawValue = getEditedValue(row.MaSV, col.accessor, row[col.accessor]);
                                            let displayValue = rawValue;

                                            if (col.isBoolean) {
                                                displayValue = (rawValue === 1 || rawValue === true) ? <span className="text-blue-600 font-bold">✓</span> : '';
                                            } else if (col.format) {
                                                displayValue = col.format(rawValue, row, getEditedValue);
                                            }

                                            // Conditional style (nền đỏ + chữ vàng)
                                            const cellStyle = col.conditionalStyle
                                                ? col.conditionalStyle(rawValue, row)
                                                : {};

                                            return (
                                                <td
                                                    key={col.accessor}
                                                    className={cn(
                                                        "px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300",
                                                        col.noWrap !== false && 'whitespace-nowrap',
                                                        col.className || 'text-center',
                                                        col.bold && 'font-bold'
                                                    )}
                                                    style={{ ...cellStyle, ...(col.minWidth ? { minWidth: col.minWidth } : {}) }}
                                                >
                                                    {displayValue === null || displayValue === undefined ? '' : displayValue}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Status Bar */}
                <ClassStatusBar classInfo={classInfo} />
            </div>
        </div>
    );
};

export default ExamConditionModal;
