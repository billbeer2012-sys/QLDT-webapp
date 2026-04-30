/*
 * Đường dẫn file: client/src/features/credit-class-management/StudentList.jsx
 * Phiên bản: 10/03/2026
 * Tóm tắt:
 * - bổ sung status bar vào các API response    
 * - UI/UX mobile
 */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import {
    Search, ChevronDown, ChevronRight, ChevronUp, ArrowUpDown, ArrowUp, ArrowDown,
    XCircle, FileCheck2, FileCheck,
    Settings2, Trash2, SortAsc,
    ClipboardEdit, ShieldCheck, UserCheck,
    FileSpreadsheet, Printer, MoreHorizontal
} from 'lucide-react';
import { useDebounce } from 'use-debounce';
import ClassStatusBar from '../../components/ui/ClassStatusBar';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import moment from 'moment';
import { cn } from '../../lib/utils';
import { exportToExcel } from '../../lib/excelExporter';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import useAuthStore from '../../store/authStore';
import PrintSetupModal from '../../components/PrintSetupModal';
import { generateStudentScoreListPDF } from './StudentScoreListGenerator';
import { generateDetailedScoreListPDF } from './StudentDetailedScoreListGenerator';
import { generateAttendanceReportPDF } from './AttendanceReportGenerator';
import { openOrDownloadPDF } from '../exam-room-management/ExamRoomListGenerator';

// --- HELPERS ---
const CheckmarkCell = ({ value }) => (value ? '✓' : '');
const DateCell = ({ value, format = "DD/MM/YYYY" }) => (value ? moment(value).format(format) : '');
const NumberCell = ({ value, fixed = 1 }) => (typeof value === 'number' ? value.toFixed(fixed) : '');

