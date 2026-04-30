/*
 * Đường dẫn file: client/src/features/exam-room-management/ExamRoomScoreModal.jsx
 * Phiên bản: 05/03/2026
 * Tóm tắt:
 * - Modal Form "Điểm Phòng thi" thay thế ExamRoomScorePage (inline)
 * - Header: Tiêu đề + Subtitle + Nút đóng
 * - Navbar: Combobox Lần thi, Sửa/Lưu điểm, In, Xuất, Cột
 * - DS1: Danh sách phòng thi (resizable height)
 * - DS2: Danh sách điểm sinh viên (dynamic columns by SoCotKTr)
 * - ĐTB KT tính theo SoCotKTr của từng SV (không lưu DB)
 * - Kiểm tra MaKND != 2 → thông báo; MaCT ngoài 002-006 → vô hiệu Sửa điểm
 * - ui/ux moblie
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    X, Printer, FileSpreadsheet, Edit3, Save, ArrowUpDown, ArrowUp, ArrowDown,
    Users, ClipboardList, Settings2, Eye, EyeOff, GripHorizontal, ChevronDown, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import moment from 'moment-timezone';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Resizable } from 're-resizable';

// ========================================
// Helper: Format ngày DD/MM/YYYY
// ========================================
const formatDate = (dateString) => {
    if (!dateString) return '';
    return moment(dateString).format('DD/MM/YYYY');
};

// ========================================
// Helper: Format thời gian thi
// ========================================
const formatTimeRange = (row) => {
    const giothi = row.Giothi;
    const thoigian = Number(row.Thoigianthi || 0);
    if (!giothi) return '';
    const parts = String(giothi).split(':');
    const startH = parseInt(parts[0]) || 0;
    const startM = parseInt(parts[1]) || 0;
    const startStr = String(startH).padStart(2, '0') + ':' + String(startM).padStart(2, '0');
    if (thoigian > 0) {
        const endMinutes = startH * 60 + startM + thoigian;
        const endH = String(Math.floor(endMinutes / 60)).padStart(2, '0');
        const endM = String(endMinutes % 60).padStart(2, '0');
        return `${startStr} - ${endH}:${endM} (${thoigian}p)`;
    }
    return startStr;
};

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
// Helper: Tính ĐTB KT theo SoCotKTr của SV
// ========================================
const calcTBHS_bySoCot = (c11, c21, c22, c23, c24, c25, soCotKTr) => {
    const numCols = parseInt(soCotKTr);
    if (isNaN(numCols) || numCols < 2 || numCols > 6) return null;

    const vals = [c11, c21, c22, c23, c24, c25];
    // Kiểm tra xem đủ dữ liệu không
    for (let i = 0; i < numCols; i++) {
        if (vals[i] === null || vals[i] === undefined || vals[i] === '') return null;
    }

    const v11 = parseFloat(c11) || 0;
    const v21 = parseFloat(c21) || 0;
    const v22 = parseFloat(c22) || 0;
    const v23 = parseFloat(c23) || 0;
    const v24 = parseFloat(c24) || 0;
    const v25 = parseFloat(c25) || 0;

    switch (numCols) {
        case 2: return Math.round((v11 + v21 * 2) / 3 * 10) / 10;
        case 3: return Math.round((v11 + v21 * 2 + v22 * 2) / 5 * 10) / 10;
        case 4: return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2) / 7 * 10) / 10;
        case 5: return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2 + v24 * 2) / 9 * 10) / 10;
        case 6: return Math.round((v11 + v21 * 2 + v22 * 2 + v23 * 2 + v24 * 2 + v25 * 2) / 11 * 10) / 10;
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
                <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 cursor-pointer">
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Cột</span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    sideOffset={5}
                    className="w-52 max-h-80 overflow-y-auto bg-white/90 dark:bg-gray-900/80 backdrop-blur-md rounded-2xl shadow-xl p-2 border border-white/50 dark:border-gray-700 z-[60]"
                >
                    <DropdownMenu.Label className="px-2 py-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Ẩn/Hiện cột
                    </DropdownMenu.Label>
                    <DropdownMenu.Separator className="h-px bg-gray-200 dark:bg-gray-700 my-1" />
                    {columns.filter(c => !c.isLocked).map(col => (
                        <DropdownMenu.CheckboxItem
                            key={col.accessor}
                            checked={visibleColumns.includes(col.accessor)}
                            onCheckedChange={() => onToggle(col.accessor)}
                            onSelect={(e) => e.preventDefault()}
                            className="flex items-center gap-2 p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer outline-none text-sm transition-colors"
                        >
                            <DropdownMenu.ItemIndicator>
                                <Eye className="w-3.5 h-3.5 text-blue-600" />
                            </DropdownMenu.ItemIndicator>
                            <span className="flex-grow">{col.header}</span>
                            {!visibleColumns.includes(col.accessor) && (
                                <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                            )}
                        </DropdownMenu.CheckboxItem>
                    ))}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};

// ========================================
// Main Component: ExamRoomScoreModal
// ========================================
const ExamRoomScoreModal = ({ isOpen, onClose, maHK, maDV, maHP, tenHP, tenHK, namHoc }) => {
    // State
    const [courseInfo, setCourseInfo] = useState(null);
    const [examType, setExamType] = useState(1); // 1 = L1, 2 = L2
    const [examRooms, setExamRooms] = useState([]);
    const [students, setStudents] = useState([]);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedScores, setEditedScores] = useState({});
    const [studentSortConfig, setStudentSortConfig] = useState({ key: 'TenLHP', direction: 'asc' });
    const [invalidMaCT, setInvalidMaCT] = useState(false);
    const [ds1Height, setDs1Height] = useState(200);

    // DS6 visible columns state
    const [roomVisibleColumns, setRoomVisibleColumns] = useState(
        ['stt', 'TenPhongthi', 'Ngaythi', 'CoDiem', 'NhapDiem', 'SoLuong', 'Ghichu']
    );

    const VALID_MACT = ['002', '003', '004', '005', '006'];

    // ========================================
    // Derived state
    // ========================================
    const selectedRoomObj = useMemo(() => {
        return examRooms.find(r => r.MaPT === selectedRoom) || null;
    }, [examRooms, selectedRoom]);

    const selectedMaKND = selectedRoomObj?.MaKND;

    // ========================================
    // Max SoCotKTr among students (for dynamic columns)
    // ========================================
    const maxSoCotKTr = useMemo(() => {
        let maxVal = 0;
        for (const s of students) {
            const n = parseInt(s.SoCotKTr);
            if (!isNaN(n) && n > maxVal && n >= 2 && n <= 6) {
                maxVal = n;
            }
        }
        return maxVal;
    }, [students]);

    // ========================================
    // DS6: Room column config
    // ========================================
    const roomColumnsConfig = useMemo(() => [
        { accessor: 'stt', header: 'Stt', isLocked: true, className: 'text-center w-12', cell: ({ row }) => examRooms.indexOf(row) + 1 },
        { accessor: 'TenPhongthi', header: 'Phòng thi', isLocked: true },
        { accessor: 'Ngaythi', header: 'Ngày thi', className: 'text-center', cell: ({ value }) => formatDate(value) },
        { accessor: 'Giothi', header: 'Thời gian', className: 'text-center', cell: ({ row }) => formatTimeRange(row), defaultHidden: true },
        { accessor: 'CBCoithi1', header: 'CB Coi thi 1', className: 'text-center', defaultHidden: true },
        { accessor: 'CBCoithi2', header: 'CB Coi thi 2', className: 'text-center', defaultHidden: true },
        { accessor: 'Diadiem', header: 'Địa điểm', className: 'text-center', defaultHidden: true },
        { accessor: 'CoDiem', header: 'Có điểm', className: 'text-center' },
        { accessor: 'NhapDiem', header: 'Nhập điểm' },
        { accessor: 'SoLuong', header: 'SL', className: 'text-center w-14' },
        { accessor: 'Ghichu', header: 'Ghi chú' },
    ], [examRooms]);

    // ========================================
    // DS7: Student Score column config (dynamic by maxSoCotKTr)
    // ========================================
    const studentColumnsConfig = useMemo(() => {
        const scoreLessThan5Style = (value) => {
            const num = parseFloat(value);
            if (!isNaN(num) && num < 5) {
                return { backgroundColor: '#dc2626', color: '#fbbf24' };
            }
            return {};
        };

        const gradeFStyle = (value) => {
            if (value === 'F') {
                return { backgroundColor: '#dc2626', color: '#fbbf24' };
            }
            return {};
        };

        // Dynamic coefficient columns based on maxSoCotKTr
        const coefficientCols = [];
        const allCoeffDefs = [
            { accessor: 'C11', header: 'KTr 11' },
            { accessor: 'C21', header: 'KTr 21' },
            { accessor: 'C22', header: 'KTr 22' },
            { accessor: 'C23', header: 'KTr 23' },
            { accessor: 'C24', header: 'KTr 24' },
            { accessor: 'C25', header: 'KTr 25' },
        ];
        for (let i = 0; i < maxSoCotKTr; i++) {
            coefficientCols.push({
                accessor: allCoeffDefs[i].accessor,
                header: allCoeffDefs[i].header,
                className: 'text-center',
                sortable: true,
                format: (v) => formatVN(v, 1),
                group: 'coeff',
            });
        }

        return [
            { accessor: 'stt', header: 'Stt', isLocked: true, className: 'text-center w-12', format: (_, row) => students.indexOf(row) + 1 },
            { accessor: 'Maso', header: 'Mã số', isLocked: true, className: 'text-center', sortable: true },
            { accessor: 'Holot', header: 'Họ lót', className: 'text-left', sortable: true },
            { accessor: 'Ten', header: 'Tên', isLocked: true, className: 'text-left', sortable: true },
            // Bổ sung: Cột "Số cột KTr" ngay sau cột Tên
            {
                accessor: 'SoCotKTr', header: 'Số cột KTr', className: 'text-center', sortable: true,
            },
            { accessor: 'TenLHP', header: 'Lớp HP', className: 'text-center', sortable: true, defaultHidden: true },
            { accessor: 'LopSH', header: 'Lớp SH', className: 'text-center', sortable: true, defaultHidden: true },
            // Dynamic coefficient columns
            ...coefficientCols,
            // ĐTB KT: Tính theo SoCotKTr của từng SV
            {
                accessor: 'TBHS_calc', header: 'ĐTB KT', className: 'text-center', sortable: true, bold: true,
                format: (_, row) => {
                    const soCot = row.SoCotKTr;
                    if (!soCot || soCot === 'X') return '';
                    const val = calcTBHS_bySoCot(row.C11, row.C21, row.C22, row.C23, row.C24, row.C25, soCot);
                    return val !== null ? formatVN(val, 1) : '';
                }
            },
            // L1 columns
            { accessor: 'CT1', header: 'Thi L1', className: 'text-center', sortable: true, format: (v) => formatVN(v, 1), conditionalStyle: scoreLessThan5Style, group: 'L1' },
            { accessor: 'DHP1', header: 'ĐHP L1', className: 'text-center bg-red-50', sortable: true, bold: true, format: (v) => formatVN(v, 1), group: 'L1' },
            { accessor: 'DHP1Bon', header: 'ĐHP4 L1', className: 'text-center bg-red-50', sortable: true, bold: true, format: (v) => formatVN(v, 0), group: 'L1' },
            { accessor: 'DHP1Chu', header: 'Chữ L1', className: 'text-center bg-red-50', sortable: true, conditionalStyle: gradeFStyle, group: 'L1' },
            // L2 columns
            { accessor: 'CT2', header: 'Thi L2', className: 'text-center', sortable: true, format: (v) => formatVN(v, 1), conditionalStyle: scoreLessThan5Style, group: 'L2' },
            { accessor: 'DHP2', header: 'ĐHP L2', className: 'text-center bg-green-100', sortable: true, bold: true, format: (v) => formatVN(v, 1), group: 'L2' },
            { accessor: 'DHP2Bon', header: 'ĐHP4 L2', className: 'text-center bg-green-100', sortable: true, bold: true, format: (v) => formatVN(v, 0), group: 'L2' },
            { accessor: 'DHP2Chu', header: 'Chữ L2', className: 'text-center bg-green-100', sortable: true, conditionalStyle: gradeFStyle, group: 'L2' },
        ];
    }, [students, maxSoCotKTr]);

    // Student column visibility: hide opposite exam type's columns, and default hidden columns
    const [studentVisibleColumns, setStudentVisibleColumns] = useState([]);

    useEffect(() => {
        const hideGroup = examType === 1 ? 'L2' : 'L1';
        const visible = studentColumnsConfig
            .filter(c => c.group !== hideGroup && !c.defaultHidden)
            .map(c => c.accessor);
        setStudentVisibleColumns(visible);
    }, [examType, studentColumnsConfig]);

    // ========================================
    // Validation: MaKND, MaCT
    // ========================================
    useEffect(() => {
        if (!selectedRoomObj) {
            setInvalidMaCT(false);
            return;
        }
        if (selectedRoomObj.MaKND !== null && selectedRoomObj.MaKND !== undefined && parseInt(selectedRoomObj.MaKND) !== 2) {
            window.alert('Kiểu nhập điểm khác Hệ số 1, Hệ số 2 chưa được xây dựng!');
            return;
        }
        if (selectedRoomObj.MaCT && !VALID_MACT.includes(selectedRoomObj.MaCT)) {
            setInvalidMaCT(true);
            window.alert('Số cột điểm không tồn tại!');
        } else {
            setInvalidMaCT(false);
        }
    }, [selectedRoomObj]);

    // ========================================
    // Data fetching
    // ========================================
    const fetchCourseInfo = useCallback(async () => {
        try {
            const response = await axiosInstance.get('/exam-room-management/course-info', { params: { maHK, maDV, maHP } });
            setCourseInfo(response.data);
        } catch (error) { console.error('fetchCourseInfo error:', error); }
    }, [maHK, maDV, maHP]);

    const fetchExamRooms = useCallback(async () => {
        setLoadingRooms(true);
        try {
            const response = await axiosInstance.get('/exam-room-management/score-rooms', {
                params: { maHK, maDV, maHP, examType }
            });
            setExamRooms(response.data);
            if (response.data.length > 0 && !selectedRoom) {
                setSelectedRoom(response.data[response.data.length - 1].MaPT);
            }
        } catch (error) {
            toast.error('Không thể tải danh sách phòng thi.');
        } finally {
            setLoadingRooms(false);
        }
    }, [maHK, maDV, maHP, examType]);

    const fetchStudents = useCallback(async () => {
        if (!selectedRoom) {
            setStudents([]);
            return;
        }
        setLoadingStudents(true);
        try {
            const response = await axiosInstance.get('/exam-room-management/score-students', {
                params: { maPT: selectedRoom, examType, maHK, maHP }
            });
            setStudents(response.data);
        } catch (error) {
            toast.error('Không thể tải danh sách sinh viên.');
        } finally {
            setLoadingStudents(false);
        }
    }, [selectedRoom, examType, maHK, maHP]);

    useEffect(() => {
        if (isOpen) fetchCourseInfo();
    }, [isOpen, fetchCourseInfo]);

    useEffect(() => {
        if (isOpen) fetchExamRooms();
    }, [isOpen, fetchExamRooms]);

    useEffect(() => {
        if (isOpen) {
            fetchStudents();
            setEditedScores({});
            setIsEditing(false);
        }
    }, [selectedRoom]);

    useEffect(() => {
        setSelectedRoom(null);
        setStudents([]);
        setEditedScores({});
        setIsEditing(false);
    }, [examType]);

    // ========================================
    // Sorting
    // ========================================
    const sortedStudents = useMemo(() => {
        if (!students.length) return [];
        const sorted = [...students];
        const { key, direction } = studentSortConfig;

        sorted.sort((a, b) => {
            let valA = a[key];
            let valB = b[key];
            if (valA == null) valA = '';
            if (valB == null) valB = '';

            const numericFields = ['TBHS', 'TBHS_calc', 'C11', 'C21', 'C22', 'C23', 'C24', 'C25', 'CT1', 'CT2', 'DHP1', 'DHP1Bon', 'DHP2', 'DHP2Bon'];
            if (numericFields.includes(key)) {
                valA = parseFloat(valA) || 0;
                valB = parseFloat(valB) || 0;
            }

            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
        });

        return sorted;
    }, [students, studentSortConfig]);

    const handleStudentSort = useCallback((columnKey) => {
        setStudentSortConfig(prev => ({
            key: columnKey,
            direction: prev.key === columnKey && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    }, []);

    // ========================================
    // Score editing
    // ========================================
    const editableField = examType === 1 ? 'CT1' : 'CT2';
    const tableRef = useRef(null);

    const handleScoreChange = useCallback((maSV, value) => {
        setEditedScores(prev => ({ ...prev, [maSV]: value }));
    }, []);

    // Handle paste from Excel
    const handlePaste = useCallback((e) => {
        if (!isEditing) return;
        const pastedText = e.clipboardData.getData('text/plain');
        if (!pastedText) return;

        const activeElement = document.activeElement;
        if (!activeElement || !activeElement.dataset.rowindex) return;

        const startRowIndex = parseInt(activeElement.dataset.rowindex);
        const lines = pastedText.split(/\r?\n/).filter(line => line.trim() !== '');

        const newScores = { ...editedScores };
        lines.forEach((line, i) => {
            const rowIndex = startRowIndex + i;
            if (rowIndex < sortedStudents.length) {
                const student = sortedStudents[rowIndex];
                const val = line.trim().replace(',', '.');
                const numVal = parseFloat(val);
                if (!isNaN(numVal) && numVal >= 0 && numVal <= 10) {
                    newScores[student.MaSV] = Math.round(numVal * 10) / 10;
                }
            }
        });

        Object.entries(newScores).forEach(([maSV, score]) => {
            if (editedScores[maSV] !== score) {
                handleScoreChange(maSV, score);
            }
        });

        e.preventDefault();
    }, [isEditing, editedScores, sortedStudents, handleScoreChange]);

    // Handle Enter key to move down
    const handleKeyDown = useCallback((e, rowIndex) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const nextRow = rowIndex + 1;
            if (nextRow < sortedStudents.length) {
                const nextInput = document.querySelector(`input[data-rowindex="${nextRow}"]`);
                if (nextInput) nextInput.focus();
            }
        }
    }, [sortedStudents]);

    const handleToggleEdit = useCallback(async () => {
        if (!isEditing) {
            setIsEditing(true);
            return;
        }

        const hasChanges = Object.keys(editedScores).length > 0;
        if (!hasChanges) {
            setIsEditing(false);
            return;
        }

        if (!selectedRoom) {
            toast.error('Không có phòng thi nào được chọn.');
            return;
        }

        const loadingToast = toast.loading('Đang lưu điểm...');
        try {
            const scores = Object.entries(editedScores).map(([maSV, score]) => ({
                MaSV: maSV,
                score: score
            }));

            const roomObj = examRooms.find(r => r.MaPT === selectedRoom);

            await axiosInstance.post('/exam-room-management/save-scores', {
                maPT: selectedRoom,
                examType,
                maHK,
                maHP,
                scores,
                tenPhongthi: roomObj?.TenPhongthi || selectedRoom
            });

            toast.success('Lưu điểm thành công!', { id: loadingToast });
            setIsEditing(false);
            setEditedScores({});
            await Promise.all([fetchExamRooms(), fetchStudents()]);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu điểm thất bại.', { id: loadingToast });
        }
    }, [isEditing, editedScores, selectedRoom, examType, maHK, maHP, examRooms, fetchExamRooms, fetchStudents]);

    const handleCancelEdit = useCallback(() => {
        setEditedScores({});
        setIsEditing(false);
    }, []);

    // ========================================
    // Room click handler
    // ========================================
    const handleRoomClick = useCallback((room) => {
        if (isEditing && Object.keys(editedScores).length > 0) {
            if (!window.confirm('Bạn có thay đổi chưa lưu. Bạn có muốn chuyển phòng thi?')) {
                return;
            }
        }
        setSelectedRoom(room.MaPT);
        setIsEditing(false);
        setEditedScores({});
    }, [isEditing, editedScores]);

    // ========================================
    // Column toggle handlers
    // ========================================
    const handleToggleRoomColumn = useCallback((accessor) => {
        setRoomVisibleColumns(prev =>
            prev.includes(accessor)
                ? prev.filter(c => c !== accessor)
                : [...prev, accessor]
        );
    }, []);

    const handleToggleStudentColumn = useCallback((accessor) => {
        setStudentVisibleColumns(prev =>
            prev.includes(accessor)
                ? prev.filter(c => c !== accessor)
                : [...prev, accessor]
        );
    }, []);

    // ========================================
    // Sort indicator
    // ========================================
    const SortIndicator = ({ columnKey }) => {
        if (studentSortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
        return studentSortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 text-blue-500" /> : <ArrowDown className="w-3 h-3 ml-1 text-blue-500" />;
    };

    // ========================================
    // Render
    // ========================================
    if (!isOpen) return null;

    const visibleRoomCols = roomColumnsConfig.filter(c => roomVisibleColumns.includes(c.accessor));
    const visibleStudentCols = studentColumnsConfig.filter(c => studentVisibleColumns.includes(c.accessor));

    const subtitleParts = [];
    if (courseInfo?.TenHP || tenHP) subtitleParts.push(courseInfo?.TenHP || tenHP);
    if (tenHK) subtitleParts.push(tenHK);
    else if (courseInfo?.TenHK) subtitleParts.push(courseInfo.TenHK);
    if (namHoc) subtitleParts.push(namHoc);
    else if (courseInfo?.Namhoc) subtitleParts.push(courseInfo.Namhoc);
    const subtitle = subtitleParts.join(' • ');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-2xl w-[95vw] max-w-7xl h-[92vh] flex flex-col overflow-hidden animate-scale-in">

                {/* ====== HEADER ====== */}
                <div className="flex-shrink-0 bg-gradient-to-r from-rose-600 via-pink-600 to-fuchsia-600 px-6 py-3 shadow-xl shadow-rose-500/15">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-lg font-bold text-white tracking-tight">ĐIỂM PHÒNG THI</h1>
                            <p className="text-sm text-white/70 mt-0.5">{subtitle}</p>
                        </div>
                        <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl cursor-pointer transition-colors">
                            <X className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>

                {/* ====== NAVBAR ====== */}
                <div className="flex-shrink-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-b border-gray-200/80 dark:border-gray-700/60 px-4 py-2.5 flex items-center gap-3 flex-wrap">
                    {/* Lần thi */}
                    <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Lần thi:</label>
                        <select
                            value={examType}
                            onChange={(e) => setExamType(Number(e.target.value))}
                            className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm cursor-pointer focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        >
                            <option value={1}>Cuối kỳ L1</option>
                            <option value={2}>Cuối kỳ L2</option>
                        </select>
                    </div>

                    <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

                    {/* Sửa/Lưu điểm */}
                    <button
                        onClick={handleToggleEdit}
                        disabled={(invalidMaCT) && !isEditing}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer",
                            (invalidMaCT) && !isEditing
                                ? "bg-gray-400 text-gray-200 cursor-not-allowed shadow-none"
                                : isEditing
                                    ? "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:shadow-xl hover:scale-105 text-white shadow-emerald-500/30"
                                    : "bg-gradient-to-r from-blue-600 to-sky-500 hover:shadow-xl hover:scale-105 text-white shadow-blue-500/30"
                        )}
                    >
                        {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                        <span>{isEditing ? 'Lưu điểm' : 'Nhập điểm'}</span>
                    </button>

                    {/* Hủy bỏ - chỉ hiện khi đang nhập điểm */}
                    {isEditing && (
                        <button
                            onClick={handleCancelEdit}
                            className="flex items-center gap-2 px-4 py-2 font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer bg-gradient-to-r from-gray-500 to-gray-400 hover:from-red-500 hover:to-rose-400 hover:shadow-xl hover:scale-105 text-white shadow-gray-500/30"
                        >
                            <XCircle className="w-4 h-4" />
                            <span>Hủy bỏ</span>
                        </button>
                    )}

                    {/* In bảng điểm */}
                    <button className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 cursor-pointer">
                        <Printer className="w-4 h-4" />
                        <span className="hidden sm:inline">In bảng điểm</span>
                    </button>

                    {/* Xuất bảng điểm */}
                    <button className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 cursor-pointer">
                        <FileSpreadsheet className="w-4 h-4" />
                        <span className="hidden sm:inline">Xuất bảng điểm</span>
                    </button>
                </div>

                {/* ====== MAIN CONTENT ====== */}
                <div className="flex-grow flex flex-col min-h-0 overflow-hidden p-4 gap-3">

                    {/* DS1: Danh sách phòng thi - Resizable */}
                    <Resizable
                        size={{ width: '100%', height: ds1Height }}
                        minHeight={100}
                        maxHeight={500}
                        enable={{ bottom: true }}
                        onResizeStop={(e, direction, ref, d) => setDs1Height(prev => prev + d.height)}
                        handleComponent={{
                            bottom: (
                                <div className="flex items-center justify-center h-3 cursor-row-resize hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors rounded-b-lg group">
                                    <GripHorizontal className="w-5 h-3 text-gray-300 dark:text-gray-600 group-hover:text-blue-400 transition-colors" />
                                </div>
                            )
                        }}
                        className="flex-shrink-0"
                    >
                        <div className="flex flex-col border border-gray-200/80 dark:border-gray-700/60 rounded-xl overflow-hidden shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm h-full">
                            {/* DS1 Header */}
                            <div className="relative flex-shrink-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800 px-4 py-2.5 border-b border-gray-200/80 dark:border-gray-700/60">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <ClipboardList className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">DS1: Danh sách phòng thi</h3>
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                                            {examRooms.length}
                                        </span>
                                    </div>
                                    <ColumnVisibilityMenu columns={roomColumnsConfig} visibleColumns={roomVisibleColumns} onToggle={handleToggleRoomColumn} />
                                </div>
                            </div>
                            {/* DS1 Table */}
                            <div className="flex-grow overflow-auto">
                                {loadingRooms ? (
                                    <div className="flex items-center justify-center h-24">
                                        <LoadingSpinner size="md" text="Đang tải..." />
                                    </div>
                                ) : examRooms.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-24 text-gray-500 dark:text-gray-400">
                                        <ClipboardList className="w-10 h-10 mb-2 opacity-30" />
                                        <p className="text-sm">Không có phòng thi</p>
                                    </div>
                                ) : (
                                    <table className="min-w-full text-sm">
                                        <thead className="sticky top-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 z-10">
                                            <tr>
                                                {visibleRoomCols.map(col => (
                                                    <th key={col.accessor} className={cn("px-3 py-2.5 text-left font-semibold text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300 border-b-2 border-gray-200 dark:border-gray-600", col.className)}>
                                                        {col.header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {examRooms.map((row) => {
                                                const rowId = row.MaPT;
                                                const isHighlighted = selectedRoom === rowId;
                                                return (
                                                    <tr
                                                        key={rowId}
                                                        onClick={() => handleRoomClick(row)}
                                                        className={cn(
                                                            "cursor-pointer transition-all duration-150",
                                                            isHighlighted
                                                                ? "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500"
                                                                : "hover:bg-gray-50 dark:hover:bg-gray-800/50 border-l-4 border-l-transparent"
                                                        )}
                                                    >
                                                        {visibleRoomCols.map(col => (
                                                            <td key={col.accessor} className={cn("px-3 py-2 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 font-bold", col.className)}>
                                                                {col.cell ? col.cell({ value: row[col.accessor], row }) : (row[col.accessor] ?? '')}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </Resizable>

                    {/* DS2: Danh sách điểm sinh viên */}
                    <div className="flex-grow flex flex-col min-h-0 border border-gray-200/80 dark:border-gray-700/60 rounded-xl overflow-hidden shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
                        {/* DS2 Header */}
                        <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800 px-4 py-2.5 border-b border-gray-200/80 dark:border-gray-700/60">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">DS2: Danh sách điểm sinh viên</h3>
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                                        {sortedStudents.length}
                                    </span>
                                    {maxSoCotKTr > 0 && (
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800">
                                            Max KTr: {maxSoCotKTr}
                                        </span>
                                    )}
                                </div>
                                <ColumnVisibilityMenu columns={studentColumnsConfig} visibleColumns={studentVisibleColumns} onToggle={handleToggleStudentColumn} />
                            </div>
                        </div>

                        {/* DS2 Table */}
                        <div className="flex-grow overflow-auto" ref={tableRef} onPaste={handlePaste}>
                            {loadingStudents ? (
                                <div className="flex items-center justify-center h-32">
                                    <LoadingSpinner size="md" text="Đang tải..." />
                                </div>
                            ) : sortedStudents.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400">
                                    <Users className="w-10 h-10 mb-2 opacity-30" />
                                    <p className="text-sm">Chọn một phòng thi để xem danh sách điểm</p>
                                </div>
                            ) : (
                                <table className="min-w-full text-sm">
                                    <thead className="sticky top-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 z-10">
                                        <tr>
                                            {visibleStudentCols.map(col => (
                                                <th
                                                    key={col.accessor}
                                                    className={cn(
                                                        "px-3 py-2.5 font-semibold text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300",
                                                        "border-b-2 border-gray-200 dark:border-gray-600",
                                                        col.className || 'text-center'
                                                    )}
                                                >
                                                    {col.sortable ? (
                                                        <button
                                                            className="flex items-center gap-0.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mx-auto cursor-pointer"
                                                            onClick={() => handleStudentSort(col.accessor)}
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
                                                {visibleStudentCols.map(col => {
                                                    const rawValue = col.accessor === editableField && editedScores[row.MaSV] !== undefined
                                                        ? editedScores[row.MaSV]
                                                        : row[col.accessor];

                                                    // Editable score cell
                                                    if (isEditing && col.accessor === editableField) {
                                                        const currentVal = editedScores[row.MaSV] !== undefined ? editedScores[row.MaSV] : (row[col.accessor] ?? '');
                                                        const displayVal = (() => {
                                                            if (currentVal === null || currentVal === undefined || currentVal === '') return '';
                                                            if (typeof currentVal === 'string' && /^\d+\.$/.test(currentVal)) return currentVal.replace('.', ',');
                                                            const num = parseFloat(currentVal);
                                                            if (isNaN(num)) return String(currentVal).replace('.', ',');
                                                            return (Math.round(num * 10) / 10).toFixed(1).replace('.', ',');
                                                        })();
                                                        return (
                                                            <td key={col.accessor} className="px-1 py-1 text-center">
                                                                <input
                                                                    type="text"
                                                                    data-rowindex={rowIndex}
                                                                    value={displayVal}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value.replace(',', '.');
                                                                        if (val === '' || val === '-') {
                                                                            handleScoreChange(row.MaSV, val === '' ? null : val);
                                                                            return;
                                                                        }
                                                                        if (/^\d+\.$/.test(val)) {
                                                                            handleScoreChange(row.MaSV, val);
                                                                            return;
                                                                        }
                                                                        const num = parseFloat(val);
                                                                        if (!isNaN(num) && num >= 0 && num <= 10) {
                                                                            handleScoreChange(row.MaSV, Math.round(num * 10) / 10);
                                                                        }
                                                                    }}
                                                                    onKeyDown={(e) => handleKeyDown(e, rowIndex)}
                                                                    className="w-16 px-2 py-1 text-center border-2 border-blue-400 dark:border-blue-600 rounded bg-blue-50 dark:bg-blue-900/20 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-sm"
                                                                />
                                                            </td>
                                                        );
                                                    }

                                                    // Display cell
                                                    let displayValue = rawValue;
                                                    let cellStyle = {};

                                                    if (col.format) {
                                                        displayValue = col.format(rawValue, row);
                                                    }
                                                    if (col.conditionalStyle) {
                                                        cellStyle = col.conditionalStyle(rawValue, row) || {};
                                                    }

                                                    return (
                                                        <td
                                                            key={col.accessor}
                                                            className={cn(
                                                                "px-3 py-2 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300",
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
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamRoomScoreModal;
