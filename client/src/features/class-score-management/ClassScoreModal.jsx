/*
 * Đường dẫn file: client/src/features/class-score-management/ClassScoreModal.jsx
 * Phiên bản: 10/03/2026
 * Tóm tắt:
 * - bổ sung status bar vào các API response
 * - bổ sung cột Ghi chú bảng điểm (editable) vào bảng điểm
 * - bổ sung cột Ghi chú xét thi (read-only) vào bảng điểm    
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    Edit3, Save, Printer, FileSpreadsheet, X, XCircle, CheckCircle, ArrowUpDown, ArrowUp, ArrowDown,
    Users, Settings2, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ClassStatusBar from '../../components/ui/ClassStatusBar';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
//import { usePageLogger } from '../../hooks/usePageLogger';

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
// Main Component: ClassScoreModal
// ========================================
const ClassScoreModal = ({
    isOpen,
    onClose,
    maLHP,
    tenLopHP,
    tenHP,
    classInfo,       // { MaCT2, MaKND, LockND, Daxacnhan, NhapdiemKiemtraL1/L2, NhapdiemThiL1/L2, MaGV }
    disableEdit,     // true → vô hiệu hóa Sửa/Lưu điểm
    disableConfirm,  // true → vô hiệu hóa Xác nhận điểm
    isTeacher,       // true → người dùng là GV phân công
    isAdminOrKhaothi, // true → Admin hoặc Khảo thí
    onScoresSaved,    // callback khi lưu điểm thành công (refresh DS SV trang cha)
}) => {
    //usePageLogger('Nhập điểm Lớp');

    // State
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedScores, setEditedScores] = useState({}); // { MaSV: { C11:..., C21:..., CT1:..., CT2:... } }
    const [sortConfig, setSortConfig] = useState(null); // null = giữ thứ tự SQL ORDER BY mặc định
    const [daxacnhan, setDaxacnhan] = useState(classInfo?.Daxacnhan === 1);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const tableRef = useRef(null);

    const VALID_MACT = ['002', '003', '004', '005', '006'];
    const maCT = classInfo?.MaCT2 || null;

    // ========================================
    // Edit permissions
    // ========================================
    const canEditCoefficients = useMemo(() => {
        if (disableEdit || daxacnhan) return false;
        // Chỉ GV phân công với điều kiện NhapdiemKiemtraL1 hoặc L2 được bật
        if (isTeacher && (classInfo?.NhapdiemKiemtraL1 || classInfo?.NhapdiemKiemtraL2)) return true;
        return false;
    }, [disableEdit, daxacnhan, isTeacher, classInfo]);

    const canEditExamL1 = useMemo(() => {
        if (disableEdit) return false;
        if (isAdminOrKhaothi) return true; // Admin: chỉ phụ thuộc disableEdit (handler đã xử lý)
        if (daxacnhan) return false; // GV: đã xác nhận thì khóa
        if (isTeacher && classInfo?.NhapdiemThiL1) return true;
        return false;
    }, [disableEdit, daxacnhan, isTeacher, isAdminOrKhaothi, classInfo]);

    const canEditExamL2 = useMemo(() => {
        if (disableEdit) return false;
        if (isAdminOrKhaothi) return true; // Admin: chỉ phụ thuộc disableEdit
        if (daxacnhan) return false; // GV: đã xác nhận thì khóa
        if (isTeacher && classInfo?.NhapdiemThiL2) return true;
        return false;
    }, [disableEdit, daxacnhan, isTeacher, isAdminOrKhaothi, classInfo]);

    const canEditAny = canEditCoefficients || canEditExamL1 || canEditExamL2;

    // Which columns are editable
    const editableColumns = useMemo(() => {
        const cols = new Set();
        if (canEditCoefficients) {
            const maCTtoCount = { '002': 2, '003': 3, '004': 4, '005': 5, '006': 6 };
            const numCols = maCTtoCount[maCT] || 0;
            const allCoeff = ['C11', 'C21', 'C22', 'C23', 'C24', 'C25'];
            for (let i = 0; i < numCols; i++) cols.add(allCoeff[i]);
        }
        if (canEditExamL1) cols.add('CT1');
        if (canEditExamL2) cols.add('CT2');
        // GhichuBangdiem luôn editable khi có quyền sửa bất kỳ
        if (canEditCoefficients || canEditExamL1 || canEditExamL2) cols.add('GhichuBangdiem');
        return cols;
    }, [canEditCoefficients, canEditExamL1, canEditExamL2, maCT]);

    // ========================================
    // Data fetching
    // ========================================
    const fetchStudents = useCallback(async () => {
        if (!maLHP) return;
        setLoading(true);
        try {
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
            setEditedScores({});
            setIsEditing(false);
        }
    }, [isOpen, maLHP, fetchStudents]);

    // ========================================
    // Column config
    // ========================================
    const columnsConfig = useMemo(() => {
        const scoreLessThan5Style = (value) => {
            const num = parseFloat(value);
            if (!isNaN(num) && num < 5) return { backgroundColor: '#dc2626', color: '#fbbf24' };
            return {};
        };
        const gradeFStyle = (value) => {
            if (value === 'F') return { backgroundColor: '#dc2626', color: '#fbbf24' };
            return {};
        };

        // Dynamic coefficient columns based on MaCT2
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
                editable: true,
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
            // Dynamic coefficient columns
            ...coefficientCols,
            // ĐTB KT calculated dynamically (NULL-aware)
            {
                accessor: 'TBHS_calc', header: 'ĐTB KT', className: 'text-center', sortable: true, bold: true,
                format: (_, row, getEditedValue) => {
                    if (!maCT || !VALID_MACT.includes(maCT)) return '';
                    const c11 = getEditedValue(row.MaSV, 'C11', row.C11);
                    const c21 = getEditedValue(row.MaSV, 'C21', row.C21);
                    const c22 = getEditedValue(row.MaSV, 'C22', row.C22);
                    const c23 = getEditedValue(row.MaSV, 'C23', row.C23);
                    const c24 = getEditedValue(row.MaSV, 'C24', row.C24);
                    const c25 = getEditedValue(row.MaSV, 'C25', row.C25);
                    const val = calcTBHS_nullAware(c11, c21, c22, c23, c24, c25, maCT);
                    return val !== null ? formatVN(val, 1) : '';
                }
            },
            // Xét thi L1
            {
                accessor: 'ThiL1', header: 'Xét thi L1', className: 'text-center bg-gray-50', sortable: true,
                format: (v) => {
                    if (v === 1 || v === true) return <span className="text-blue-600 dark:text-blue-400 text-base ">✓</span>;
                    return '';
                }
            },
            // Điểm L1
            { accessor: 'CT1', header: 'Thi L1', className: 'text-center bg-red-50', sortable: true, format: (v) => formatVN(v, 1), conditionalStyle: scoreLessThan5Style, editable: true },
            // ĐHP L1
            { accessor: 'DHP1', header: 'ĐHP L1', className: 'text-center bg-red-50', sortable: true, bold: true, format: (v) => formatVN(v, 1) },
            // Xét thi L2
            {
                accessor: 'ThiL2', header: 'Xét thi L2', className: 'text-center bg-gray-50', sortable: true,
                format: (v) => {
                    if (v === 1 || v === true) return <span className="text-red-600 dark:text-red-400 text-base">✓</span>;
                    return '';
                }
            },
            // Điểm L2
            { accessor: 'CT2', header: 'Thi L2', className: 'text-center bg-green-100', sortable: true, format: (v) => formatVN(v, 1), conditionalStyle: scoreLessThan5Style, editable: true },
            // ĐHP L2
            { accessor: 'DHP2', header: 'ĐHP L2', className: 'text-center bg-green-100', sortable: true, bold: true, format: (v) => formatVN(v, 1) },
            // ĐHP
            { accessor: 'DHP', header: 'ĐTK 10', className: 'text-center bg-yellow-100', sortable: true, bold: true, format: (v) => formatVN(v, 1), conditionalStyle: scoreLessThan5Style },
            // ĐHP4
            { accessor: 'DHPBon', header: 'ĐTK 4', className: 'text-center bg-yellow-100', sortable: true, bold: false, format: (v) => formatVN(v, 0) },
            // ĐHP chữ
            { accessor: 'DHPChu', header: 'Điểm chữ', className: 'text-center bg-yellow-100', sortable: true, conditionalStyle: gradeFStyle },
            // Ghi chú bảng điểm (editable)
            { accessor: 'GhichuBangdiem', header: 'GC bảng điểm', className: 'text-left min-w-[120px]', editable: 'text' },
            // Ghi chú xét thi (read-only)
            { accessor: 'GhichuXetThi', header: 'GC xét thi', className: 'text-left min-w-[120px]' },
        ];
    }, [maCT, students]);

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
        if (!sortConfig || !sortConfig.key) return students; // Giữ thứ tự SQL ORDER BY mặc định
        const sorted = [...students];
        const { key, direction } = sortConfig;

        sorted.sort((a, b) => {
            let valA = a[key];
            let valB = b[key];
            if (valA == null) valA = '';
            if (valB == null) valB = '';

            const numericFields = ['TBHS', 'TBHS_calc', 'C11', 'C21', 'C22', 'C23', 'C24', 'C25', 'ThiL1', 'CT1', 'DHP1', 'ThiL2', 'CT2', 'DHP2', 'DHP', 'DHPBon', 'Tinhtrang'];
            if (numericFields.includes(key)) {
                valA = parseFloat(valA) || 0;
                valB = parseFloat(valB) || 0;
            }

            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [students, sortConfig]);

    const handleSort = useCallback((columnKey) => {
        setSortConfig(prev => ({
            key: columnKey,
            direction: prev.key === columnKey && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    }, []);

    // ========================================
    // Score editing helpers
    // ========================================
    const getEditedValue = useCallback((maSV, field, originalValue) => {
        return editedScores[maSV]?.[field] !== undefined ? editedScores[maSV][field] : originalValue;
    }, [editedScores]);

    const handleScoreChange = useCallback((maSV, field, value) => {
        setEditedScores(prev => ({
            ...prev,
            [maSV]: {
                ...prev[maSV],
                [field]: value
            }
        }));
    }, []);

    // Handle paste from Excel
    const handlePaste = useCallback((e) => {
        if (!isEditing) return;
        const pastedText = e.clipboardData.getData('text/plain');
        if (!pastedText) return;

        const activeElement = document.activeElement;
        if (!activeElement || !activeElement.dataset.rowindex || !activeElement.dataset.field) return;

        const startRowIndex = parseInt(activeElement.dataset.rowindex);
        const field = activeElement.dataset.field;
        const lines = pastedText.split(/\r?\n/).filter(line => line.trim() !== '');

        const newScores = { ...editedScores };
        lines.forEach((line, i) => {
            const rowIndex = startRowIndex + i;
            if (rowIndex < sortedStudents.length) {
                const student = sortedStudents[rowIndex];
                const val = line.trim().replace(',', '.');
                const numVal = parseFloat(val);
                if (!isNaN(numVal) && numVal >= 0 && numVal <= 10) {
                    newScores[student.MaSV] = {
                        ...newScores[student.MaSV],
                        [field]: Math.round(numVal * 10) / 10
                    };
                }
            }
        });
        setEditedScores(newScores);
        e.preventDefault();
    }, [isEditing, editedScores, sortedStudents]);

    // Handle Enter key to move down
    const handleKeyDown = useCallback((e, rowIndex, field) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const nextRow = rowIndex + 1;
            if (nextRow < sortedStudents.length) {
                const nextInput = document.querySelector(`input[data-rowindex="${nextRow}"][data-field="${field}"]`);
                if (nextInput) nextInput.focus();
            }
        }
    }, [sortedStudents]);

    // ========================================
    // Cancel edit
    // ========================================
    const handleCancelEdit = useCallback(() => {
        setIsEditing(false);
        setEditedScores({});
    }, []);

    // ========================================
    // Save logic
    // ========================================
    const handleToggleEdit = useCallback(async () => {
        if (!isEditing) {
            setIsEditing(true);
            return;
        }

        // Saving
        const hasChanges = Object.keys(editedScores).length > 0;
        if (!hasChanges) {
            setIsEditing(false);
            return;
        }

        const loadingToast = toast.loading('Đang lưu điểm...');
        try {
            // Separate coefficient changes from exam score changes
            const coeffChanges = [];
            const examL1Changes = [];
            const examL2Changes = [];
            const coeffFields = ['C11', 'C21', 'C22', 'C23', 'C24', 'C25'];

            for (const [maSV, changes] of Object.entries(editedScores)) {
                const hasCoeffChange = coeffFields.some(f => changes[f] !== undefined);
                if (hasCoeffChange) {
                    // Build full coefficient data for this student
                    const student = students.find(s => s.MaSV === maSV);
                    const coeffData = { MaSV: maSV };
                    coeffFields.forEach(f => {
                        const raw = changes[f] !== undefined ? changes[f] : (student?.[f] ?? null);
                        if (raw === null || raw === '' || raw === undefined) { coeffData[f] = null; }
                        else { const n = parseFloat(String(raw).replace(',', '.')); coeffData[f] = isNaN(n) ? null : Math.round(n * 10) / 10; }
                    });
                    coeffChanges.push(coeffData);
                }
                if (changes.CT1 !== undefined) {
                    const raw = changes.CT1;
                    const val = (raw === null || raw === '' || raw === undefined) ? null : Math.round(parseFloat(String(raw).replace(',', '.')) * 10) / 10;
                    examL1Changes.push({ MaSV: maSV, score: isNaN(val) ? null : val });
                }
                if (changes.CT2 !== undefined) {
                    const raw = changes.CT2;
                    const val = (raw === null || raw === '' || raw === undefined) ? null : Math.round(parseFloat(String(raw).replace(',', '.')) * 10) / 10;
                    examL2Changes.push({ MaSV: maSV, score: isNaN(val) ? null : val });
                }
                // GhichuBangdiem → gửi qua save-coefficient-scores
                if (changes.GhichuBangdiem !== undefined) {
                    const student = students.find(s => s.MaSV === maSV);
                    // Nếu sinh viên này chưa có trong coeffChanges, thêm mới
                    let existing = coeffChanges.find(c => c.MaSV === maSV);
                    if (!existing) {
                        existing = { MaSV: maSV };
                        const coeffFieldsList = ['C11', 'C21', 'C22', 'C23', 'C24', 'C25'];
                        coeffFieldsList.forEach(f => {
                            const raw2 = changes[f] !== undefined ? changes[f] : (student?.[f] ?? null);
                            if (raw2 === null || raw2 === '' || raw2 === undefined) { existing[f] = null; }
                            else { const n = parseFloat(String(raw2).replace(',', '.')); existing[f] = isNaN(n) ? null : Math.round(n * 10) / 10; }
                        });
                        coeffChanges.push(existing);
                    }
                    existing.GhichuBangdiem = changes.GhichuBangdiem || '';
                }
            }

            // Collect GhichuXetThi changes
            const ghichuChanges = [];
            for (const [maSV, changes] of Object.entries(editedScores)) {
                if (changes.GhichuXetThi !== undefined) {
                    const student = students.find(s => s.MaSV === maSV);
                    ghichuChanges.push({
                        MaSV: maSV,
                        ThiL1: student?.ThiL1 ? 1 : 0,
                        ThiL2: student?.ThiL2 ? 1 : 0,
                        Sotietnghi: student?.SoGioNghi || 0,
                        GhichuXetThi: changes.GhichuXetThi || ''
                    });
                }
            }

            // Save coefficient scores
            if (coeffChanges.length > 0) {
                await axiosInstance.post('/class-score/save-coefficient-scores', {
                    maLHP,
                    scores: coeffChanges,
                    columnName: 'Hệ số',
                    tenLopHP,
                    tenHP
                });
            }

            // Save exam L1 scores
            if (examL1Changes.length > 0) {
                await axiosInstance.post('/class-score/save-exam-scores', {
                    maLHP,
                    examType: 1,
                    scores: examL1Changes,
                    tenLopHP,
                    tenHP
                });
            }

            // Save exam L2 scores
            if (examL2Changes.length > 0) {
                await axiosInstance.post('/class-score/save-exam-scores', {
                    maLHP,
                    examType: 2,
                    scores: examL2Changes,
                    tenLopHP,
                    tenHP
                });
            }

            // Save GhichuXetThi changes
            if (ghichuChanges.length > 0) {
                await axiosInstance.post('/class-score/save-exam-conditions', {
                    maLHP,
                    tenLopHP,
                    tenHP,
                    conditions: ghichuChanges
                });
            }

            toast.success('Lưu điểm thành công!', { id: loadingToast });
            setIsEditing(false);
            setEditedScores({});
            // Refresh data (separate try/catch để không override toast thành công)
            try {
                await fetchStudents();
                if (onScoresSaved) onScoresSaved();
            } catch (refreshErr) {
                console.error('Refresh after save error:', refreshErr);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu điểm thất bại.', { id: loadingToast });
        }
    }, [isEditing, editedScores, students, maLHP, tenLopHP, tenHP, fetchStudents, onScoresSaved]);

    // ========================================
    // Confirm scores
    // ========================================
    const handleConfirmScores = useCallback(async () => {
        setConfirmLoading(true);
        try {
            await axiosInstance.post('/class-score/confirm-scores', {
                maLHP,
                tenLopHP,
                tenHP
            });
            toast.success('Xác nhận điểm thành công!');
            setDaxacnhan(true);
            setConfirmModalOpen(false);
            setIsEditing(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Xác nhận điểm thất bại.');
        } finally {
            setConfirmLoading(false);
        }
    }, [maLHP, tenLopHP, tenHP]);

    // ========================================
    // Sort indicator
    // ========================================
    const SortIndicator = ({ columnKey }) => {
        if (!sortConfig || sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 text-blue-500" /> : <ArrowDown className="w-3 h-3 ml-1 text-blue-500" />;
    };

    // ========================================
    // Render
    // ========================================
    if (!isOpen) return null;

    const visibleCols = columnsConfig.filter(c => visibleColumns.includes(c.accessor));
    // Admin/Khaothi: disableEdit đã được tính đúng từ handler; GV: daxacnhan cũng lock editing
    const actualDisableEdit = disableEdit || (!isAdminOrKhaothi && daxacnhan);
    const actualDisableConfirm = disableConfirm || daxacnhan;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="flex flex-col w-[95vw] h-[92vh] bg-gray-100 dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">

                {/* Gradient Header */}
                <div className="flex-shrink-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white px-5 py-3 shadow-xl shadow-teal-500/15">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">ĐIỂM LỚP HỌC PHẦN</h1>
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
                            <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                            <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">Danh sách điểm sinh viên</h3>
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-700 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800">
                                {sortedStudents.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            {/* Sửa/Lưu điểm */}
                            <button
                                onClick={handleToggleEdit}
                                disabled={actualDisableEdit && !isEditing}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                                    actualDisableEdit && !isEditing
                                        ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none"
                                        : isEditing
                                            ? "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:shadow-xl hover:scale-105 text-white shadow-emerald-500/30"
                                            : "bg-gradient-to-r from-blue-600 to-sky-500 hover:shadow-xl hover:scale-105 text-white shadow-blue-500/30"
                                )}
                            >
                                {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                                <span>{isEditing ? 'Lưu điểm' : 'Nhập điểm'}</span>
                            </button>

                            {/* Hủy bỏ (chỉ hiện khi đang edit) */}
                            {isEditing && (
                                <button
                                    onClick={handleCancelEdit}
                                    className="flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer bg-gradient-to-r from-gray-500 to-gray-400 hover:shadow-xl hover:scale-105 text-white shadow-gray-500/30"
                                >
                                    <XCircle className="w-4 h-4" />
                                    <span>Hủy bỏ</span>
                                </button>
                            )}

                            {/* Xác nhận / Đã xác nhận */}
                            <button
                                onClick={() => !daxacnhan && setConfirmModalOpen(true)}
                                disabled={actualDisableConfirm}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 text-sm cursor-pointer",
                                    daxacnhan
                                        ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-emerald-500/30 cursor-default"
                                        : actualDisableConfirm
                                            ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none"
                                            : "bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-xl hover:scale-105 text-white shadow-amber-500/30 active:scale-95"
                                )}
                            >
                                <CheckCircle className="w-4 h-4" />
                                <span>{daxacnhan ? 'Đã xác nhận' : 'Xác nhận điểm'}</span>
                            </button>


                            {/* Column visibility */}
                            <ColumnVisibilityMenu columns={columnsConfig} visibleColumns={visibleColumns} onToggle={handleToggleColumn} />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="flex-grow overflow-auto m-4 border border-gray-200/80 dark:border-gray-700/60 rounded-xl shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm" ref={tableRef} onPaste={handlePaste}>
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
                                                return (
                                                    <td key={col.accessor} className={cn("px-3 py-2.5 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300", col.className)}>
                                                        {rowIndex + 1}
                                                    </td>
                                                );
                                            }

                                            // Editable score cell (numeric)
                                            if (isEditing && col.editable === true && editableColumns.has(col.accessor)) {
                                                const currentVal = getEditedValue(row.MaSV, col.accessor, row[col.accessor]);
                                                const displayVal = (() => {
                                                    if (currentVal === null || currentVal === undefined || currentVal === '') return '';
                                                    // Raw string (đang gõ) → hiển thị as-is (thay . → ,)
                                                    if (typeof currentVal === 'string') return currentVal.replace('.', ',');
                                                    // Number (từ DB hoặc sau blur) → format
                                                    const num = parseFloat(currentVal);
                                                    if (isNaN(num)) return '';
                                                    return (Math.round(num * 10) / 10).toFixed(1).replace('.', ',');
                                                })();
                                                return (
                                                    <td key={col.accessor} className="px-1 py-1 text-center">
                                                        <input
                                                            type="text"
                                                            data-rowindex={rowIndex}
                                                            data-field={col.accessor}
                                                            value={displayVal}
                                                            onChange={(e) => {
                                                                let val = e.target.value.replace(',', '.');
                                                                if (val === '') {
                                                                    handleScoreChange(row.MaSV, col.accessor, null);
                                                                    return;
                                                                }
                                                                // Cho phép gõ tự do: chữ số + tối đa 1 dấu chấm + 1 số thập phân
                                                                if (/^\d*\.?\d?$/.test(val)) {
                                                                    handleScoreChange(row.MaSV, col.accessor, val); // Lưu raw string
                                                                }
                                                            }}
                                                            onBlur={(e) => {
                                                                // Format thành số khi rời ô
                                                                const val = e.target.value.replace(',', '.');
                                                                if (val === '' || val === null) {
                                                                    handleScoreChange(row.MaSV, col.accessor, null);
                                                                    return;
                                                                }
                                                                const num = parseFloat(val);
                                                                if (!isNaN(num) && num >= 0 && num <= 10) {
                                                                    handleScoreChange(row.MaSV, col.accessor, Math.round(num * 10) / 10);
                                                                } else {
                                                                    handleScoreChange(row.MaSV, col.accessor, null);
                                                                }
                                                            }}
                                                            onKeyDown={(e) => handleKeyDown(e, rowIndex, col.accessor)}
                                                            className="w-16 px-2 py-1 text-center border-2 border-teal-400 dark:border-teal-600 rounded bg-teal-50 dark:bg-teal-900/20 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all text-sm"
                                                        />
                                                    </td>
                                                );
                                            }

                                            // Editable text cell (GhichuBangdiem)
                                            if (isEditing && col.editable === 'text' && editableColumns.has(col.accessor)) {
                                                const currentVal = getEditedValue(row.MaSV, col.accessor, row[col.accessor]);
                                                return (
                                                    <td key={col.accessor} className={cn("px-1 py-1", col.className)}>
                                                        <div className="relative flex items-center">
                                                            <input
                                                                type="text"
                                                                value={currentVal || ''}
                                                                onChange={(e) => handleScoreChange(row.MaSV, col.accessor, e.target.value)}
                                                                className="w-full px-2 py-1 pr-7 border-2 border-teal-400 dark:border-teal-600 rounded bg-teal-50 dark:bg-teal-900/20 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all text-sm"
                                                            />
                                                            {currentVal && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleScoreChange(row.MaSV, col.accessor, '')}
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

                                            // Display cell with formatting
                                            const rawValue = getEditedValue(row.MaSV, col.accessor, row[col.accessor]);
                                            let displayValue = rawValue;
                                            let cellStyle = {};

                                            if (col.format) {
                                                displayValue = col.format(rawValue, row, getEditedValue);
                                            }
                                            if (col.conditionalStyle) {
                                                cellStyle = col.conditionalStyle(rawValue, row) || {};
                                            }

                                            return (
                                                <td
                                                    key={col.accessor}
                                                    className={cn(
                                                        "px-3 py-2.5 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300",
                                                        col.className || 'text-center',
                                                        col.bold && 'font-bold'
                                                    )}
                                                    style={cellStyle}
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

                {/* Confirmation Modal */}
                <ConfirmationModal
                    isOpen={confirmModalOpen}
                    onClose={() => setConfirmModalOpen(false)}
                    onConfirm={handleConfirmScores}
                    title="Xác nhận điểm"
                    message="Thầy cô hãy kiểm tra các cột điểm đã nhập đầy đủ (không để trống) và chính xác. Nếu &quot;đồng ý&quot; hệ thống sẽ chốt điểm?"
                    confirmText="Chấp nhận"
                    cancelText="Hủy bỏ"
                    variant="question"
                    isLoading={confirmLoading}
                />
            </div>
        </div>
    );
};

export default ClassScoreModal;
