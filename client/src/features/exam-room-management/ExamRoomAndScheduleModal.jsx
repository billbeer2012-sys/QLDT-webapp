/*
 * Đường dẫn file: client/src/features/exam-room-management/ExamRoomAndScheduleModal.jsx
 * Phiên bản: 05/03/2026
 * Tóm tắt:
 * - Modal tổng hợp "Phòng thi - Lịch thi" kết hợp chức năng từ ExamRoomBuilderPage & ExamRoomSchedulePage
 * - Popup Modal fullscreen (max-w-7xl) với Premium Design System
 * - DS1: Danh sách phòng thi (resizable height, inline edit Tên + Ghi chú)
 * - DS2: SV đủ điều kiện dự thi (Tab)  
 * - DS3: SV đã xếp phòng thi (Tab)
 * - Navbar: Lần thi, Tạo/Xóa phòng, Lịch coi thi, In/Xuất danh sách
 *  - ui/ux moblie
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    X, Plus, Trash2, UserPlus, UserMinus, Calendar, Printer, FileSpreadsheet,
    Loader, CheckSquare, Square, ChevronsUpDown, ChevronUp, ChevronDown,
    Pencil, Check, ClipboardList, Users, GripHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';
import moment from 'moment-timezone';
import axiosInstance from '../../api/axios';
import { cn } from '../../lib/utils';
import { Resizable } from 're-resizable';
import { exportToExcel } from '../../lib/excelExporter';
import ExamScheduleModal from './ExamScheduleModal';
import { generateExamRoomListPDF, openOrDownloadPDF } from './ExamRoomListGenerator';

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
// Component: SortableDataTable - Reusable
// ========================================
const SortableDataTable = ({
    title, columns, data, selectedRows, onRowSelect,
    onRowClick, onDoubleClick, highlightedRowId,
    uniqueKeyField = 'MaSV', showCheckbox = true,
    emptyMessage = 'Không có dữ liệu', loading = false,
    sortable = false, className = '', boldRows = false, icon: TitleIcon
}) => {
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const allSelected = data.length > 0 && selectedRows.length === data.length;
    const someSelected = selectedRows.length > 0 && !allSelected;

    const handleSelectAll = () => {
        if (allSelected) { onRowSelect([]); } else { onRowSelect(data.map(row => row[uniqueKeyField])); }
    };
    const handleSort = (accessor) => {
        if (!sortable) return;
        setSortConfig(prev => prev.key === accessor
            ? { key: accessor, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
            : { key: accessor, direction: 'asc' }
        );
    };
    const sortedData = useMemo(() => {
        if (!sortConfig.key) return data;
        return [...data].sort((a, b) => {
            const aVal = a[sortConfig.key]; const bVal = b[sortConfig.key];
            if (aVal == null) return 1; if (bVal == null) return -1;
            if (typeof aVal === 'string') return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        });
    }, [data, sortConfig]);

    const getSortIcon = (accessor) => {
        if (!sortable) return null;
        if (sortConfig.key !== accessor) return <ChevronsUpDown className="w-3 h-3 opacity-30" />;
        return sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
    };

    return (
        <div className={cn("flex flex-col border border-gray-200/80 dark:border-gray-700/60 rounded-xl overflow-hidden shadow-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm", className)}>
            <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800 px-4 py-2.5 border-b border-gray-200/80 dark:border-gray-700/60">
                <div className="flex items-center gap-2">
                    {TitleIcon && <TitleIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                    <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">{title}</h3>
                </div>
            </div>
            <div className="flex-grow overflow-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-24"><Loader className="w-5 h-5 animate-spin text-blue-600" /><span className="ml-2 text-sm text-gray-500">Đang tải...</span></div>
                ) : data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-24 text-gray-500 dark:text-gray-400"><span className="text-2xl mb-1">📋</span><p className="text-sm">{emptyMessage}</p></div>
                ) : (
                    <table className="min-w-full text-sm">
                        <thead className="sticky top-0 bg-gradient-to-r from-gray-50 via-gray-50 to-gray-100 dark:from-gray-750 dark:via-gray-800 dark:to-gray-800 z-10">
                            <tr>
                                {showCheckbox && (
                                    <th className="px-2 py-2.5 text-center w-10 border-b-2 border-gray-200 dark:border-gray-600">
                                        <button onClick={handleSelectAll} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors">
                                            {allSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : someSelected ? <div className="w-4 h-4 border-2 border-blue-600 bg-blue-200 rounded" /> : <Square className="w-4 h-4 text-gray-400" />}
                                        </button>
                                    </th>
                                )}
                                {columns.map(col => (
                                    <th key={col.accessor} onClick={() => handleSort(col.accessor)} className={cn("px-3 py-2.5 text-left font-semibold text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300 border-b-2 border-gray-200 dark:border-gray-600", sortable && "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 select-none transition-colors", col.className)}>
                                        <div className="flex items-center gap-1">{col.header}{getSortIcon(col.accessor)}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {sortedData.map((row, index) => {
                                const rowId = row[uniqueKeyField];
                                const isSelected = selectedRows.includes(rowId);
                                const isHighlighted = highlightedRowId === rowId;
                                return (
                                    <tr key={rowId} onClick={() => onRowClick?.(row)} onDoubleClick={() => onDoubleClick?.(row)}
                                        className={cn("cursor-pointer transition-all duration-150", isHighlighted ? "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500" : isSelected ? "bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-l-yellow-500" : "hover:bg-gray-50 dark:hover:bg-gray-800/50 border-l-4 border-l-transparent")}>
                                        {showCheckbox && (
                                            <td className="px-2 py-1.5 text-center border-b dark:border-gray-700">
                                                <button onClick={(e) => { e.stopPropagation(); onRowSelect(isSelected ? selectedRows.filter(id => id !== rowId) : [...selectedRows, rowId]); }} className="p-1">
                                                    {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}
                                                </button>
                                            </td>
                                        )}
                                        {columns.map(col => (
                                            <td key={col.accessor} className={cn("px-3 py-1.5 border-b dark:border-gray-700 whitespace-nowrap", col.className, boldRows && "font-bold")}>
                                                {col.cell ? col.cell(row, index) : row[col.accessor]}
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
    );
};

// ========================================
// Component: ExamRoomAndScheduleModal
// ========================================
const ExamRoomAndScheduleModal = ({ isOpen, onClose, maHK, maDV, maHP, tenHP, tenHK, namHoc }) => {
    // State
    const [courseInfo, setCourseInfo] = useState(null);
    const [examType, setExamType] = useState(1);
    const [eligibleStudents, setEligibleStudents] = useState([]);
    const [examRooms, setExamRooms] = useState([]);
    const [assignedStudents, setAssignedStudents] = useState([]);
    const [loadingEligible, setLoadingEligible] = useState(false);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [loadingAssigned, setLoadingAssigned] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [selectedEligible, setSelectedEligible] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [selectedAssigned, setSelectedAssigned] = useState([]);
    const [activeTab, setActiveTab] = useState('ds2');
    const [ds1Height, setDs1Height] = useState(220);

    // Inline editing states
    const [editingRoomId, setEditingRoomId] = useState(null);
    const [editingRoomName, setEditingRoomName] = useState('');
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editingNoteValue, setEditingNoteValue] = useState('');

    // Schedule modal state
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

    // ========================================
    // Data fetching
    // ========================================
    const fetchCourseInfo = useCallback(async () => {
        try {
            const response = await axiosInstance.get('/exam-room-management/course-info', { params: { maHK, maDV, maHP } });
            setCourseInfo(response.data);
        } catch (error) { console.error('fetchCourseInfo error:', error); }
    }, [maHK, maDV, maHP]);

    const fetchEligibleStudents = useCallback(async () => {
        setLoadingEligible(true);
        try {
            const response = await axiosInstance.get('/exam-room-management/eligible-students', { params: { maHK, maDV, maHP, examType } });
            setEligibleStudents(response.data);
            setSelectedEligible([]);
        } catch (error) { toast.error('Không thể tải danh sách sinh viên.'); }
        finally { setLoadingEligible(false); }
    }, [maHK, maDV, maHP, examType]);

    const fetchExamRooms = useCallback(async () => {
        setLoadingRooms(true);
        try {
            const response = await axiosInstance.get('/exam-room-management/exam-rooms', { params: { maHK, maDV, maHP, examType } });
            setExamRooms(response.data);
            if (response.data.length > 0) {
                setSelectedRoom(prev => {
                    const exists = response.data.find(r => r.MaPT === prev);
                    return exists ? prev : response.data[response.data.length - 1].MaPT;
                });
            } else { setSelectedRoom(null); }
        } catch (error) { toast.error('Không thể tải danh sách phòng thi.'); }
        finally { setLoadingRooms(false); }
    }, [maHK, maDV, maHP, examType]);

    const fetchAssignedStudents = useCallback(async () => {
        if (!selectedRoom) { setAssignedStudents([]); return; }
        setLoadingAssigned(true);
        try {
            const response = await axiosInstance.get('/exam-room-management/assigned-students', { params: { maPT: selectedRoom, examType, maHK, maHP } });
            setAssignedStudents(response.data);
            setSelectedAssigned([]);
        } catch (error) { toast.error('Không thể tải danh sách sinh viên đã xếp phòng.'); }
        finally { setLoadingAssigned(false); }
    }, [selectedRoom, examType, maHK, maHP]);

    // ========================================
    // Effects
    // ========================================
    useEffect(() => { if (isOpen) fetchCourseInfo(); }, [isOpen, fetchCourseInfo]);
    useEffect(() => { if (isOpen) { fetchEligibleStudents(); fetchExamRooms(); } }, [isOpen, fetchEligibleStudents, fetchExamRooms]);
    useEffect(() => { if (isOpen) fetchAssignedStudents(); }, [isOpen, fetchAssignedStudents]);

    // ========================================
    // Handlers
    // ========================================
    const handleCreateRoom = async () => {
        setActionLoading(true);
        try {
            const response = await axiosInstance.post('/exam-room-management/exam-rooms', { maHK, maHP, examType });
            toast.success(response.data.message);
            await fetchExamRooms();
            setSelectedRoom(response.data.maPT);
        } catch (error) { toast.error(error.response?.data?.message || 'Tạo phòng thi thất bại.'); }
        finally { setActionLoading(false); }
    };

    const handleDeleteRoom = async () => {
        if (!selectedRoom) { toast.error('Vui lòng chọn phòng thi để xóa.'); return; }
        setActionLoading(true);
        try {
            const response = await axiosInstance.delete(`/exam-room-management/exam-rooms/${selectedRoom}`, { params: { examType, maHK, maHP } });
            toast.success(response.data.message);
            await fetchExamRooms();
        } catch (error) { toast.error(error.response?.data?.message || 'Xóa phòng thi thất bại.'); }
        finally { setActionLoading(false); }
    };

    const handleAssignStudents = async () => {
        if (selectedEligible.length === 0) { toast.error('Vui lòng chọn sinh viên để thêm vào phòng thi.'); return; }
        if (!selectedRoom) { toast.error('Vui lòng chọn phòng thi.'); return; }
        const students = eligibleStudents.filter(s => selectedEligible.includes(s.MaSV)).map(s => ({ MaSV: s.MaSV, MaLHP: s.MaLHP, Maso: s.Maso }));
        const room = examRooms.find(r => r.MaPT === selectedRoom);
        setActionLoading(true);
        try {
            const response = await axiosInstance.post('/exam-room-management/assign-students', { students, maPT: selectedRoom, examType, maHK, maHP, tenPhongthi: room?.TenPhongthi });
            toast.success(response.data.message);
            await Promise.all([fetchEligibleStudents(), fetchExamRooms(), fetchAssignedStudents()]);
        } catch (error) { toast.error(error.response?.data?.message || 'Thêm sinh viên thất bại.'); }
        finally { setActionLoading(false); }
    };

    const handleUnassignStudents = async () => {
        if (selectedAssigned.length === 0) { toast.error('Vui lòng chọn sinh viên để xóa khỏi phòng thi.'); return; }
        const students = assignedStudents.filter(s => selectedAssigned.includes(s.MaSV)).map(s => ({ MaSV: s.MaSV, MaLHP: s.MaLHP, Maso: s.Maso }));
        const room = examRooms.find(r => r.MaPT === selectedRoom);
        setActionLoading(true);
        try {
            const response = await axiosInstance.post('/exam-room-management/unassign-students', { students, examType, maHK, maHP, maPT: selectedRoom, tenPhongthi: room?.TenPhongthi });
            toast.success(response.data.message);
            await Promise.all([fetchEligibleStudents(), fetchExamRooms(), fetchAssignedStudents()]);
        } catch (error) { toast.error(error.response?.data?.message || 'Xóa sinh viên thất bại.'); }
        finally { setActionLoading(false); }
    };

    // Inline edit - Room name
    const handleStartEditRoom = (room) => { setEditingRoomId(room.MaPT); setEditingRoomName(room.TenPhongthi); };
    const handleSaveRoomName = async () => {
        if (!editingRoomId || !editingRoomName.trim()) { setEditingRoomId(null); return; }
        setActionLoading(true);
        try {
            await axiosInstance.put(`/exam-room-management/exam-rooms/${editingRoomId}/name`, { newName: editingRoomName.trim(), examType });
            toast.success('Đổi tên phòng thi thành công!');
            await fetchExamRooms();
        } catch (error) { toast.error(error.response?.data?.message || 'Đổi tên thất bại.'); }
        finally { setActionLoading(false); setEditingRoomId(null); }
    };
    const handleCancelEditRoom = () => { setEditingRoomId(null); setEditingRoomName(''); };

    // Inline edit - Room note
    const handleStartEditNote = (room) => { setEditingNoteId(room.MaPT); setEditingNoteValue(room.Ghichu || ''); };
    const handleSaveRoomNote = async () => {
        if (!editingNoteId) { setEditingNoteId(null); return; }
        setActionLoading(true);
        try {
            await axiosInstance.put(`/exam-room-management/exam-rooms/${editingNoteId}/note`, { newNote: editingNoteValue.trim(), examType });
            toast.success('Cập nhật ghi chú thành công!');
            await fetchExamRooms();
        } catch (error) { toast.error(error.response?.data?.message || 'Cập nhật ghi chú thất bại.'); }
        finally { setActionLoading(false); setEditingNoteId(null); }
    };
    const handleCancelEditNote = () => { setEditingNoteId(null); setEditingNoteValue(''); };

    // Schedule modal
    const handleOpenScheduleModal = () => {
        if (!selectedRoom) { toast.error('Vui lòng chọn phòng thi.'); return; }
        setIsScheduleModalOpen(true);
    };
    const handleScheduleModalSave = () => { setIsScheduleModalOpen(false); fetchExamRooms(); };

    // Print & Export
    const handlePrint = async () => {
        if (!selectedRoom) { toast.error('Vui lòng chọn phòng thi.'); return; }
        let students = assignedStudents;
        if (students.length === 0) {
            try {
                const response = await axiosInstance.get('/exam-room-management/assigned-students', { params: { maPT: selectedRoom, examType, maHK, maHP } });
                students = response.data;
            } catch { toast.error('Không thể tải danh sách sinh viên.'); return; }
        }
        // Tạo courseInfo đầy đủ từ props (fallback khi API course-info chưa trả về)
        const effectiveCourseInfo = {
            TenHP: courseInfo?.TenHP || tenHP || '',
            TenHK: courseInfo?.TenHK || tenHK || '',
            Namhoc: courseInfo?.Namhoc || namHoc || '',
            TenDV: courseInfo?.TenDV || '',
            ViettatHP: courseInfo?.ViettatHP || '',
        };
        const pdfBlob = await generateExamRoomListPDF({ students, roomData: selectedRoomData, courseInfo: effectiveCourseInfo, examType });
        if (pdfBlob) openOrDownloadPDF(pdfBlob, `DS_DuThi_${selectedRoomData?.TenPhongthi || 'PhongThi'}.pdf`);
    };

    const handleExport = async () => {
        if (!selectedRoom) { toast.error('Vui lòng chọn phòng thi.'); return; }
        let students = assignedStudents;
        if (students.length === 0) {
            try {
                const response = await axiosInstance.get('/exam-room-management/assigned-students', { params: { maPT: selectedRoom, examType, maHK, maHP } });
                students = response.data;
            } catch { toast.error('Không thể tải danh sách sinh viên.'); return; }
        }
        const sortedStudents = [...students].sort((a, b) => {
            const lopA = (a.LopSH || a.Tenlop || '').toLowerCase();
            const lopB = (b.LopSH || b.Tenlop || '').toLowerCase();
            if (lopA !== lopB) return lopA.localeCompare(lopB, 'vi');
            const tenA = (a.Ten || '').toLowerCase();
            const tenB = (b.Ten || '').toLowerCase();
            if (tenA !== tenB) return tenA.localeCompare(tenB, 'vi');
            return new Date(a.Ngaysinh) - new Date(b.Ngaysinh);
        });
        const examTypeText = examType === 0 ? 'Giữa kỳ' : examType === 1 ? 'Cuối kỳ L1' : 'Cuối kỳ L2';
        const excelData = sortedStudents.map((sv, idx) => ({
            'Stt': idx + 1, 'Mã số': sv.Maso || '', 'Họ lót': sv.Holot || '', 'Tên': sv.Ten || '',
            'Ngày sinh': sv.Ngaysinh ? moment(sv.Ngaysinh).format('DD/MM/YYYY') : '', 'Lớp SH': sv.LopSH || sv.Tenlop || ''
        }));
        const effectiveHP = courseInfo?.TenHP || tenHP || '';
        const effectiveHK = courseInfo?.TenHK || tenHK || '';
        const effectiveNH = courseInfo?.Namhoc || namHoc || '';
        exportToExcel({
            data: excelData,
            filename: `DS_DuThi_${selectedRoomData?.TenPhongthi || 'PhongThi'}`,
            mainTitle: 'DANH SÁCH DỰ THI',
            subTitle: `Học phần: ${effectiveHP} - Phòng thi: ${selectedRoomData?.TenPhongthi || ''} - Lần thi: ${examTypeText} - Học kỳ: ${effectiveHK} (${effectiveNH})`
        });
        toast.success('Đã xuất danh sách ra Excel!');
    };

    // ========================================
    // Computed values
    // ========================================
    const selectedRoomData = useMemo(() => examRooms.find(r => r.MaPT === selectedRoom), [examRooms, selectedRoom]);
    const selectedRoomName = useMemo(() => selectedRoomData?.TenPhongthi || 'Chưa chọn', [selectedRoomData]);
    const selectedRoomHasExamDate = useMemo(() => selectedRoomData?.Ngaythi != null, [selectedRoomData]);
    const selectedRoomHasStudents = useMemo(() => (selectedRoomData?.SoLuong || 0) > 0, [selectedRoomData]);

    // ========================================
    // Column definitions
    // ========================================
    const studentColumns = useMemo(() => [
        { accessor: 'Stt', header: 'STT', className: 'text-center w-10', cell: (row, index) => index + 1 },
        { accessor: 'Maso', header: 'Mã số', className: 'font-mono' },
        { accessor: 'Holot', header: 'Họ lót' },
        { accessor: 'Ten', header: 'Tên' },
        { accessor: 'Ngaysinh', header: 'Ngày sinh', cell: (row) => formatDate(row.Ngaysinh) },
        { accessor: 'TenLHP', header: 'Lớp HP' },
        { accessor: 'LopSH', header: 'Lớp SH' },
        { accessor: 'SoCotKTr', header: 'Số cột KTr', className: 'text-center' },
        { accessor: 'GhichuXetthi', header: 'Ghi chú xét thi' },
    ], []);

    const roomColumns = useMemo(() => [
        { accessor: 'Stt', header: 'STT', className: 'text-center w-10', cell: (row, index) => index + 1 },
        {
            accessor: 'TenPhongthi', header: 'Tên phòng thi',
            cell: (row) => {
                if (editingRoomId === row.MaPT) {
                    return (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <input type="text" value={editingRoomName} onChange={(e) => setEditingRoomName(e.target.value)} className="px-2 py-0.5 border rounded text-sm dark:bg-gray-700 dark:border-gray-600 w-full" autoFocus onKeyDown={(e) => { if (e.key === 'Enter') handleSaveRoomName(); if (e.key === 'Escape') handleCancelEditRoom(); }} />
                            <button onClick={handleSaveRoomName} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check className="w-4 h-4" /></button>
                            <button onClick={handleCancelEditRoom} className="p-1 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                        </div>
                    );
                }
                return (
                    <div className="flex items-center gap-1 group">
                        <span>{row.TenPhongthi}</span>
                        <button onClick={(e) => { e.stopPropagation(); handleStartEditRoom(row); }} className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-600 rounded"><Pencil className="w-3 h-3" /></button>
                    </div>
                );
            }
        },
        { accessor: 'SoLuong', header: 'SL', className: 'text-center w-12' },
        { accessor: 'Ngaythi', header: 'Ngày thi', cell: (row) => formatDate(row.Ngaythi) },
        { accessor: 'Giothi', header: 'Thời gian', className: 'text-center', cell: (row) => formatTimeRange(row) },
        { accessor: 'CBCoithi1', header: 'CB1' },
        { accessor: 'CBCoithi2', header: 'CB2' },
        { accessor: 'Diadiem', header: 'Địa điểm' },
        {
            accessor: 'Ghichu', header: 'Ghi chú', className: 'italic text-gray-500',
            cell: (row) => {
                if (editingNoteId === row.MaPT) {
                    return (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <input type="text" value={editingNoteValue} onChange={(e) => setEditingNoteValue(e.target.value)} className="px-2 py-0.5 border rounded text-sm dark:bg-gray-700 dark:border-gray-600 w-full" autoFocus onKeyDown={(e) => { if (e.key === 'Enter') handleSaveRoomNote(); if (e.key === 'Escape') handleCancelEditNote(); }} />
                            <button onClick={handleSaveRoomNote} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check className="w-4 h-4" /></button>
                            <button onClick={handleCancelEditNote} className="p-1 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                        </div>
                    );
                }
                return (
                    <div className="flex items-center gap-1 group">
                        <span>{row.Ghichu || ''}</span>
                        <button onClick={(e) => { e.stopPropagation(); handleStartEditNote(row); }} className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-600 rounded"><Pencil className="w-3 h-3" /></button>
                    </div>
                );
            }
        },
    ], [editingRoomId, editingRoomName, editingNoteId, editingNoteValue]);

    // ========================================
    // Render
    // ========================================
    if (!isOpen) return null;

    const subtitleParts = [];
    if (courseInfo?.TenHP || tenHP) subtitleParts.push(courseInfo?.TenHP || tenHP);
    if (tenHK) subtitleParts.push(tenHK);
    else if (courseInfo?.TenHK) subtitleParts.push(courseInfo.TenHK);
    if (namHoc) subtitleParts.push(namHoc);
    else if (courseInfo?.Namhoc) subtitleParts.push(courseInfo.Namhoc);
    const subtitle = subtitleParts.join(' \u2022 ');

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-2xl w-[95vw] max-w-7xl h-[92vh] flex flex-col overflow-hidden animate-scale-in">

                    {/* ====== HEADER ====== */}
                    <div className="flex-shrink-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-6 py-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-lg font-bold text-white tracking-tight">PHÒNG THI - LỊCH THI</h1>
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
                            <select value={examType} onChange={(e) => setExamType(Number(e.target.value))} className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm cursor-pointer focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                                <option value={0}>Giữa kỳ</option>
                                <option value={1}>Cuối kỳ L1</option>
                                <option value={2}>Cuối kỳ L2</option>
                            </select>
                        </div>

                        <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

                        {/* Action buttons */}
                        <button onClick={handleCreateRoom} disabled={actionLoading} title="Tạo phòng thi" className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-sky-500 text-white rounded-lg hover:from-blue-700 hover:to-sky-600 disabled:opacity-50 shadow-sm text-sm cursor-pointer transition-all font-medium">
                            <Plus className="w-4 h-4" /><span className="hidden sm:inline">Tạo phòng thi</span>
                        </button>
                        <button onClick={handleDeleteRoom} disabled={actionLoading || !selectedRoom || selectedRoomHasStudents}
                            title={selectedRoomHasStudents ? 'Không thể xóa phòng thi còn sinh viên' : 'Xóa phòng thi'}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg hover:from-red-600 hover:to-rose-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm cursor-pointer transition-all font-medium">
                            <Trash2 className="w-4 h-4" /><span className="hidden sm:inline">Xóa phòng thi</span>
                        </button>
                        <button onClick={handleOpenScheduleModal} disabled={!selectedRoom || !selectedRoomHasStudents}
                            title={!selectedRoomHasStudents ? 'Phòng thi chưa có sinh viên' : 'Lịch coi thi'}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm cursor-pointer transition-all font-medium">
                            <Calendar className="w-4 h-4" /><span className="hidden sm:inline">Lịch coi thi</span>
                        </button>
                        <button onClick={handlePrint} disabled={!selectedRoom || !selectedRoomHasStudents}
                            title={!selectedRoomHasStudents ? 'Phòng thi chưa có sinh viên' : 'In danh sách'}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm cursor-pointer transition-all font-medium">
                            <Printer className="w-4 h-4" /><span className="hidden sm:inline">In danh sách</span>
                        </button>
                        <button onClick={handleExport} disabled={!selectedRoom || !selectedRoomHasStudents}
                            title={!selectedRoomHasStudents ? 'Phòng thi chưa có sinh viên' : 'Xuất danh sách'}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg hover:from-emerald-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm cursor-pointer transition-all font-medium">
                            <FileSpreadsheet className="w-4 h-4" /><span className="hidden sm:inline">Xuất danh sách</span>
                        </button>
                    </div>

                    {/* ====== MAIN CONTENT ====== */}
                    <div className="flex-grow flex flex-col min-h-0 overflow-hidden p-4 gap-3">
                        {/* DS1: Danh sách phòng thi - Resizable */}
                        <Resizable
                            size={{ width: '100%', height: ds1Height }}
                            minHeight={120}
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
                            <SortableDataTable
                                title={`DS1: Danh sách phòng thi (${examRooms.length})`}
                                icon={ClipboardList}
                                columns={roomColumns}
                                data={examRooms}
                                selectedRows={[]}
                                onRowSelect={() => { }}
                                onRowClick={(row) => setSelectedRoom(row.MaPT)}
                                onDoubleClick={handleStartEditRoom}
                                highlightedRowId={selectedRoom}
                                uniqueKeyField="MaPT"
                                showCheckbox={false}
                                loading={loadingRooms}
                                emptyMessage="Chưa có phòng thi. Bấm 'Tạo phòng thi' để bắt đầu."
                                sortable={false}
                                boldRows={true}
                                className="h-full"
                            />
                        </Resizable>

                        {/* DS2 & DS3 Tabs */}
                        <div className="flex-grow flex flex-col min-h-0 overflow-hidden">
                            {/* Tab bar */}
                            <div className="flex-shrink-0 flex border-b border-gray-200/80 dark:border-gray-700/60 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-t-xl px-2 pt-1">
                                <button onClick={() => setActiveTab('ds2')} className={cn("px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 border-b-2 -mb-px whitespace-nowrap cursor-pointer", activeTab === 'ds2' ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20" : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300")}>
                                    DS2: SV đủ điều kiện ({eligibleStudents.length})
                                </button>
                                <button onClick={() => setActiveTab('ds3')} className={cn("px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 border-b-2 -mb-px whitespace-nowrap cursor-pointer", activeTab === 'ds3' ? "border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20" : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300")}>
                                    DS3: SV đã xếp phòng {selectedRoomName !== 'Chưa chọn' ? `▸ ${selectedRoomName}` : ''} ({assignedStudents.length})
                                </button>
                            </div>

                            {/* Tab content */}
                            <div className="flex-grow flex flex-col min-h-0 overflow-auto">
                                {activeTab === 'ds2' && (
                                    <div className="flex flex-col flex-grow min-h-0">
                                        <SortableDataTable
                                            title={`DS2: Sinh viên đủ điều kiện dự thi (${eligibleStudents.length})`}
                                            icon={Users}
                                            columns={studentColumns}
                                            data={eligibleStudents}
                                            selectedRows={selectedEligible}
                                            onRowSelect={setSelectedEligible}
                                            uniqueKeyField="MaSV"
                                            loading={loadingEligible}
                                            emptyMessage="Không có sinh viên đủ điều kiện"
                                            sortable={true}
                                            className="flex-grow"
                                        />
                                        <div className="flex-shrink-0 mt-2">
                                            <button onClick={handleAssignStudents} disabled={actionLoading || selectedEligible.length === 0 || !selectedRoom || selectedRoomHasExamDate}
                                                title={selectedRoomHasExamDate ? 'Không thể thêm SV vào phòng thi đã xếp lịch' : ''}
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20 cursor-pointer transition-all duration-200 font-medium">
                                                <UserPlus className="w-4 h-4" />
                                                <span>Thêm vào {selectedRoomName} ({selectedEligible.length})</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'ds3' && (
                                    <div className="flex flex-col flex-grow min-h-0">
                                        <SortableDataTable
                                            title={`DS3: SV đã xếp phòng: ${selectedRoomName} (${assignedStudents.length})`}
                                            icon={Users}
                                            columns={studentColumns}
                                            data={assignedStudents}
                                            selectedRows={selectedAssigned}
                                            onRowSelect={setSelectedAssigned}
                                            uniqueKeyField="MaSV"
                                            loading={loadingAssigned}
                                            emptyMessage={selectedRoom ? "Chưa có sinh viên trong phòng thi này" : "Chọn một phòng thi để xem"}
                                            sortable={true}
                                            className="flex-grow"
                                        />
                                        <div className="flex-shrink-0 mt-2">
                                            <button onClick={handleUnassignStudents} disabled={actionLoading || selectedAssigned.length === 0 || selectedRoomHasExamDate}
                                                title={selectedRoomHasExamDate ? "Không thể xóa SV khỏi phòng thi đã xếp lịch" : ""}
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl hover:from-orange-600 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-orange-500/20 cursor-pointer transition-all duration-200 font-medium">
                                                <UserMinus className="w-4 h-4" />
                                                <span>Xóa khỏi {selectedRoomName} ({selectedAssigned.length})</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Cập nhật lịch coi thi */}
            {isScheduleModalOpen && selectedRoom && (
                <ExamScheduleModal
                    isOpen={isScheduleModalOpen}
                    onClose={() => setIsScheduleModalOpen(false)}
                    onSave={handleScheduleModalSave}
                    maPT={selectedRoom}
                    examType={examType}
                    roomData={selectedRoomData}
                    maHK={maHK}
                    maHP={maHP}
                />
            )}
        </>
    );
};

export default ExamRoomAndScheduleModal;
