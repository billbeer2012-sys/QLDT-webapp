/*
 * D:\QLDT-app\client\src\pages\AdmissionsPage.jsx
 Cập nhật: 03/04/2026
 * Bổ sung tìm kiếm theo số CCCD.
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import {
    Loader, AlertCircle, Search, Users, Printer, FileDown, ChevronsUpDown, Eye,
    Settings2, GraduationCap, Wallet, UserPlus, Edit, BarChart3, Info,
    CalendarCheck, CalendarX, CheckCircle2, Filter, ArrowUp, ArrowDown, FileText, Trash2,
    ChevronDown, ChevronUp, Menu, Lock
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { cn } from '../lib/utils';
import moment from 'moment';
import useAuthStore from '../store/authStore';
import ApplicantFeeModal from '../features/admissions/ApplicantFeeModal';
import PaginationControls from '../components/ui/PaginationControls';
import ApplicantModal from '../features/admissions/ApplicantModal';
import { generateAdmissionNoticePDF } from '../features/admissions/AdmissionNoticeGenerator';
import { exportToExcel, exportToCSV } from '../lib/excelExporter';
import ConfirmationModal from '../components/ui/ConfirmationModal';
//Bước 1: Bổ sung Import hook
import { usePageLogger } from '../hooks/usePageLogger';


// BỔ SUNG: Cấu hình cho các cột có thể chỉnh sửa
const columnConfigs = {
    Holot: { editor: 'text', updateField: 'Holot' },
    Ten: { editor: 'text', updateField: 'Ten' },
    Dienthoai: { editor: 'text', updateField: 'Dienthoai' },
    NamTN: { editor: 'text', updateField: 'NamTN' },
    Diachi: { editor: 'text', updateField: 'Diachi' },
    Hokhau: { editor: 'text', updateField: 'Hokhau' },
    SoCMND: { editor: 'text', updateField: 'SoCMND' },
    Email: { editor: 'text', updateField: 'Email' },
    Ghichu: { editor: 'text', updateField: 'Ghichu' },
    Gioitinh: { editor: 'checkbox', updateField: 'Gioitinh' },
    Ngaysinh: { editor: 'date', updateField: 'Ngaysinh' },
    NgaycapCMND: { editor: 'date', updateField: 'NgaycapCMND' },
    Dantoc: { editor: 'select', updateField: 'MaDT', lookupKey: 'danToc', valueField: 'MaDT', labelField: 'Dantoc' },
    Tongiao: { editor: 'select', updateField: 'MaTG', lookupKey: 'tonGiao', valueField: 'MaTG', labelField: 'Tongiao' },
    Noisinh: { editor: 'select-simple', updateField: 'Noisinh', lookupKey: 'tinhThanh' },
    NoicapCMND: { editor: 'select-simple', updateField: 'NoicapCMND', lookupKey: 'noiCapCCCD' },
    TrinhdoVH: { editor: 'select-simple', updateField: 'Fld01', lookupKey: 'trinhDoVanHoa' },
};


// --- COMPONENT CON: EditableCell (Bổ sung mới) ---
const EditableCell = ({ applicant, column, onSave, lookups, isLoadingLookups, isLocked }) => {
    const { isAdmin, isTuyensinh } = useAuthStore();
    const [value, setValue] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const config = columnConfigs[column.key];

    useEffect(() => {
        // Lấy giá trị ID (ví dụ: MaDT) thay vì giá trị hiển thị (Dantoc)
        setValue(config?.updateField ? applicant[config.updateField] : applicant[column.key]);
    }, [applicant, column.key, config]);

    const isActuallyEditable = (isAdmin || isTuyensinh) && config && !isLocked;

    const handleDoubleClick = () => {
        if (isActuallyEditable) setIsEditing(true);
    };

    const handleSave = async () => {
        const originalValue = config?.updateField ? applicant[config.updateField] : applicant[column.key];
        if (value == originalValue) {
            setIsEditing(false);
            return;
        }
        setIsSaving(true);
        await onSave(applicant.MaTSXT, config.updateField, value);
        setIsSaving(false);
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSave();
        else if (e.key === 'Escape') {
            setValue(config?.updateField ? applicant[config.updateField] : applicant[column.key]);
            setIsEditing(false);
        }
    };

    const renderEditor = () => {
        const charCount = value ? value.toString().length : 0;
        const calcWidth = Math.max(150, charCount * 8 + 32);

        const commonProps = {
            onBlur: handleSave,
            onKeyDown: handleKeyDown,
            autoFocus: true,
            className: "absolute top-1/2 -translate-y-1/2 left-0 z-50 box-border bg-white dark:bg-gray-700 border-2 border-blue-500 rounded-md px-2 py-1 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-xl",
            style: { minWidth: `${calcWidth}px` }
        };
        switch (config.editor) {
            case 'checkbox': return <input type="checkbox" checked={!!value} onChange={(e) => setValue(e.target.checked)} {...commonProps} />;
            case 'date': return <input type="date" value={value ? moment(value).format('YYYY-MM-DD') : ''} onChange={(e) => setValue(e.target.value)} {...commonProps} />;
            case 'select':
            case 'select-simple':
                if (isLoadingLookups) return <span>Đang tải...</span>;
                // Bổ sung kiểm tra an toàn
                const options = lookups ? (lookups[config.lookupKey] || []) : [];
                return (
                    <select value={value ?? ''} onChange={(e) => setValue(e.target.value === 'null' ? null : e.target.value)} {...commonProps}>
                        <option value="null">-- Chọn --</option>
                        {config.editor === 'select'
                            ? options.map(opt => <option key={opt[config.valueField]} value={opt[config.valueField]}>{opt[config.labelField]}</option>)
                            : options.map(opt => <option key={opt} value={opt}>{opt}</option>)
                        }
                    </select>
                );
            default: return <input type="text" value={value || ''} onChange={(e) => setValue(e.target.value)} {...commonProps} />;
        }
    };

    const renderDisplayValue = () => {
        const initialValue = applicant[column.key];
        // Giữ nguyên logic hiển thị ban đầu của bạn
        if (['Nhaphoc', 'Phanlop', 'Trungtuyen', 'Gioitinh', 'NopOnline'].includes(column.key)) {
            return (initialValue === 1 || initialValue === true) ? <span className="text-blue-600 font-bold">✓</span> : '';
        }
        if (['Ngaysinh', 'NgaycapCMND'].includes(column.key)) {
            return initialValue ? moment(initialValue).format('DD/MM/YYYY') : '';
        }
        return initialValue;
    };

    return (
        <div className="relative w-full h-full">
            {isSaving ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-800/50 rounded-lg">
                    <Loader className="w-4 h-4 animate-spin text-blue-600" />
                </div>
            ) :
                isEditing ? renderEditor() : (
                    <div
                        onDoubleClick={handleDoubleClick}
                        className={cn("w-full h-full truncate min-h-6 flex items-center rounded",
                            isActuallyEditable && `text-${column.align || 'left'}`,
                            isActuallyEditable && "cursor-cell hover:bg-blue-50/60 dark:hover:bg-blue-900/20 transition-colors"
                        )}
                        title={isActuallyEditable ? 'Nhấp đúp để sửa' : ''}
                    >
                        {renderDisplayValue()}
                    </div>
                )}
        </div>
    );
};

// --- KHÔI PHỤC HOOK useDebounce ---
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
}

// --- KHÔI PHỤC COMPONENT PageNavbar ---
const PageNavbar = ({ periods, selectedPeriod, onPeriodChange, searchTerm, onSearchChange, visibleColumns, onVisibilityChange, loading, onOpenApplicantFeeModal, onExportExcel, onExportCSV, onExportReceipts, admissionStatusFilter, onAdmissionStatusFilterChange, onAddNew, onEdit, canPerformActions, isEditDisabled, onPrintAdmissionNotice, isAdmissionNoticeDisabled, onDelete, isDeleteDisabled, selectedApplicant, isSearchOpen, setIsSearchOpen }) => {
    const [isColumnMenuOpen, setIsColumnMenuOpen] = useState(false);
    const { isAdmin, isKetoan, isLoggedIn, isTuyensinh } = useAuthStore();

    const controlBaseClass = "h-10 px-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl dark:bg-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200";
    const buttonBaseClass = "h-10 flex items-center gap-2 px-4 text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm";

    const selectedPeriodObj = React.useMemo(() => periods.find(p => p.MaDXT === selectedPeriod), [periods, selectedPeriod]);
    const visiblePeriods = React.useMemo(() => periods.filter(p => p.Hidden !== 1 && p.Hidden !== true), [periods]);
    const isLocked = selectedPeriodObj?.Lock === 1 || selectedPeriodObj?.Lock === true;

    const isFeeCollectionDisabled = useMemo(() => {
        if (!selectedApplicant) return true;
        if (!isAdmin && !isKetoan) return true;
        if (selectedApplicant.Phanlop === 1) return true;
        if (isLocked) return true;
        return false;
    }, [isAdmin, isKetoan, selectedApplicant, isLocked]);

    const canViewReceipts = isLoggedIn;
    const canExport = isLoggedIn;
    const canPrintNotice = isAdmin || isTuyensinh;

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-y-3 gap-x-4 w-full">
            {/* Dòng 1: Combobox đợt tuyển sinh + Desktop search */}
            <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
                <div className="flex items-center gap-2 flex-shrink-0">
                    <Info className="w-5 h-5 text-indigo-500 hidden md:block" />
                    <select value={selectedPeriod} onChange={onPeriodChange} disabled={loading.periods} className={controlBaseClass}>
                        {loading.periods ? <option>Đang tải...</option> : visiblePeriods.map(p => <option key={p.MaDXT} value={p.MaDXT}>{`${p.DotXT} - ${p.Ghichu}`}</option>)}
                    </select>
                    {isLocked && <Lock className="w-5 h-5 text-red-500 ml-1" title="Đợt xét tuyển đã khóa" />}
                </div>
                {/* Desktop search - always visible */}
                <div className="hidden md:block relative flex-grow min-w-[250px] group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input type="text" placeholder="Tìm theo mã TS, họ tên..." value={searchTerm} onChange={onSearchChange} className={`w-full pl-10 pr-4 ${controlBaseClass}`} />
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 md:gap-3 flex-wrap md:flex-nowrap">
                {/* Mobile search icon toggle */}
                <div className="md:hidden flex items-center gap-2 flex-grow">
                    {isSearchOpen ? (
                        <div className="relative flex-grow">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Tìm theo mã TS, họ tên..." value={searchTerm} onChange={onSearchChange} autoFocus onBlur={() => { if (!searchTerm) setIsSearchOpen(false); }} className={`w-full pl-10 pr-4 ${controlBaseClass}`} />
                        </div>
                    ) : (
                        <button onClick={() => setIsSearchOpen(true)} className={`flex items-center justify-center h-10 w-10 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all`}>
                            <Search className="w-4 h-4 text-gray-500" />
                        </button>
                    )}
                </div>

                {/* === MOBILE: Dropdown "Thao tác" gộp === */}
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger disabled={!isLoggedIn} className={`${buttonBaseClass} md:hidden bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed`}>
                        <Menu className="w-4 h-4" /> Thao tác
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content align="end" className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-64 z-30 animate-fade-in max-h-[70vh] overflow-y-auto">
                            <DropdownMenu.Label className="px-3 py-1.5 font-semibold text-xs uppercase text-gray-500">Thí sinh</DropdownMenu.Label>
                            <DropdownMenu.Item onSelect={onAddNew} disabled={!canPerformActions || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><UserPlus className="w-4 h-4 text-blue-500" /> Nhận hồ sơ mới</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onEdit} disabled={isEditDisabled || !canPerformActions} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><Edit className="w-4 h-4 text-amber-500" /> Cập nhật hồ sơ</DropdownMenu.Item>
                            {isAdmin && (
                                <DropdownMenu.Item onSelect={onDelete} disabled={isDeleteDisabled || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">
                                    <Trash2 className="w-4 h-4" /> Xóa thí sinh
                                </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Item onSelect={onPrintAdmissionNotice} disabled={isAdmissionNoticeDisabled || !canPrintNotice || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">
                                <FileText className="w-4 h-4 text-emerald-500" /> Giấy báo trúng tuyển
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="h-[1px] bg-gray-200 dark:bg-gray-700 my-1" />
                            <DropdownMenu.Label className="px-3 py-1.5 font-semibold text-xs uppercase text-gray-500">Khoản thu</DropdownMenu.Label>
                            <DropdownMenu.Item onSelect={onOpenApplicantFeeModal} disabled={isFeeCollectionDisabled || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><Wallet className="w-4 h-4 text-orange-500" /> Lập phiếu thu</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onExportReceipts} disabled={!canViewReceipts} className="px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><FileDown className="w-4 h-4 text-orange-500" /> Xuất Danh sách thu</DropdownMenu.Item>
                            <DropdownMenu.Separator className="h-[1px] bg-gray-200 dark:bg-gray-700 my-1" />
                            <DropdownMenu.Label className="px-3 py-1.5 font-semibold text-xs uppercase text-gray-500">Bộ lọc & Xuất file</DropdownMenu.Label>
                            <DropdownMenu.CheckboxItem checked={admissionStatusFilter.yes} onCheckedChange={() => onAdmissionStatusFilterChange('yes')} onSelect={(e) => e.preventDefault()} className="px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 focus:outline-none transition-colors">
                                <DropdownMenu.ItemIndicator><CheckCircle2 className="w-4 h-4 text-green-500" /></DropdownMenu.ItemIndicator>
                                <span className="ml-6">Đã trúng tuyển</span>
                            </DropdownMenu.CheckboxItem>
                            <DropdownMenu.CheckboxItem checked={admissionStatusFilter.no} onCheckedChange={() => onAdmissionStatusFilterChange('no')} onSelect={(e) => e.preventDefault()} className="px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 focus:outline-none transition-colors">
                                <DropdownMenu.ItemIndicator><CheckCircle2 className="w-4 h-4 text-green-500" /></DropdownMenu.ItemIndicator>
                                <span className="ml-6">Chưa trúng tuyển</span>
                            </DropdownMenu.CheckboxItem>
                            <DropdownMenu.Separator className="h-[1px] bg-gray-200 dark:bg-gray-700 my-1" />
                            <DropdownMenu.Item onSelect={onExportExcel} disabled={!canExport} className="px-3 py-2.5 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">Xuất Excel (.xlsx)</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onExportCSV} disabled={!canExport} className="px-3 py-2.5 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">Xuất CSV (.csv)</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                {/* === DESKTOP: Giữ nguyên layout hiện tại === */}
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger disabled={!isLoggedIn} className={`${buttonBaseClass} hidden md:flex bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed`}>
                        Thí sinh <ChevronsUpDown className="w-4 h-4" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-56 z-30 animate-fade-in">
                            <DropdownMenu.Item onSelect={onAddNew} disabled={!canPerformActions || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><UserPlus className="w-4 h-4 text-blue-500" /> Nhận hồ sơ mới</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onEdit} disabled={isEditDisabled || !canPerformActions} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><Edit className="w-4 h-4 text-amber-500" /> Cập nhật hồ sơ</DropdownMenu.Item>
                            {isAdmin && (
                                <DropdownMenu.Item onSelect={onDelete} disabled={isDeleteDisabled || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">
                                    <Trash2 className="w-4 h-4" /> Xóa thí sinh
                                </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Separator className="h-[1px] bg-gray-200 dark:bg-gray-700 my-1" />
                            <DropdownMenu.Item onSelect={onPrintAdmissionNotice} disabled={isAdmissionNoticeDisabled || !canPrintNotice || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors">
                                <FileText className="w-4 h-4 text-emerald-500" /> Giấy báo trúng tuyển
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                <DropdownMenu.Root>
                    <DropdownMenu.Trigger className={`${buttonBaseClass} hidden md:flex bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600`}>Khoản thu <ChevronsUpDown className="w-4 h-4" /></DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-56 z-30 animate-fade-in">
                            <DropdownMenu.Item onSelect={onOpenApplicantFeeModal} disabled={isFeeCollectionDisabled || isLocked} className="px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><Wallet className="w-4 h-4 text-orange-500" /> Lập phiếu thu</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onExportReceipts} disabled={!canViewReceipts} className="px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed transition-colors"><FileDown className="w-4 h-4 text-orange-500" /> Xuất Danh sách thu</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                <DropdownMenu.Root>
                    <DropdownMenu.Trigger className={`${buttonBaseClass} hidden md:flex bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600`}>
                        <Filter className="w-4 h-4" /> Trúng tuyển <ChevronsUpDown className="w-4 h-4" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-56 z-30 animate-fade-in">
                            <DropdownMenu.CheckboxItem checked={admissionStatusFilter.yes} onCheckedChange={() => onAdmissionStatusFilterChange('yes')} onSelect={(e) => e.preventDefault()} className="px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 focus:outline-none transition-colors">
                                <DropdownMenu.ItemIndicator><CheckCircle2 className="w-4 h-4 text-green-500" /></DropdownMenu.ItemIndicator>
                                <span className="ml-6">Đã trúng tuyển</span>
                            </DropdownMenu.CheckboxItem>
                            <DropdownMenu.CheckboxItem checked={admissionStatusFilter.no} onCheckedChange={() => onAdmissionStatusFilterChange('no')} onSelect={(e) => e.preventDefault()} className="px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 focus:outline-none transition-colors">
                                <DropdownMenu.ItemIndicator><CheckCircle2 className="w-4 h-4 text-green-500" /></DropdownMenu.ItemIndicator>
                                <span className="ml-6">Chưa trúng tuyển</span>
                            </DropdownMenu.CheckboxItem>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                <DropdownMenu.Root>
                    <DropdownMenu.Trigger disabled={!canExport} className={`${buttonBaseClass} hidden md:flex bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed`}>
                        <FileDown className="w-4 h-4" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content align="end" className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-56 z-30 animate-fade-in">
                            <DropdownMenu.Item onSelect={onExportExcel} className="px-3 py-2.5 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 transition-colors">Xuất Excel (.xlsx)</DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={onExportCSV} className="px-3 py-2.5 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 transition-colors">Xuất CSV (.csv)</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                {/* Nút Settings - giữ riêng */}
                <DropdownMenu.Root open={isColumnMenuOpen} onOpenChange={setIsColumnMenuOpen}>
                    <DropdownMenu.Trigger asChild>
                        <button className={`${buttonBaseClass} bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600`}>
                            <Settings2 className="w-4 h-4" />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content align="end" className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-2 border border-gray-200 dark:border-gray-700 w-64 max-h-96 overflow-y-auto z-30 animate-fade-in">
                            <DropdownMenu.Label className="px-3 py-2 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">Hiển thị cột</DropdownMenu.Label>
                            {ALL_COLUMNS.map(col => (
                                <DropdownMenu.CheckboxItem key={col.key} checked={visibleColumns[col.key]} onCheckedChange={() => onVisibilityChange(col.key)} onSelect={(e) => e.preventDefault()} className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 focus:outline-none transition-colors">
                                    <DropdownMenu.ItemIndicator><Eye className="w-4 h-4 text-blue-500" /></DropdownMenu.ItemIndicator>
                                    <span className="ml-6">{col.label}</span>
                                </DropdownMenu.CheckboxItem>
                            ))}
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </div>
        </div>
    );
};

// --- KHÔI PHỤC CẤU TRÚC CỘT GỐC ---
const ALL_COLUMNS = [
    { key: 'NopOnline', label: 'ONL', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Trungtuyen', label: 'TrT', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Maso', label: 'Mã TS', defaultVisible: true, align: 'center', sortable: true },
    { key: 'Holot', label: 'Họ lót', defaultVisible: true, align: 'left', sortable: true },
    { key: 'Ten', label: 'Tên', defaultVisible: true, align: 'left', sortable: true },
    { key: 'Gioitinh', label: 'Nữ', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Ngaysinh', label: 'Ngày sinh', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Noisinh', label: 'Nơi sinh', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Khuvuc', label: 'Khu vực', defaultVisible: false, align: 'left', sortable: false },
    { key: 'DTCS', label: 'ĐT chính sách', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Dienthoai', label: 'Số điện thoại', defaultVisible: true, align: 'left', sortable: false },
    { key: 'TrinhdoVH', label: 'Trình độ VH', defaultVisible: false, align: 'left', sortable: false },
    { key: 'NamTN', label: 'Năm TN', defaultVisible: false, align: 'left', sortable: false },
    { key: 'TruongTHPT', label: 'Trường PT', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Dantoc', label: 'Dân tộc', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Tongiao', label: 'Tôn giáo', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Diachi', label: 'Địa chỉ cư trú', defaultVisible: true, align: 'left', sortable: false },
    { key: 'Hokhau', label: 'Hộ khẩu thường trú', defaultVisible: false, align: 'left', sortable: false },
    { key: 'SoCMND', label: 'Số CCCD', defaultVisible: false, align: 'left', sortable: false },
    { key: 'NgaycapCMND', label: 'Ngày cấp CC', defaultVisible: false, align: 'center', sortable: false },
    { key: 'NoicapCMND', label: 'Nơi cấp CC', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Email', label: 'Email', defaultVisible: false, align: 'left', sortable: false },
    { key: 'Ghichu', label: 'Ghi chú', defaultVisible: false, align: 'left', sortable: false },
    { key: 'NV1', label: 'Nguyện vọng 1', defaultVisible: true, align: 'left', sortable: true },
    { key: 'NV2', label: 'Nguyện vọng 2', defaultVisible: false, align: 'left', sortable: true },
    { key: 'NV3', label: 'Nguyện vọng 3', defaultVisible: false, align: 'left', sortable: true },
    { key: 'DiemUT', label: 'Điểm UT', defaultVisible: true, align: 'center', sortable: false },
    { key: 'TongDXT', label: 'Điểm XT', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Tennganh', label: 'Nghề trúng tuyển', defaultVisible: true, align: 'left', sortable: true },
    { key: 'QuyetdinhTrungTuyen', label: 'QĐ trúng tuyển', defaultVisible: false, align: 'center', sortable: false },
    { key: 'Nhaphoc', label: 'Nhập học', defaultVisible: true, align: 'center', sortable: false },
    { key: 'Phanlop', label: 'Phân lớp', defaultVisible: true, align: 'center', sortable: false },
];

const MOBILE_ESSENTIAL_KEYS = ['Trungtuyen', 'Maso', 'Holot', 'Ten'];

// --- HÀM RENDER CELL CONTENT (dùng chung) ---
const renderCellContentAdm = (s, col) => {
    if (col.key === 'QuyetdinhTrungTuyen') return s.SoQuyetdinh ? `${s.SoQuyetdinh}, ${moment(s.NgaykyQuyetdinh).format('DD/MM/YYYY')}` : '';
    if (['Nhaphoc', 'Phanlop', 'Trungtuyen', 'Gioitinh', 'NopOnline'].includes(col.key)) return (s[col.key] === 1 || s[col.key] === true) ? <span className="text-blue-600 font-bold">✓</span> : '';
    if (['Ngaysinh', 'NgaycapCMND'].includes(col.key)) return s[col.key] ? moment(s[col.key]).format('DD/MM/YYYY') : '';
    if (['DiemUT', 'TongDXT'].includes(col.key) && typeof s[col.key] === 'number') return s[col.key].toFixed(2);
    return s[col.key];
};

// --- COMPONENT CHÍNH ---
const AdmissionsPage = () => {
    //Bước 2: Gọi ghi log
    // Tên '...' sẽ được ghi vào cột 'Cuaso'
    usePageLogger('Danh sách thí sinh');

    const { user, isAdmin, isTuyensinh } = useAuthStore();
    const [periods, setPeriods] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [selectedApplicantId, setSelectedApplicantId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [sortConfig, setSortConfig] = useState({ key: 'Maso', direction: 'asc' });
    const [loading, setLoading] = useState({ periods: true, data: false, lookups: true }); // Bổ sung lookups
    const [error, setError] = useState('');
    const [pageSize, setPageSize] = useState(50);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalApplicants, setTotalApplicants] = useState(0);
    const [visibleColumns, setVisibleColumns] = useState(ALL_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: col.defaultVisible }), {}));
    const [admissionStatusFilter, setAdmissionStatusFilter] = useState({ yes: true, no: true });
    const [isApplicantFeeModalOpen, setIsApplicantFeeModalOpen] = useState(false);
    const [isApplicantModalOpen, setIsApplicantModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [expandedRows, setExpandedRows] = useState(new Set());
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // BỔ SUNG: State cho dữ liệu combobox
    const [lookups, setLookups] = useState(null);

    const canPerformActions = isAdmin || isTuyensinh;

    useEffect(() => {
        setLoading(prev => ({ ...prev, periods: true }));
        axiosInstance.get('/admissions/periods')
            .then(res => {
                setPeriods(res.data);
                if (res.data.length > 0) setSelectedPeriod(res.data[0].MaDXT);
            })
            .catch(() => toast.error('Lỗi khi tải danh sách đợt tuyển sinh.'))
            .finally(() => setLoading(prev => ({ ...prev, periods: false })));

        // BỔ SUNG: Tải dữ liệu lookups
        setLoading(prev => ({ ...prev, lookups: true }));
        axiosInstance.get('/admissions/lookups-admissions')
            .then(res => setLookups(res.data))
            .catch(() => toast.error("Lỗi khi tải dữ liệu cho các bộ lọc."))
            .finally(() => setLoading(prev => ({ ...prev, lookups: false })));
    }, []);

    const fetchData = useCallback((page = 1) => {
        if (!selectedPeriod) return;
        setLoading(prev => ({ ...prev, data: true }));
        setError('');
        const params = {
            maDXT: selectedPeriod,
            page,
            pageSize,
            searchTerm: debouncedSearchTerm,
            trungTuyenYes: admissionStatusFilter.yes,
            trungTuyenNo: admissionStatusFilter.no,
            sortKey: sortConfig.key,
            sortDirection: sortConfig.direction,
        };
        axiosInstance.get('/admissions/applicants', { params })
            .then(res => {
                setApplicants(res.data.applicants);
                setTotalApplicants(res.data.total);
                setCurrentPage(page);
                setSelectedApplicantId(null);
            })
            .catch(err => setError(err.response?.data?.message || "Lỗi khi tải dữ liệu tuyển sinh."))
            .finally(() => setLoading(prev => ({ ...prev, data: false })));
    }, [selectedPeriod, debouncedSearchTerm, admissionStatusFilter, pageSize, sortConfig]);

    useEffect(() => {
        if (selectedPeriod) {
            fetchData(1);
        }
    }, [selectedPeriod, debouncedSearchTerm, admissionStatusFilter, pageSize, sortConfig, fetchData]);


    const handleSort = (key) => {
        if (!key) return;
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const totalPages = pageSize === 5000 ? 1 : Math.ceil(totalApplicants / pageSize);

    const handleVisibilityChange = (key) => {
        setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleAdmissionStatusFilterChange = (key) => {
        setAdmissionStatusFilter(prev => {
            const newFilter = { ...prev, [key]: !prev[key] };
            if (!newFilter.yes && !newFilter.no) {
                return prev;
            }
            return newFilter;
        });
    };

    const handlePeriodChange = (e) => {
        setSelectedPeriod(e.target.value);
        setSearchTerm('');
    };

    const handlePageSizeChange = (e) => {
        const val = e.target.value;
        setPageSize(val === 'all' ? 5000 : Number(val));
    };

    const handleOpenApplicantFeeModal = () => {
        // setTimeout: workaround Radix DropdownMenu → Dialog pointer-events conflict
        setTimeout(() => setIsApplicantFeeModalOpen(true), 0);
    };

    const handleAddNew = () => {
        setModalMode('add');
        setSelectedApplicantId(null); // Đảm bảo không có thí sinh nào được chọn
        // setTimeout: workaround Radix DropdownMenu → Dialog pointer-events conflict
        setTimeout(() => setIsApplicantModalOpen(true), 0);
    };

    const handleEdit = () => {
        if (!selectedApplicantId) {
            toast.error("Vui lòng chọn một thí sinh để cập nhật.");
            return;
        }
        setModalMode('edit');
        // setTimeout: workaround Radix DropdownMenu → Dialog pointer-events conflict
        setTimeout(() => setIsApplicantModalOpen(true), 0);
    };

    const handleSaveSuccess = () => {
        setIsApplicantModalOpen(false);
        fetchData(currentPage);
    };

    const selectedApplicant = useMemo(() =>
        applicants.find(a => a.MaTSXT === selectedApplicantId),
        [applicants, selectedApplicantId]
    );

    const isAdmissionNoticeDisabled = !selectedApplicant || selectedApplicant.Trungtuyen !== 1;
    const isEditDisabled = !selectedApplicant || (selectedApplicant.Phanlop === 1 && !isAdmin);
    const isDeleteDisabled = !isAdmin || !selectedApplicant || selectedApplicant.Trungtuyen === 1;

    const handleDelete = () => {
        if (isDeleteDisabled) {
            toast.error("Chỉ Admin có thể xóa thí sinh chưa trúng tuyển.");
            return;
        }
        // setTimeout: workaround Radix DropdownMenu → Dialog pointer-events conflict
        setTimeout(() => setIsDeleteConfirmOpen(true), 0);
    };

    const handleConfirmDelete = async () => {
        if (isDeleteDisabled) return;
        const promise = axiosInstance.delete(`/admissions/applicant/${selectedApplicantId}`);
        toast.promise(promise, {
            loading: 'Đang xóa thí sinh...',
            success: (res) => {
                fetchData(currentPage);
                return res.data.message;
            },
            error: (err) => {
                return err.response?.data?.message || "Xóa thất bại.";
            }
        });
        setIsDeleteConfirmOpen(false);
    };

    const handlePrintAdmissionNotice = async () => {
        if (isAdmissionNoticeDisabled) {
            toast.error("Vui lòng chọn một thí sinh đã trúng tuyển.");
            return;
        }

        const pdfWindow = window.open('', '_blank');
        if (!pdfWindow) {
            toast.error("Vui lòng cho phép pop-up để xem phiếu.");
            return;
        }
        pdfWindow.document.write('<html><head><title>Đang tạo giấy báo...</title></head><body><p>Vui lòng chờ trong khi giấy báo đang được tạo...</p></body></html>');

        try {
            const reportData = {
                applicant: selectedApplicant,
                period: selectedPeriodInfo,
            };

            const pdfBlob = generateAdmissionNoticePDF(reportData, user);

            if (pdfBlob) {
                const pdfUrl = URL.createObjectURL(pdfBlob);
                pdfWindow.location.href = pdfUrl;

                const logPayload = {
                    Cuaso: "DS thí sinh",
                    Congviec: "Giấy báo trúng tuyển",
                    Ghichu: `In giấy báo TT: ${selectedApplicant.Maso} - ${selectedApplicant.Holot} ${selectedApplicant.Ten}`
                };
                axiosInstance.post('/log-action', logPayload).catch(err => {
                    console.error("Ghi log thất bại:", err);
                });

            } else {
                pdfWindow.close();
            }
        } catch (err) {
            toast.error("Lỗi khi tạo giấy báo nhập học.");
            if (pdfWindow) pdfWindow.close();
        }
    };


    const selectedPeriodInfo = useMemo(() =>
        periods.find(p => p.MaDXT === selectedPeriod),
        [selectedPeriod, periods]
    );

    const isPeriodLocked = selectedPeriodInfo?.Lock === 1 || selectedPeriodInfo?.Lock === true;
    const visibleColumnsList = useMemo(() =>
        ALL_COLUMNS.filter(col => visibleColumns[col.key]),
        [visibleColumns]
    );

    const prepareExportData = (allApplicants) => {
        return allApplicants.map((applicant, index) => {
            const row = {};
            const columnsToExport = ALL_COLUMNS.filter(col => visibleColumns[col.key]);

            columnsToExport.forEach(col => {
                const key = col.key;
                const label = col.label;
                let value = applicant[key];

                if (['Ngaysinh', 'NgaycapCMND'].includes(key)) {
                    value = value ? new Date(moment(value).tz('Asia/Ho_Chi_Minh').format()) : null;
                } else if (['Nhaphoc', 'Phanlop', 'Trungtuyen', 'Gioitinh', 'NopOnline'].includes(key)) {
                    value = (value === 1 || value === true) ? '✓' : '';
                } else if (key === 'QuyetdinhTrungTuyen') {
                    value = applicant.SoQuyetdinh ? `${applicant.SoQuyetdinh}, ${moment(applicant.NgaykyQuyetdinh).format('DD/MM/YYYY')}` : '';
                } else if (value === null || value === undefined) {
                    value = '';
                }
                row[label] = value;
            });

            return { 'STT': index + 1, ...row };
        });
    };

    const handleExportExcel = async () => {
        const toastId = toast.loading('Đang chuẩn bị dữ liệu Excel, vui lòng chờ...');
        try {
            const params = {
                maDXT: selectedPeriod,
                searchTerm,
                trungTuyenYes: admissionStatusFilter.yes,
                trungTuyenNo: admissionStatusFilter.no,
                sortKey: sortConfig.key,
                sortDirection: sortConfig.direction
            };

            const response = await axiosInstance.get('/admissions/export', { params });
            const allApplicants = response.data;

            if (allApplicants.length === 0) {
                toast.error("Không có dữ liệu để xuất.", { id: toastId });
                return;
            }

            const dataToExport = prepareExportData(allApplicants);
            const columnConfig = {
                'STT': { align: 'center' },
                'TT': { align: 'center' },
                'Mã TS': { align: 'center', type: 's' },
                'Nữ': { align: 'center' },
                'Ngày sinh': { align: 'center', format: 'dd/mm/yyyy' },
                'Ngày cấp CC': { align: 'center', format: 'dd/mm/yyyy' },
                'Điểm UT': { align: 'center', format: '0.00' },
                'Điểm XT': { align: 'center', format: '0.00' },
                'Số điện thoại': { type: 's' },
                'Số CCCD': { type: 's' },
            };

            const statsResponse = await axiosInstance.get('/admissions/stats', { params: { maDXT: selectedPeriod } });
            const statsDataForExport = statsResponse.data ? [
                { label: 'THỐNG KÊ CHI TIẾT', value: '' },
                { label: 'Trình độ:', value: statsResponse.data.details.Ghichu },
                { label: 'Ngày kết thúc:', value: moment(statsResponse.data.details.Ngayketthuc).format('DD/MM/YYYY') },
                { label: 'Ngày xét tuyển:', value: moment(statsResponse.data.details.NgayXettuyen).format('DD/MM/YYYY') },
                {},
                { label: 'Tổng thí sinh:', value: statsResponse.data.general.TotalApplicants },
                { label: 'Trúng tuyển:', value: statsResponse.data.general.TotalSuccessful },
                {},
                { label: 'Thống kê trúng tuyển theo nghề:', value: '' },
                ...statsResponse.data.byMajor.map(major => ({ label: `  ${major.Tennganh}:`, value: major.SuccessfulCount }))
            ] : [];

            const filename = `DanhSachTS_${selectedPeriodInfo?.DotXT || 'DotTS'}_${moment().format('DD-MM-YYYY')}`;
            exportToExcel({
                data: dataToExport,
                filename: filename,
                columnConfig: columnConfig,
                mainTitle: "DANH SÁCH THÍ SINH",
                subTitle: `Đợt tuyển sinh: ${selectedPeriodInfo?.DotXT || ''}`,
                statsData: statsDataForExport
            });
            toast.dismiss(toastId);
            toast.success("Đã tải xuống file Excel!");

        } catch (err) {
            toast.error('Lỗi khi xuất dữ liệu Excel. Vui lòng thử lại.', { id: toastId });
        }
    };

    const handleExportCSV = async () => {
        const toastId = toast.loading('Đang chuẩn bị dữ liệu CSV, vui lòng chờ...');
        try {
            const params = {
                maDXT: selectedPeriod,
                searchTerm,
                trungTuyenYes: admissionStatusFilter.yes,
                trungTuyenNo: admissionStatusFilter.no,
                sortKey: sortConfig.key,
                sortDirection: sortConfig.direction
            };
            const response = await axiosInstance.get('/admissions/export', { params });
            const allApplicants = response.data;

            if (allApplicants.length === 0) {
                toast.error("Không có dữ liệu để xuất.", { id: toastId });
                return;
            }

            const dataToExport = prepareExportData(allApplicants);
            const filename = `DanhSachTS_${selectedPeriodInfo?.DotXT || 'DotTS'}_${moment().format('DD-MM-YYYY')}`;
            exportToCSV({ data: dataToExport, filename });
            toast.dismiss(toastId);
            toast.success("Đã tải xuống file CSV!");
        } catch (err) {
            toast.error('Lỗi khi xuất dữ liệu CSV. Vui lòng thử lại.', { id: toastId });
        }
    };

    const handleExportReceipts = async () => {
        const toastId = toast.loading('Đang chuẩn bị dữ liệu thu...');
        try {
            const res = await axiosInstance.get('/admissions/receipts-summary', { params: { maDXT: selectedPeriod } });
            const { data, feeTypes } = res.data;
            if (data.length === 0) {
                toast.error("Không có dữ liệu thu để xuất.", { id: toastId });
                return;
            }

            const columnConfig = {
                'STT': { align: 'center' },
                'Mã TS': { align: 'center', type: 's' },
                'Trúng tuyển': { align: 'center' },
                'Phân lớp': { align: 'center' },
                'Họ lót': { align: 'left' },
                'Tên': { align: 'left' },
                'Nghề trúng tuyển': { align: 'left' },
            };
            feeTypes.forEach(fee => {
                columnConfig[fee] = { align: 'right', format: '#,##0' };
            });

            const dataToExport = data.map((row, index) => {
                const newRow = {
                    'STT': index + 1,
                    'Mã TS': row.Maso,
                    'Họ lót': row.Holot,
                    'Tên': row.Ten,
                    'Trúng tuyển': row.Trungtuyen === 1 ? '✓' : '',
                    'Nghề trúng tuyển': row.Tennganh || '',
                    'Phân lớp': row.Phanlop === 1 ? '✓' : ''
                };
                feeTypes.forEach(fee => {
                    newRow[fee] = row[fee] || 0;
                });
                return newRow;
            });

            const filename = `DanhSachThuPhi_${selectedPeriodInfo?.DotXT || 'DotTS'}_${moment().format('DD-MM-YYYY')}`;
            exportToExcel({
                data: dataToExport,
                filename: filename,
                columnConfig: columnConfig,
                mainTitle: "DANH SÁCH THU PHÍ THÍ SINH",
                subTitle: `Đợt tuyển sinh: ${selectedPeriodInfo?.DotXT || ''}`
            });
            toast.dismiss(toastId);
        } catch (err) {
            toast.error("Lỗi khi xuất danh sách thu.", { id: toastId });
        }
    };

    // BỔ SUNG & CẬP NHẬT: Tích hợp logic ghi log
    const handleUpdateApplicantField = async (maTSXT, field, value) => {
        const applicantInfo = applicants.find(s => s.MaTSXT === maTSXT);
        if (!applicantInfo) return;

        if (field === 'SoCMND' && value) {
            try {
                const res = await axiosInstance.get('/admissions/check-cccd', {
                    params: { cccd: value, maDXT: selectedPeriod, mode: 'edit', applicantId: maTSXT }
                });
                if (res.data.isDuplicate) {
                    toast.error("Thí sinh này đã có trong danh sách tuyển sinh. Cập nhật bị hủy!");
                    return;
                }
            } catch (error) {
                console.error("Lỗi khi kiểm tra CCCD:", error);
            }
        }

        const originalApplicant = { ...applicantInfo };
        const columnKey = ALL_COLUMNS.find(c => columnConfigs[c.key]?.updateField === field)?.key;
        const config = columnKey ? columnConfigs[columnKey] : null;

        // --- BỔ SUNG GHI LOG: Chuẩn bị dữ liệu ---
        const columnLabel = ALL_COLUMNS.find(c => c.key === columnKey)?.label || field;
        const originalRawValue = applicantInfo[field];

        // Hàm helper để lấy giá trị hiển thị
        const getDisplayValue = (rawValue, lookupConfig, lookupData) => {
            if (rawValue === null || rawValue === undefined || rawValue === '') return 'rỗng';
            if (lookupConfig) {
                if (lookupConfig.editor === 'checkbox') return rawValue ? '✓' : 'trống';
                if (lookupConfig.editor === 'date') return moment(rawValue).format('DD/MM/YYYY');
                const options = lookupData ? (lookupData[lookupConfig.lookupKey] || []) : [];
                if (lookupConfig.editor === 'select') {
                    return options.find(opt => opt[lookupConfig.valueField] == rawValue)?.[lookupConfig.labelField] || rawValue;
                }
                // select-simple
                return rawValue;
            }
            return rawValue;
        };

        const oldDisplayValue = getDisplayValue(originalRawValue, config, lookups);
        const newDisplayValue = getDisplayValue(value, config, lookups);

        const logPayload = {
            columnLabel,
            oldDisplayValue: `"${oldDisplayValue}"`,
            newDisplayValue: `"${newDisplayValue}"`,
        };
        // --- Kết thúc chuẩn bị dữ liệu log ---

        let updatedDisplayFields = {};
        if (config?.editor === 'select' && lookups) {
            const lookupArray = lookups[config.lookupKey] || [];
            const label = lookupArray.find(opt => opt[config.valueField] == value)?.[config.labelField];
            updatedDisplayFields[columnKey] = label;
        } else if (config?.editor === 'select-simple') {
            updatedDisplayFields[columnKey] = value;
        }

        setApplicants(prev => prev.map(app => app.MaTSXT === maTSXT ? { ...app, [field]: value, ...updatedDisplayFields } : app));

        try {
            // Gửi `logPayload` lên server
            await axiosInstance.patch(`/admissions/applicant/${maTSXT}/update-field`, { field, value, logPayload });
            toast.success(`Đã cập nhật ${columnLabel}!`);
        } catch (error) {
            setApplicants(prev => prev.map(app => app.MaTSXT === maTSXT ? originalApplicant : app));
            toast.error(error.response?.data?.message || 'Cập nhật thất bại.');
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-116px)] bg-gray-100 dark:bg-gray-900">
            {/* Premium Page Header */}
            <div className="px-4 sm:px-6 pt-4 sm:pt-6 pb-4 flex-shrink-0 hidden md:block">
                <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10">
                        DANH SÁCH TUYỂN SINH
                    </h1>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 px-4 sm:px-6 pb-4 sm:pb-6">
                <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <PageNavbar
                            periods={periods} selectedPeriod={selectedPeriod} onPeriodChange={handlePeriodChange}
                            searchTerm={searchTerm} onSearchChange={e => setSearchTerm(e.target.value)}
                            visibleColumns={visibleColumns} onVisibilityChange={handleVisibilityChange} loading={loading}
                            onOpenApplicantFeeModal={handleOpenApplicantFeeModal} onExportExcel={handleExportExcel}
                            onExportCSV={handleExportCSV} onExportReceipts={handleExportReceipts}
                            admissionStatusFilter={admissionStatusFilter} onAdmissionStatusFilterChange={handleAdmissionStatusFilterChange}
                            onAddNew={handleAddNew} onEdit={handleEdit} canPerformActions={canPerformActions}
                            isEditDisabled={isEditDisabled} onPrintAdmissionNotice={handlePrintAdmissionNotice}
                            isAdmissionNoticeDisabled={isAdmissionNoticeDisabled} onDelete={handleDelete}
                            isDeleteDisabled={isDeleteDisabled} selectedApplicant={selectedApplicant}
                            isSearchOpen={isSearchOpen} setIsSearchOpen={setIsSearchOpen}
                        />
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 bg-gray-50/50 dark:bg-gray-800/50">
                        <span>
                            {pageSize === 5000
                                ? <>Tất cả thí sinh <strong className="text-blue-600 dark:text-blue-400">{totalApplicants}</strong> thí sinh</>
                                : <>Hiển thị {applicants.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} - {Math.min(currentPage * pageSize, totalApplicants)} / <strong className="text-blue-600 dark:text-blue-400">{totalApplicants}</strong> ts</>
                            }
                        </span>
                        <div className="flex items-center gap-2">
                            <label htmlFor="pageSizeSelect" className="text-xs">Số dòng:</label>
                            <select id="pageSizeSelect" value={pageSize === 5000 ? 'all' : pageSize} onChange={handlePageSizeChange} className="h-7 px-2 border border-gray-300 rounded-lg dark:bg-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm">
                                <option value={15}>15</option><option value={30}>30</option><option value={50}>50</option><option value={100}>100</option><option value="all">Tất cả</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex-grow min-h-0 overflow-auto">
                        {loading.data ? (
                            <div className="flex flex-col items-center justify-center h-full">
                                <Loader className="w-10 h-10 animate-spin text-blue-600 mb-2" />
                                <span className="text-sm text-gray-500">Đang tải dữ liệu...</span>
                            </div>
                        ) :
                            error ? (<div className="flex flex-col items-center justify-center h-full text-center p-10 text-red-600"><AlertCircle className="w-12 h-12 mb-4" /><p className="font-semibold">{error}</p></div>) :
                                (
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 table-row-hover">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-700/30 font-semibold sticky top-0 z-10 border-b-2 border-gray-200 dark:border-gray-600">
                                            <tr>
                                                <th className="px-2 py-2.5 text-center text-xs uppercase tracking-wider w-12">Stt</th>
                                                {visibleColumnsList.map(col => (
                                                    <th key={col.key} className={cn(`px-4 py-2.5 text-${col.align || 'left'} text-xs uppercase tracking-wider`, !MOBILE_ESSENTIAL_KEYS.includes(col.key) && "hidden md:table-cell")}>
                                                        {col.sortable ? (
                                                            <button onClick={() => handleSort(col.key)} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                                                                <span>{col.label}</span>
                                                                {sortConfig.key === col.key && (sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                                                            </button>
                                                        ) : (<span>{col.label}</span>)}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                                            {applicants.map((s, index) => {
                                                const isExpanded = expandedRows.has(s.MaTSXT);
                                                const hiddenCols = visibleColumnsList.filter(col => !MOBILE_ESSENTIAL_KEYS.includes(col.key));
                                                return (
                                                    <React.Fragment key={s.MaTSXT}>
                                                        <tr onClick={() => setSelectedApplicantId(s.MaTSXT)} className={cn("transition-colors hover:bg-blue-50/50 dark:hover:bg-gray-700/30 cursor-pointer", selectedApplicantId === s.MaTSXT && "text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500")}>
                                                            <td className="px-2 py-2 text-center text-sm w-12">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); setExpandedRows(prev => { const next = new Set(prev); next.has(s.MaTSXT) ? next.delete(s.MaTSXT) : next.add(s.MaTSXT); return next; }); }}
                                                                        className="md:hidden p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                                                                    >
                                                                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                                    </button>
                                                                    <span>{(currentPage - 1) * pageSize + index + 1}</span>
                                                                </div>
                                                            </td>
                                                            {visibleColumnsList.map(col => {
                                                                const isEditable = columnConfigs[col.key] && (isAdmin || isTuyensinh);
                                                                return (
                                                                    <td key={col.key} className={cn(`px-4 py-1 text-sm whitespace-nowrap`, !MOBILE_ESSENTIAL_KEYS.includes(col.key) && "hidden md:table-cell")}>
                                                                        {isEditable ? (
                                                                            <EditableCell
                                                                                applicant={s}
                                                                                column={col}
                                                                                onSave={handleUpdateApplicantField}
                                                                                lookups={lookups}
                                                                                isLoadingLookups={loading.lookups}
                                                                                isLocked={isPeriodLocked}
                                                                            />
                                                                        ) : (
                                                                            <div className={`text-${col.align || 'left'}`}>
                                                                                {renderCellContentAdm(s, col)}
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                )
                                                            })}
                                                        </tr>
                                                        {/* Expanded Row - chỉ hiện trên mobile */}
                                                        {isExpanded && hiddenCols.length > 0 && (
                                                            <tr className="md:hidden bg-gray-50 dark:bg-gray-700/30">
                                                                <td colSpan={visibleColumnsList.filter(c => MOBILE_ESSENTIAL_KEYS.includes(c.key)).length + 1} className="px-4 py-3">
                                                                    <div className="grid grid-cols-1 gap-1.5 text-sm">
                                                                        {hiddenCols.map(col => (
                                                                            <div key={col.key} className="flex gap-2 text-sm max-w-full overflow-hidden">
                                                                                <span className="text-gray-500 dark:text-gray-400 font-medium min-w-[110px] flex-shrink-0">{col.label}:</span>
                                                                                <span className="text-left text-blue-600 dark:text-blue-400 break-words line-clamp-2 md:line-clamp-none flex-grow">{renderCellContentAdm(s, col)}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                        {!loading.data && !error && applicants.length === 0 && (<div className="text-center py-10 text-gray-500"><p>Không có thí sinh phù hợp với điều kiện.</p></div>)}
                    </div>

                    {totalPages > 1 && (<div className="flex-shrink-0 border-t dark:border-gray-700"> <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => fetchData(page)} /> </div>)}

                </div>
            </div>

            {isApplicantFeeModalOpen && <ApplicantFeeModal isOpen={isApplicantFeeModalOpen} onClose={() => setIsApplicantFeeModalOpen(false)} periodInfo={selectedPeriodInfo} applicants={applicants} selectedApplicantId={selectedApplicantId} />}
            {isApplicantModalOpen && <ApplicantModal isOpen={isApplicantModalOpen} onClose={handleSaveSuccess} mode={modalMode} applicantId={selectedApplicantId} periodInfo={selectedPeriodInfo} onSaveSuccess={handleSaveSuccess} />}
            <ConfirmationModal isOpen={isDeleteConfirmOpen} onClose={() => setIsDeleteConfirmOpen(false)} onConfirm={handleConfirmDelete} title="Xác nhận xóa thí sinh" message={`Bạn hãy kiểm tra cẩn thận, nếu xóa thì tất cả dữ liệu của thí sinh ${selectedApplicant?.Holot || ''} ${selectedApplicant?.Ten || ''} sẽ mất?`} variant="warning" confirmVariant="danger" />
        </div>
    );
};

export default AdmissionsPage;