// --- COLUMN DEFINITIONS ---
const studentColumnsConfig = [
    { accessor: 'stt', header: 'Stt', defaultVisible: true, isLocked: true, cell: ({ rowIndex }) => rowIndex + 1, className: 'text-center' },
    {
        accessor: 'Tinhtrang', header: 'TTr', defaultVisible: true, className: 'text-center',
        cell: ({ value }) => {
            switch (value) {
                case 0: return '✓';
                case 1: return <span className="text-green-600 font-semibold">BL</span>;
                case 2: return <span className="text-red-600 font-semibold">Nghỉ</span>;
                case 3: return <span className="text-blue-600 font-semibold">TN</span>;
                default: return '';
            }
        }
    },
    { accessor: 'Maso', header: 'Mã số SV', defaultVisible: true, isLocked: true },
    { accessor: 'Holot', header: 'Họ lót', defaultVisible: true, isLocked: true },
    { accessor: 'Ten', header: 'Tên', defaultVisible: true, isLocked: true },
    { accessor: 'Gioitinh', header: 'Nữ', defaultVisible: true, mobileHide: true, cell: ({ value }) => (value ? '✓' : ''), className: 'text-center' },
    { accessor: 'Ngaysinh', header: 'Ngày sinh', defaultVisible: true, mobileHide: true, cell: DateCell, className: 'text-center' },
    { accessor: 'Noisinh', header: 'Nơi sinh', defaultVisible: true, mobileHide: true },
    { accessor: 'Dantoc', header: 'Dân tộc', defaultVisible: false, mobileHide: true },
    { accessor: 'Diachi', header: 'Địa chỉ', defaultVisible: false, mobileHide: true },
    { accessor: 'Dienthoai', header: 'Điện thoại', defaultVisible: true, mobileHide: true },
    { accessor: 'SoCMND', header: 'Số CCCD', defaultVisible: false, mobileHide: true },
    { accessor: 'TrinhdoVH', header: 'Trình độ VH', defaultVisible: false, mobileHide: true },
    { accessor: 'DTCS', header: 'Đối tượng', defaultVisible: false, mobileHide: true },
    { accessor: 'Miengiam', header: 'Giảm HP', defaultVisible: false, mobileHide: true },
    { accessor: 'LopSH', header: 'Lớp SH', defaultVisible: true, mobileHide: true },
    { accessor: 'ChucvuSV', header: 'Chức vụ SV', defaultVisible: true, mobileHide: true, editable: 'combobox' },
    { accessor: 'SoGioNghi', header: 'Tổng giờ nghỉ', defaultVisible: false, className: 'text-center' },
    {
        accessor: 'TyLeNghi', header: 'TL nghỉ (%)', defaultVisible: false, className: 'text-center text-gray-500',
        cell: ({ value }) => {
            const percentage = typeof value === 'number' ? value.toFixed(1) : '';
            if (value > 30) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{percentage}</span>; }
            return percentage;
        }
    },
    {
        accessor: 'TBHS', header: 'ĐTB KT', defaultVisible: false, className: 'text-center font-semibold text-red-800',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 5) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    { accessor: 'ThiL1', header: 'Xét thi L1', defaultVisible: false, cell: CheckmarkCell, className: 'text-center bg-gray-100' },
    {
        accessor: 'CT1', header: 'Thi L1', defaultVisible: false, className: 'text-center bg-red-50',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 5) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    {
        accessor: 'DHP1', header: 'ĐHP L1', defaultVisible: false, className: 'text-center bg-red-50',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 4) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    { accessor: 'ThiL2', header: 'Xét thi L2', defaultVisible: false, cell: CheckmarkCell, className: 'text-center bg-gray-100' },
    {
        accessor: 'CT2', header: 'Thi L2', defaultVisible: false, className: 'text-center bg-green-100',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 5) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    {
        accessor: 'DHP2', header: 'ĐHP L2', defaultVisible: false, className: 'text-center bg-green-100',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 4) { return <span className="text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    {
        accessor: 'DHP', header: 'ĐTK 10', defaultVisible: false, className: 'text-center font-semibold bg-yellow-100',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(1) : '';
            if (value < 4) { return <span className=" text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    {
        accessor: 'DHPBon', header: 'ĐTK 4', defaultVisible: false, className: 'text-center font-semibold bg-yellow-100',
        cell: ({ value }) => {
            const score = typeof value === 'number' ? value.toFixed(0) : '';
            if (value === 0) { return <span className="bg-red-100 text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{score}</span>; }
            return score;
        }
    },
    {
        accessor: 'DHPChu', header: 'Điểm chữ', defaultVisible: false, className: 'text-center font-semibold bg-yellow-100',
        cell: ({ value }) => {
            if (value === 'F') { return <span className="bg-red-100 text-yellow-800 font-semibold px-2 py-0.5 rounded-md">{value}</span>; }
            return value;
        }
    },
    { accessor: 'GhichuBangdiem', header: 'G.Chú bảng điểm', defaultVisible: false },
    { accessor: 'GhichuXetThi', header: 'G.Chú xét thi', defaultVisible: false },
];

// --- EDITABLE CELL (for student columns: ChucvuSV combobox) ---
const EditableCell = ({ value, row, column, onUpdate, studentPositions, pendingChanges }) => {
    const [currentValue, setCurrentValue] = useState(value);
    useEffect(() => { setCurrentValue(value); }, [value]);

    const handleChange = (e) => {
        const newValue = e.target.value;
        setCurrentValue(newValue);
        if (column.editable === 'combobox' && column.accessor === 'ChucvuSV') {
            onUpdate(row.MaSV, 'ChucvuSV', newValue);
        }
    };

    if (column.editable === 'combobox' && column.accessor === 'ChucvuSV') {
        const selectedMaCVSV = pendingChanges[row.MaSV]?.[column.accessor] !== undefined
            ? pendingChanges[row.MaSV][column.accessor]
            : row.MaCVSV;

        return (
            <select
                value={selectedMaCVSV || ''}
                onChange={handleChange}
                onBlur={() => onUpdate(null, null, null)}
                autoFocus
                className="w-full bg-transparent border-b-2 border-blue-500 outline-none p-1"
            >
                <option value="">-- Bỏ chọn --</option>
                {(studentPositions || []).map(pos => (
                    <option key={pos.MaCVSV} value={pos.MaCVSV}>{pos.ChucvuSV}</option>
                ))}
            </select>
        );
    }

    return null;
};

// ============================
// MAIN COMPONENT: StudentList
// ============================
const StudentList = ({
    data,
    title,
    columns: dynamicColumns,
    sortConfig,
    onSort,
    pendingChanges,
    setPendingChanges,
    visibleColumns,
    onVisibleColumnsChange,
    studentPositions,
    selectedNode,
    onStudentsSort,
    onOpenClassScore,
    onOpenExamCondition,
    onOpenStudentAttendance,
    onRefreshData,
}) => {
    const columns = dynamicColumns || studentColumnsConfig;
    const uniqueKeyField = 'MaSV';

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm] = useDebounce(searchTerm, 300);
    const [isMobileSearchExpanded, setIsMobileSearchExpanded] = useState(false);
    const [selectedRowIds, setSelectedRowIds] = useState({});
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [editingCell, setEditingCell] = useState(null);
    const [isDetailedGradesMode, setIsDetailedGradesMode] = useState(false);
    const [isPrintSetupOpen, setIsPrintSetupOpen] = useState(false);
    const [printSetupTarget, setPrintSetupTarget] = useState('BDSV1'); // 'BDSV1' hoặc 'BDSV2'
    const [expandedRows, setExpandedRows] = useState({}); // Mobile expandable rows

    const toggleRowExpand = (rowId) => {
        setExpandedRows(prev => ({ ...prev, [rowId]: !prev[rowId] }));
    };

    const userVisibleColumnsRef = useRef(null);

    const { isAdmin, isXepTKB, nhapDiem } = useAuthStore();
    const canPerformActions = isAdmin || isXepTKB || nhapDiem;
    const canUpdateStudents = isAdmin || isXepTKB || nhapDiem;

    useEffect(() => {
        setIsDeleteMode(false);
        setSelectedRowIds({});
        setEditingCell(null);
    }, [data]);

    useEffect(() => {
        if (isDetailedGradesMode) {
            userVisibleColumnsRef.current = visibleColumns;
            const columnsToHide = new Set(['Gioitinh', 'Ngaysinh', 'Noisinh', 'Dantoc', 'Diachi', 'Dienthoai', 'SoCMND', 'TrinhdoVH', 'DTCS', 'Miengiam', 'LopSH', 'ChucvuSV']);
            const examColumns = columns.map(c => c.accessor).filter(accessor => !columnsToHide.has(accessor));
            onVisibleColumnsChange(examColumns, true);
        } else {
            if (userVisibleColumnsRef.current) {
                onVisibleColumnsChange(userVisibleColumnsRef.current, true);
            } else {
                const defaultVisible = columns.filter(c => c.defaultVisible).map(c => c.accessor);
                onVisibleColumnsChange(defaultVisible, true);
            }
        }
    }, [isDetailedGradesMode]);

    const filteredData = useMemo(() => {
        if (!debouncedSearchTerm) return data;
        return data.filter(row => columns.filter(c => visibleColumns.includes(c.accessor)).some(col => String(row[col.accessor]).toLowerCase().includes(debouncedSearchTerm.toLowerCase())));
    }, [data, debouncedSearchTerm, visibleColumns, columns]);

    // classInfo state for StatusBar
    const [classInfo, setClassInfo] = useState(null);
    useEffect(() => {
        const maLHP = selectedNode?.params?.maLHP;
        if (maLHP) {
            axiosInstance.get(`/class-score/class-info/${maLHP}`)
                .then(res => setClassInfo(res.data))
                .catch(() => setClassInfo(null));
        } else {
            setClassInfo(null);
        }
    }, [selectedNode]);

    const selectedStudents = useMemo(() => {
        const selectedIds = Object.keys(selectedRowIds).filter(id => selectedRowIds[id]);
        return data.filter(student => selectedIds.includes(String(student[uniqueKeyField])));
    }, [selectedRowIds, data]);

    // Xử lý chọn/bỏ chọn checkbox
    const handleRowSelect = (rowId) => {
        setSelectedRowIds(prev => ({ ...prev, [rowId]: !prev[rowId] }));
    };

    const handleSelectAllOnPage = () => {
        const pageIds = filteredData
            .filter(row => row.Tinhtrang !== 0) // Chỉ chọn SV không đang học
            .map(row => row[uniqueKeyField]);
        const allOnPageSelected = pageIds.length > 0 && pageIds.every(id => selectedRowIds[id]);
        const newSelected = { ...selectedRowIds };
        if (allOnPageSelected) { pageIds.forEach(id => delete newSelected[id]); }
        else { pageIds.forEach(id => newSelected[id] = true); }
        setSelectedRowIds(newSelected);
    };

    // --- MỚI: Menu "Xóa Sinh viên nghỉ học" ---
    const handleStartDeleteMode = () => {
        setIsDeleteMode(true);
        setSelectedRowIds({});
    };

    const handleCancelDeleteMode = () => {
        setIsDeleteMode(false);
        setSelectedRowIds({});
    };

    const handleDeleteStudents = () => {
        if (selectedStudents.length === 0) {
            toast.error('Vui lòng chọn sinh viên cần xóa.');
            return;
        }
        setIsConfirmModalOpen(true);
    };

    const confirmDeleteStudents = async () => {
        if (!selectedNode || selectedStudents.length === 0) return;

        const maLHP = selectedNode.params?.maLHP;
        const tenLopHP = selectedNode.name || '';
        const tenHP = selectedNode.params?.viettatHP || '';
        const studentIds = selectedStudents.map(s => s.MaSV);

        const loadingToast = toast.loading("Đang xóa sinh viên nghỉ học...");
        try {
            const response = await axiosInstance.delete('/credit-class-management/students/leave', {
                data: { studentIds, maLHP, tenLopHP, tenHP }
            });
            toast.success(response.data.message, { id: loadingToast });
            setSelectedRowIds({});
            setIsDeleteMode(false);
            if (onRefreshData) onRefreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Xóa thất bại.', { id: loadingToast });
        }
    };

    // --- MỚI: Menu "Sắp xếp đồng bộ danh sách" ---
    const handleSortPersistence = () => {
        const studentOrder = filteredData.map((student, index) => ({
            MaSV: student.MaSV,
            TT: index + 1
        }));
        onStudentsSort(studentOrder);
    };

    // --- Xử lý IN Bảng điểm rút gọn (BĐ1) ---
    const handlePrintScoreList = async () => {
        try {
            const res = await axiosInstance.get('/print-setup/config/BDSV1');
            if (res.data) {
                await doGenerateScoreListPDF(res.data);
            } else {
                setPrintSetupTarget('BDSV1');
                setIsPrintSetupOpen(true);
            }
        } catch (err) {
            setPrintSetupTarget('BDSV1');
            setIsPrintSetupOpen(true);
        }
    };

    // --- Xử lý IN Bảng điểm chi tiết (BĐ2) ---
    const handlePrintDetailedScoreList = async () => {
        try {
            const res = await axiosInstance.get('/print-setup/config/BDSV2');
            if (res.data) {
                await doGenerateDetailedScoreListPDF(res.data);
            } else {
                setPrintSetupTarget('BDSV2');
                setIsPrintSetupOpen(true);
            }
        } catch (err) {
            setPrintSetupTarget('BDSV2');
            setIsPrintSetupOpen(true);
        }
    };

    // --- Xử lý IN Tổng hợp điểm danh ---
    const handlePrintAttendanceReport = async () => {
        try {
            const res = await axiosInstance.get('/print-setup/config/DIEMDANH');
            if (res.data) {
                await doGenerateAttendanceReportPDF(res.data);
            } else {
                setPrintSetupTarget('DIEMDANH');
                setIsPrintSetupOpen(true);
            }
        } catch (err) {
            setPrintSetupTarget('DIEMDANH');
            setIsPrintSetupOpen(true);
        }
    };

    // Helper chung: lấy classInfo từ API
    const getClassInfo = async () => {
        if (!selectedNode) return null;
        const maLHP = selectedNode.params?.maLHP;
        if (!maLHP) return null;

        const infoRes = await axiosInstance.get(`/class-score/class-info/${maLHP}`);
        const info = infoRes.data;

        const maHK = info?.MaHK || '';
        const nam = parseInt(maHK.substring(0, 2));
        const namHocStr = !isNaN(nam) ? `20${nam} - 20${nam + 1}` : '';

        return {
            TenLopHP: info?.Tenlop || selectedNode.name || '',
            TenHP: info?.TenHP || '',
            TenHK: info?.TenHK || '',
            Namhoc: namHocStr,
            TenGV: info?.TenGVfull || info?.TenGV || '',
            NgayBatDau: info?.NgayBatDau || null,
            NgayKetThuc: info?.NgayKetThuc || null,
            Tongsotiet: info?.Tongsotiet ?? null,
            SoTC: info?.SoTC ?? null,
            MaCT2: info?.MaCT2 || '002',
            NgayThiL1: info?.NgayThiL1 || null,
        };
    };

    const doGenerateScoreListPDF = async (config) => {
        try {
            const classInfo = await getClassInfo();
            if (!classInfo) return;
            const pdfBlob = await generateStudentScoreListPDF({ students: data, classInfo, config });
            openOrDownloadPDF(pdfBlob, `BangDiem_${classInfo.TenLopHP}.pdf`);
        } catch (err) {
            console.error('[BD1 ERROR]', err);
            toast.error('Không thể lấy thông tin lớp học phần để tạo PDF.');
        }
    };

    const doGenerateDetailedScoreListPDF = async (config) => {
        try {
            const classInfo = await getClassInfo();
            if (!classInfo) return;
            const pdfBlob = await generateDetailedScoreListPDF({ students: data, classInfo, config });
            openOrDownloadPDF(pdfBlob, `BangDiemChiTiet_${classInfo.TenLopHP}.pdf`);
        } catch (err) {
            toast.error('Không thể lấy thông tin lớp học phần để tạo PDF.');
        }
    };

    const doGenerateAttendanceReportPDF = async (config) => {
        try {
            const classInfo = await getClassInfo();
            if (!classInfo) return;
            const maLHP = selectedNode?.params?.maLHP;
            if (!maLHP) { toast.error('Không xác định được lớp học phần.'); return; }
            console.log('[DIEMDANH] Fetching attendance-report for:', maLHP);
            const ddRes = await axiosInstance.get(`/class-score/attendance-report/${maLHP}`);
            console.log('[DIEMDANH] API response:', ddRes.data);
            const { dates, students: attendanceStudents } = ddRes.data;
            console.log('[DIEMDANH] dates:', dates?.length, 'students:', attendanceStudents?.length);
            const pdfBlob = await generateAttendanceReportPDF({ dates, students: attendanceStudents, classInfo, config });
            openOrDownloadPDF(pdfBlob, `DiemDanh_${classInfo.TenLopHP}.pdf`);
        } catch (err) {
            console.error('[DIEMDANH ERROR]', err?.response?.status, err?.response?.data, err?.message, err);
            toast.error('Không thể tạo bảng tổng hợp điểm danh.');
        }
    };

    const handlePrintSetupSuccess = async () => {
        setIsPrintSetupOpen(false);
        try {
            const maBC = printSetupTarget;
            const res = await axiosInstance.get(`/print-setup/config/${maBC}`);
            if (res.data) {
                if (maBC === 'BDSV1') {
                    await doGenerateScoreListPDF(res.data);
                } else if (maBC === 'BDSV2') {
                    await doGenerateDetailedScoreListPDF(res.data);
                } else if (maBC === 'DIEMDANH') {
                    await doGenerateAttendanceReportPDF(res.data);
                }
            }
        } catch (err) {
            toast.error('Không thể tải cấu hình sau khi lưu.');
        }
    };

    const SortIndicator = ({ columnKey }) => {
        if (!sortConfig || sortConfig.key !== columnKey) return <ArrowUpDown className="w-4 h-4 ml-2 text-gray-400" />;
        if (sortConfig.direction === 'asc') return <ArrowUp className="w-4 h-4 ml-2" />;
        return <ArrowDown className="w-4 h-4 ml-2" />;
    };

    const handleExportExcel = async () => {
        const dataToExport = filteredData.map((row, index) => {
            const newRow = {};
            columns.filter(c => visibleColumns.includes(c.accessor)).forEach(col => {
                let cellValue;
                if (col.accessor === 'stt') { cellValue = index + 1; }
                else if (col.cell) { const renderResult = col.cell({ value: row[col.accessor], row, rowIndex: index }); if (React.isValidElement(renderResult)) { cellValue = renderResult.props.children; if (typeof cellValue === 'object' && cellValue !== null) { cellValue = Array.isArray(cellValue) ? cellValue.join('') : String(cellValue); } } else { cellValue = renderResult; } }
                else { cellValue = row[col.accessor]; }

                // Hiển thị tên Chức vụ SV trong file export
                if (col.accessor === 'ChucvuSV' && studentPositions && row.MaCVSV) {
                    const pos = studentPositions.find(p => p.MaCVSV === row.MaCVSV);
                    cellValue = pos ? pos.ChucvuSV : row.ChucvuSV;
                }

                newRow[col.header] = cellValue;
            });
            return newRow;
        });

        // Lấy thông tin lớp HP để tạo tiêu đề và tên file
        let tenLopHP = selectedNode?.name || '';
        let tenHP = '';
        try {
            const classInfo = await getClassInfo();
            if (classInfo) {
                tenLopHP = classInfo.TenLopHP || tenLopHP;
                tenHP = classInfo.TenHP || '';
            }
        } catch (err) {
            console.warn('[Export Excel] Không lấy được classInfo, dùng selectedNode.name');
        }

        const mainTitle = 'DANH SÁCH LỚP';
        const subTitle = `Lớp HP: ${tenLopHP}_${tenHP}`;
        const filename = `DS LopHP_${tenLopHP}_${tenHP}`;

        exportToExcel({ data: dataToExport, filename, mainTitle, subTitle });
    };

    // --- Xuất Tổng hợp điểm danh sang Excel ---
    const handleExportAttendanceExcel = async () => {
        try {
            const classInfo = await getClassInfo();
            if (!classInfo) { toast.error('Không lấy được thông tin lớp học phần.'); return; }
            const maLHP = selectedNode?.params?.maLHP;
            if (!maLHP) { toast.error('Không xác định được lớp học phần.'); return; }

            const loadingToast = toast.loading('Đang xuất tổng hợp điểm danh...');
            const ddRes = await axiosInstance.get(`/class-score/attendance-report/${maLHP}`);
            const { dates, students: attendanceStudents } = ddRes.data;

            // Buổi / Phép mapping
            const buoiMap = { 0: 'S', 1: 'C', 2: 'T' };
            const phepMap = { 0: 'K', 1: 'P' };

            // Build dữ liệu dạng bảng
            const dataToExport = attendanceStudents.map((student, idx) => {
                const row = {};
                row['Stt'] = idx + 1;
                row['Mã số SV'] = student.Maso || '';
                row['Họ và tên'] = `${student.Holot || ''} ${student.Ten || ''}`.trim();

                // Các cột ngày
                dates.forEach(dateStr => {
                    const m = moment(dateStr);
                    const colHeader = m.format('DD/MM/YYYY');
                    const entries = student.absences?.[dateStr];
                    if (entries && entries.length > 0) {
                        row[colHeader] = entries.map(e => {
                            const b = buoiMap[e.Buoi] ?? '?';
                            const p = phepMap[e.Phep] ?? 'K';
                            return `${b}:${e.Sotietvang}${p}`;
                        }).join(', ');
                    } else {
                        row[colHeader] = '';
                    }
                });

                row['Nghỉ có phép'] = student.TongCoPhep > 0 ? student.TongCoPhep : '';
                row['Không phép'] = student.TongKhongPhep > 0 ? student.TongKhongPhep : '';
                return row;
            });

            const mainTitle = 'BẢNG TỔNG HỢP ĐIỂM DANH SINH VIÊN';
            const subTitle = `Lớp HP: ${classInfo.TenLopHP}_${classInfo.TenHP}`;
            const filename = `Diemdanh LopHP_${classInfo.TenLopHP}_${classInfo.TenHP}`;

            exportToExcel({ data: dataToExport, filename, mainTitle, subTitle });
            toast.success('Đã xuất tổng hợp điểm danh!', { id: loadingToast });
        } catch (err) {
            console.error('[Export Attendance Excel]', err);
            toast.error('Không thể xuất tổng hợp điểm danh.');
        }
    };

    const handleCellUpdate = (rowId, columnId, value) => {
        if (rowId === null) { setEditingCell(null); return; }
        setPendingChanges(prev => ({ ...prev, [rowId]: { ...prev[rowId], [columnId]: value } }));
        setEditingCell(null);
    };

    return (
        <div className="p-5 flex flex-col h-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/80 dark:border-gray-700/60">
            {/* Delete mode action bar */}
            {isDeleteMode && (
                <div className="flex-shrink-0 bg-red-50 dark:bg-red-900/20 p-2.5 rounded-xl mb-4 flex items-center justify-between border border-red-100 dark:border-red-800">
                    <span className="text-sm font-semibold text-red-800 dark:text-red-200">
                        {selectedStudents.length > 0 ? `Đã chọn: ${selectedStudents.length} sinh viên nghỉ học` : "Chọn sinh viên nghỉ học cần xóa (SV đang học không thể chọn)"}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleDeleteStudents}
                            disabled={selectedStudents.length === 0}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                            title="Xóa sinh viên nghỉ học đã chọn"
                        >
                            <Trash2 className="w-4 h-4" /> Xóa
                        </button>
                        <button
                            onClick={handleCancelDeleteMode}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-all"
                        >
                            <XCircle className="w-4 h-4" /> Hủy
                        </button>
                    </div>
                </div>
            )}

            {/* Toolbar */}
            <div className="flex-shrink-0">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                        {/* Search Input - Desktop: luôn hiện, Mobile: toggle */}
                        <div className={cn("relative group transition-all duration-300", isMobileSearchExpanded ? "w-full sm:w-64" : "hidden sm:block sm:w-64")}>
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm trong bảng..."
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
                        <div className="sm:hidden flex items-center gap-2">
                            {/* Nút Xem điểm / Mặc định (Icon-only) */}
                            <button
                                onClick={() => setIsDetailedGradesMode(prev => !prev)}
                                title={isDetailedGradesMode ? 'Mặc định' : 'Xem điểm'}
                                className={cn(
                                    "p-2 rounded-xl transition-all duration-200 shadow-sm cursor-pointer",
                                    isDetailedGradesMode
                                        ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-blue-500/20"
                                        : "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-500/20"
                                )}
                            >
                                <FileCheck2 className="w-5 h-5" />
                            </button>

                            {!isDeleteMode && (
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-3 py-2 text-sm rounded-xl font-medium cursor-pointer bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">
                                            <MoreHorizontal className="w-4 h-4" />
                                            Thao tác
                                            <ChevronDown className="w-3 h-3 opacity-70" />
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content sideOffset={5} className="w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50 max-h-[70vh] overflow-y-auto">
                                            {/* --- Nhóm Chuyên môn (chỉ khi level 5) --- */}
                                            {selectedNode?.level === 5 && onOpenClassScore && (<>
                                                <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                                <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Chuyên môn</DropdownMenu.Label>
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Điểm danh sinh viên" }); if (onOpenStudentAttendance) onOpenStudentAttendance(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <UserCheck className="w-4 h-4 text-blue-600" /> Điểm danh sinh viên
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Nhập điểm lớp (Hs1,2)" }); onOpenClassScore(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <ClipboardEdit className="w-4 h-4 text-teal-600" /> Nhập điểm lớp (Hs1,2)
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Xét điều kiện dự thi" }); if (onOpenExamCondition) onOpenExamCondition(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <ShieldCheck className="w-4 h-4 text-amber-600" /> Xét điều kiện dự thi
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Bảng ghi điểm" }); handlePrintScoreList(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <Printer className="w-4 h-4 text-purple-600" /> Bảng ghi điểm
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Kết quả học tập" }); handlePrintDetailedScoreList(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <Printer className="w-4 h-4 text-indigo-600" /> Kết quả học tập
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Tổng hợp điểm danh" }); handlePrintAttendanceReport(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                    <Printer className="w-4 h-4 text-orange-600" /> Tổng hợp điểm danh
                                                </DropdownMenu.Item>
                                            </>)}

                                            {/* --- Nhóm Xuất dữ liệu --- */}
                                            <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                            <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Xuất dữ liệu</DropdownMenu.Label>
                                            <DropdownMenu.Item onSelect={handleExportExcel} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <FileSpreadsheet className="w-4 h-4 text-green-600" /> DS Sinh viên đang hiển thị
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={handleExportAttendanceExcel} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors">
                                                <FileSpreadsheet className="w-4 h-4 text-orange-600" /> DS Tổng hợp điểm danh
                                            </DropdownMenu.Item>

                                            {/* --- Nhóm Lựa chọn (Admin) --- */}
                                            {canPerformActions && (<>
                                                <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                                <DropdownMenu.Label className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">Lựa chọn</DropdownMenu.Label>
                                                <DropdownMenu.Item onSelect={handleStartDeleteMode} className="flex items-center gap-2 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 cursor-pointer outline-none text-sm transition-colors font-medium text-red-700 dark:text-red-300">
                                                    <Trash2 className="w-4 h-4 text-red-500" /> Xóa Sinh viên nghỉ học
                                                </DropdownMenu.Item>
                                                <DropdownMenu.Item onSelect={handleSortPersistence} className="flex items-center gap-2 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 cursor-pointer outline-none text-sm transition-colors font-medium text-emerald-700 dark:text-emerald-300">
                                                    <SortAsc className="w-4 h-4 text-emerald-500" /> Sắp xếp đồng bộ danh sách
                                                </DropdownMenu.Item>
                                            </>)}
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            )}
                            {isDeleteMode && (
                                <button onClick={handleCancelDeleteMode} className="flex items-center gap-2 px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer">
                                    <XCircle className="w-4 h-4" /> Hủy
                                </button>
                            )}
                        </div>

                        {/* ===== DESKTOP: nút lệnh riêng lẻ như cũ ===== */}
                        <div className="hidden sm:flex flex-wrap items-center gap-2">
                            {canPerformActions && !isDeleteMode && (
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="px-3 py-2 text-sm rounded-xl flex items-center gap-2 transition-all duration-200 font-medium cursor-pointer bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600">
                                            <Settings2 className="w-4 h-4" />
                                            Lựa chọn
                                            <ChevronDown className="w-4 h-4 opacity-60" />
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content sideOffset={5} className="w-60 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                            <DropdownMenu.Item onSelect={handleStartDeleteMode} className="flex items-center gap-2 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 cursor-pointer outline-none text-sm transition-colors font-medium text-red-700 dark:text-red-300">
                                                <Trash2 className="w-4 h-4 text-red-500" /> Xóa Sinh viên nghỉ học
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={handleSortPersistence} className="flex items-center gap-2 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 cursor-pointer outline-none text-sm transition-colors font-medium text-emerald-700 dark:text-emerald-300">
                                                <SortAsc className="w-4 h-4 text-emerald-500" /> Sắp xếp đồng bộ danh sách
                                            </DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            )}
                            {/* Nút Xem điểm */}
                            <button
                                onClick={() => setIsDetailedGradesMode(prev => !prev)}
                                className={cn(
                                    "px-3 py-2 text-sm rounded-xl flex items-center gap-2 transition-all duration-200 font-medium shadow-sm cursor-pointer",
                                    isDetailedGradesMode
                                        ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white hover:from-blue-700 hover:to-sky-600 shadow-blue-500/20"
                                        : "bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:from-rose-600 hover:to-pink-600 shadow-rose-500/20"
                                )}
                            >
                                <FileCheck2 className="w-4 h-4" />
                                {isDetailedGradesMode ? 'Mặc định' : 'Xem điểm'}
                            </button>
                            {/* Dropdown Chuyên môn */}
                            {selectedNode?.level === 5 && onOpenClassScore && (
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-sm font-medium shadow-sm shadow-teal-500/20 cursor-pointer transition-all">
                                            <Settings2 className="w-4 h-4" />
                                            <span>Chuyên môn</span>
                                            <ChevronDown className="w-4 h-4 opacity-60" />
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content sideOffset={5} className="w-52 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Điểm danh sinh viên" }); if (onOpenStudentAttendance) onOpenStudentAttendance(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <UserCheck className="w-4 h-4 text-blue-600" /> Điểm danh sinh viên
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Nhập điểm lớp (Hs1,2)" }); onOpenClassScore(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <ClipboardEdit className="w-4 h-4 text-teal-600" /> Nhập điểm lớp (Hs1,2)
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở form", Ghichu: "Xét điều kiện dự thi" }); if (onOpenExamCondition) onOpenExamCondition(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <ShieldCheck className="w-4 h-4 text-amber-600" /> Xét điều kiện dự thi
                                            </DropdownMenu.Item>

                                            <DropdownMenu.Separator className="border-b border-gray-200 dark:border-gray-700 my-1" />
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Bảng ghi điểm" }); handlePrintScoreList(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <Printer className="w-4 h-4 text-purple-600" /> Bảng ghi điểm
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Kết quả học tập" }); handlePrintDetailedScoreList(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <Printer className="w-4 h-4 text-indigo-600" /> Kết quả học tập
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => { axiosInstance.post('/log-action', { Cuaso: "QL Lớp học phần", Congviec: "Mở Report", Ghichu: "Tổng hợp điểm danh" }); handlePrintAttendanceReport(); }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors font-medium">
                                                <Printer className="w-4 h-4 text-orange-600" /> Tổng hợp điểm danh
                                            </DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            )}
                        </div>
                    </div>

                    {/* Nút phải (Export) — Desktop: luôn hiện; Mobile: ẩn vì đã gom vào Dropdown Thao tác */}
                    <div className="hidden sm:flex items-center gap-2">
                        {/* Export */}
                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild><button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 shadow-sm shadow-emerald-500/20 text-sm cursor-pointer transition-all" title="Xuất dữ liệu sang Excel"><FileSpreadsheet className="w-4 h-4" /> </button></DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                                <DropdownMenu.Content sideOffset={5} className="w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl p-2 border border-gray-200 dark:border-gray-700 z-50">
                                    <DropdownMenu.Item onSelect={handleExportExcel} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors"><FileSpreadsheet className="w-4 h-4 text-green-600" /> DS Sinh viên đang hiển thị</DropdownMenu.Item>
                                    <DropdownMenu.Item onSelect={handleExportAttendanceExcel} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm transition-colors"><FileSpreadsheet className="w-4 h-4 text-orange-600" /> DS Tổng hợp điểm danh</DropdownMenu.Item>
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
                </div>
            </div>

            {/* Table */}
            <div className="flex-grow overflow-auto border border-gray-200/80 dark:border-gray-700/60 rounded-xl shadow-sm">
                <table className="w-full text-sm text-left table-auto">
                    <thead className="bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 sticky top-0 z-10">
                        <tr>
                            {/* Nút expand — chỉ hiện trên mobile */}
                            <th className="md:hidden w-8 p-2 border-b-2 border-gray-200 dark:border-gray-600" />
                            {isDeleteMode && (
                                <th className="p-3 w-10 text-center border-b-2 border-gray-200 dark:border-gray-600">
                                    <input type="checkbox" onChange={handleSelectAllOnPage} checked={filteredData.filter(row => row.Tinhtrang !== 0).length > 0 && filteredData.filter(row => row.Tinhtrang !== 0).every(row => selectedRowIds[row[uniqueKeyField]])} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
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
                        {filteredData.map((row, rowIndex) => {
                            const rowId = row[uniqueKeyField];
                            const isStudentActive = row.Tinhtrang === 0;
                            const isExpanded = !!expandedRows[rowId];

                            // Các cột bị ẩn trên mobile (mới hiện trong expandable row)
                            const hiddenCols = columns.filter(c => visibleColumns.includes(c.accessor) && c.mobileHide);

                            return (
                                <React.Fragment key={rowId}>
                                    <tr className={cn(
                                        "transition-all duration-150 hover:bg-gray-50 dark:hover:bg-gray-800/50",
                                        selectedRowIds[rowId] && "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500"
                                    )}>
                                        {/* Nút expand chỉ hiện trên mobile */}
                                        <td className="md:hidden w-8 px-1 py-2 text-center">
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
                                        {isDeleteMode && (
                                            <td className="p-3 w-10 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={!!selectedRowIds[rowId]}
                                                    onChange={() => handleRowSelect(rowId)}
                                                    disabled={isStudentActive}
                                                    className={cn(
                                                        "w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500",
                                                        isStudentActive && "opacity-30 cursor-not-allowed"
                                                    )}
                                                    title={isStudentActive ? "Sinh viên đang học, không thể xóa" : ""}
                                                />
                                            </td>
                                        )}
                                        {columns.filter(c => visibleColumns.includes(c.accessor)).map(col => {
                                            const isEditing = editingCell?.rowId === rowId && editingCell?.columnId === col.accessor;
                                            const pendingValue = pendingChanges[rowId]?.[col.accessor];

                                            let displayValue;
                                            if (col.accessor === 'ChucvuSV') {
                                                const selectedMaCVSV = pendingValue !== undefined ? pendingValue : row.MaCVSV;
                                                const pos = studentPositions.find(p => p.MaCVSV === selectedMaCVSV);
                                                displayValue = pos ? pos.ChucvuSV : '';
                                            } else {
                                                displayValue = pendingValue !== undefined ? pendingValue : row[col.accessor];
                                            }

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
                                                        if (canUpdateStudents && col.editable && col.editable !== 'checkbox') {
                                                            setEditingCell({ rowId, columnId: col.accessor });
                                                        }
                                                    }}
                                                >
                                                    {isEditing ? (
                                                        <EditableCell value={displayValue} row={row} column={col} onUpdate={handleCellUpdate} studentPositions={studentPositions} pendingChanges={pendingChanges} />
                                                    ) : col.cell ? (
                                                        col.cell({ value: displayValue, row, rowIndex })
                                                    ) : (displayValue === null || displayValue === undefined ? '' : displayValue)}
                                                </td>
                                            );
                                        })}
                                    </tr>

                                    {/* Expandable Row — chỉ hiện trên mobile khi isExpanded */}
                                    {isExpanded && hiddenCols.length > 0 && (
                                        <tr className="md:hidden bg-blue-50/40 dark:bg-blue-900/10">
                                            <td colSpan={columns.filter(c => visibleColumns.includes(c.accessor)).length + 1} className="px-3 py-2">
                                                <div className="flex flex-col gap-y-2">
                                                    {hiddenCols.map(col => {
                                                        const pendingValue = pendingChanges[rowId]?.[col.accessor];
                                                        let displayValue;
                                                        if (col.accessor === 'ChucvuSV') {
                                                            const selectedMaCVSV = pendingValue !== undefined ? pendingValue : row.MaCVSV;
                                                            const pos = studentPositions.find(p => p.MaCVSV === selectedMaCVSV);
                                                            displayValue = pos ? pos.ChucvuSV : '';
                                                        } else {
                                                            displayValue = pendingValue !== undefined ? pendingValue : row[col.accessor];
                                                        }
                                                        const cellContent = col.cell
                                                            ? col.cell({ value: displayValue, row, rowIndex })
                                                            : (displayValue === null || displayValue === undefined ? '—' : String(displayValue) || '—');
                                                        return (
                                                            <div key={col.accessor} className="flex items-baseline py-1 border-b border-gray-200/50 dark:border-gray-700/50 last:border-0 text-left">
                                                                <span className="w-24 shrink-0 text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{col.header}:</span>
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

            {/* Status Bar */}
            <ClassStatusBar classInfo={classInfo} />

            {/* Confirmation Modal for delete */}
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={confirmDeleteStudents}
                title="Xác nhận xóa sinh viên"
                message={`Bạn có chắc chắn muốn xóa ${selectedStudents.length} sinh viên (Nghỉ/BL/TN) đã chọn khỏi lớp học phần này không? Hành động này không thể hoàn tác.`}
                variant="danger"
                confirmVariant="danger"
                confirmText="Xóa"
            />

            {/* PrintSetupModal cho BĐ1/BĐ2 */}
            <PrintSetupModal
                open={isPrintSetupOpen}
                onOpenChange={setIsPrintSetupOpen}
                initialMaBC={printSetupTarget}
                onSaveSuccess={handlePrintSetupSuccess}
            />
        </div>
    );
};

export { studentColumnsConfig };
export default StudentList;
