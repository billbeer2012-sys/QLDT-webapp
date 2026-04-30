/*
 * Đường dẫn file: client/src/features/class-management/StudentDetailsModal.jsx
 * Tạo mới: 12/03/2026
 * Cập nhật: 13/03/2026
 * Mô tả: Modal form hiển thị và cập nhật thông tin chi tiết sinh viên.
 * - Sử dụng đúng các cột từ ALL_COLUMNS + columnConfigs của ClassManagementPage
 * - Layout desktop: 3 cột mỗi dòng (theo yêu cầu), mobile: 1 cột
 * - Ảnh sinh viên lấy từ URL: camauvkc.edu.vn/Images/HinhSV/{Maso}.jpg
 * - Mật khẩu: hiển thị *****, có icon mắt bật/tắt + icon reset
 * - Xác nhận lưu khi đóng form nếu có thay đổi
 * - Tab placeholder cho Qh gia đình, Qt tạm trú, Qt học tập, Khen thưởng, Kỷ luật
 * - Batch Update API khi lưu
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactDOM from 'react-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Save, User, ChevronDown, Eye, EyeOff, RotateCcw, GraduationCap, Plus, Trash2, UserX, ShieldAlert } from 'lucide-react';
import { cn } from '../../lib/utils';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';
import useAuthStore from '../../store/authStore';
import LeaveStudyModal from './LeaveStudyModal';

// ===== CẤU HÌNH FORM FIELDS =====
// Đồng bộ 100% với columnConfigs trong ClassManagementPage
const columnConfigs = {
    Maso: { editor: 'text', updateField: 'Maso', adminOnly: true },
    Holot: { editor: 'text', updateField: 'Holot' },
    Ten: { editor: 'text', updateField: 'Ten' },
    Dienthoai: { editor: 'text', updateField: 'Dienthoai' },
    Email: { editor: 'text', updateField: 'Email' },
    Diachi: { editor: 'text', updateField: 'Diachi' },
    Hokhau: { editor: 'text', updateField: 'Hokhau' },
    SoCMND: { editor: 'text', updateField: 'SoCMND' },
    Ghichu: { editor: 'text', updateField: 'Ghichu' },
    HotenBo: { editor: 'text', updateField: 'HotenBo' },
    NghenghiepBo: { editor: 'text', updateField: 'NghenghiepBo' },
    GhichuBo: { editor: 'text', updateField: 'GhichuBo' },
    HotenMe: { editor: 'text', updateField: 'HotenMe' },
    NghenghiepMe: { editor: 'text', updateField: 'NghenghiepMe' },
    GhichuMe: { editor: 'text', updateField: 'GhichuMe' },
    Diachitamtru: { editor: 'text', updateField: 'Diachitamtru' },
    Chunhatamtru: { editor: 'text', updateField: 'Chunhatamtru' },
    Dienthoaitamtru: { editor: 'text', updateField: 'Dienthoaitamtru' },
    Noilamviec: { editor: 'text', updateField: 'Noilamviec' },
    Miengiam: { editor: 'number', updateField: 'Miengiam' },
    Gioitinh: { editor: 'checkbox', updateField: 'Gioitinh' },
    Ngaysinh: { editor: 'date', updateField: 'Ngaysinh' },
    NgaycapCMND: { editor: 'date', updateField: 'NgaycapCMND' },
    Dantoc: { editor: 'select', updateField: 'MaDT', lookupKey: 'danToc', valueField: 'MaDT', labelField: 'Dantoc' },
    DTCS: { editor: 'select', updateField: 'MaDTCS', lookupKey: 'doiTuongChinhSach', valueField: 'MaDTCS', labelField: 'DTCS' },
    Khuvuc: { editor: 'select', updateField: 'MaKV', lookupKey: 'khuVuc', valueField: 'MaKV', labelField: 'Khuvuc' },
    Tongiao: { editor: 'select', updateField: 'MaTG', lookupKey: 'tonGiao', valueField: 'MaTG', labelField: 'Tongiao' },
    Noisinh: { editor: 'select-simple', updateField: 'Noisinh', lookupKey: 'tinhThanh' },
    NoicapCMND: { editor: 'select-simple', updateField: 'NoicapCMND', lookupKey: 'noiCapCCCD' },
    TrinhdoVH: { editor: 'select-simple', updateField: 'TrinhdoVH', lookupKey: 'trinhDoVanHoa' },
    Hinhthuctamtru: { editor: 'select-simple', updateField: 'Hinhthuctamtru', lookupKey: 'hinhThucTamTru' },
    ChucvuSV: { editor: 'select', updateField: 'MaCVSV', lookupKey: 'chucVuSV', valueField: 'MaCVSV', labelField: 'ChucvuSV' },
};

// Tất cả các field editable (trừ Matkhau - xử lý riêng)
const ALL_EDITABLE_KEYS = Object.keys(columnConfigs);

// Layout form theo dòng - Desktop 3 cột
// Dòng 1 & 2: Mã số, MaSV, Họ lót, Tên → nằm cạnh ảnh
// Dòng 3: Nam/Nữ, Ngày sinh, Mật khẩu
// Dòng 4: Nơi sinh, Dân tộc, Tôn giáo
// Dòng 5: ĐT chính sách, Khu vực, Trình độ VH
// ... (xem bên dưới)

const statusMap = {
    0: '✓ Đang học',
    1: 'Bảo lưu',
    2: 'Nghỉ học',
    3: 'Tốt nghiệp',
};

// TAB CẤU HÌNH (placeholder)
const DETAIL_TABS = [
    { id: 'hoctap', label: 'Qt học tập tại trường' },
    { id: 'khenthuong', label: 'Khen thưởng' },
    { id: 'kyluat', label: 'Kỷ luật' },
];

// ===== COMPONENT: Render 1 field =====
const FormField = ({ label, children, span = 1 }) => {
    const labelClass = "block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 truncate";
    return (
        <div className={cn(span === 3 ? "col-span-3" : span === 2 ? "col-span-2" : "col-span-1")}>
            <label className={labelClass}>{label}</label>
            {children}
        </div>
    );
};

// Input classes
const inputEnabled = "w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const inputDisabled = "w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 cursor-not-allowed";


// ===== COMPONENT CHÍNH: MODAL =====
const StudentDetailsModal = ({ isOpen, onClose, student, lookups, onSaved, className: tenlop, classLocked }) => {
    const { isAdmin, isHssv } = useAuthStore();
    const canEdit = (isAdmin || isHssv) && !classLocked && (student?.Tinhtrang === 0);

    const [formData, setFormData] = useState({});
    const [originalData, setOriginalData] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('hoctap');
    const [showPassword, setShowPassword] = useState(false);
    const [imgSrc, setImgSrc] = useState('');
    const [showConfirmClose, setShowConfirmClose] = useState(false);
    const [graduationInfo, setGraduationInfo] = useState(null);
    const [tabData, setTabData] = useState([]);
    const [tabLoading, setTabLoading] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [leaveStudyOpen, setLeaveStudyOpen] = useState(false);

    // Khởi tạo formData và ảnh
    useEffect(() => {
        if (student) {
            const data = { ...student };
            setFormData(data);
            setOriginalData(data);
            // Thử load ảnh .jpg trước, fallback .png
            setImgSrc(`https://camauvkc.edu.vn/Images/HinhSV/${student.Maso}.jpg`);
        }
    }, [student]);

    const handleImgError = () => {
        if (imgSrc.endsWith('.jpg')) {
            setImgSrc(`https://camauvkc.edu.vn/Images/HinhSV/${student.Maso}.png`);
        } else {
            setImgSrc(''); // Không tìm thấy ảnh
        }
    };

    // Hàm cập nhật field
    const handleFieldChange = useCallback((updateField, value) => {
        setFormData(prev => ({ ...prev, [updateField]: value }));
    }, []);

    // Tính diff
    const changedFields = useMemo(() => {
        const changes = {};
        for (const key of ALL_EDITABLE_KEYS) {
            const config = columnConfigs[key];
            const updateField = config.updateField;
            const currentVal = formData[updateField];
            const originalVal = originalData[updateField];
            const normalize = (v) => (v === null || v === undefined || v === '') ? null : v;
            if (normalize(currentVal) !== normalize(originalVal)) {
                changes[updateField] = currentVal;
            }
        }
        return changes;
    }, [formData, originalData]);

    const hasChanges = Object.keys(changedFields).length > 0;

    // --- Label map để ghi log rõ ràng ---
    const fieldLabelMap = useMemo(() => {
        const map = {};
        for (const key of ALL_EDITABLE_KEYS) {
            const config = columnConfigs[key];
            map[config.updateField] = key;
        }
        return map;
    }, []);

    // Lưu form
    const handleSave = async () => {
        if (!hasChanges) {
            toast('Không có thay đổi nào để lưu.', { icon: 'ℹ️' });
            return;
        }
        // Validate email nếu có nhập
        const emailVal = formData.Email;
        if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            toast.error('Email không hợp lệ. Vui lòng kiểm tra lại.');
            return;
        }
        setIsSaving(true);
        try {
            const response = await axiosInstance.put(
                `/class-management/students/${student.MaSV}/update-details`,
                { changes: changedFields }
            );
            toast.success(response.data.message || 'Lưu thành công!');

            // Ghi log theo yêu cầu
            const changedLabels = Object.entries(changedFields)
                .map(([field, val]) => `${fieldLabelMap[field] || field}: ${val ?? '(trống)'}`)
                .join('; ');
            axiosInstance.post('/log-action', {
                Cuaso: 'Thông tin chi tiết SV',
                Congviec: `Chỉnh sửa thông tin: ${student.Maso} (${tenlop})`,
                Ghichu: changedLabels
            });

            setOriginalData({ ...formData });
            if (onSaved) onSaved();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi lưu dữ liệu.');
        } finally {
            setIsSaving(false);
        }
    };

    // Reset mật khẩu (giống logic trong menu "Sinh viên" → "Reset mật khẩu")
    const handleResetPassword = async () => {
        if (!canEdit) return;
        const defaultPw = moment(formData.Ngaysinh || student.Ngaysinh).format('DDMMYYYY');
        if (!window.confirm(`Reset mật khẩu về mặc định: ${defaultPw}?`)) return;
        try {
            const response = await axiosInstance.put(`/class-management/students/${student.MaSV}/reset-password`);
            toast.success(response.data.message);
            setFormData(prev => ({ ...prev, Matkhau: defaultPw }));
            setOriginalData(prev => ({ ...prev, Matkhau: defaultPw }));
            axiosInstance.post('/log-action', {
                Cuaso: 'Thông tin chi tiết SV',
                Congviec: 'Reset mật khẩu SV',
                Ghichu: `Reset MK cho SV: ${student.Maso} - ${student.Holot} ${student.Ten}`
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Reset mật khẩu thất bại.');
        }
    };

    // Fetch Graduation info nếu Tinhtrang = 3
    useEffect(() => {
        if (student && student.Tinhtrang === 3) {
            axiosInstance.get(`/class-management/student-details/${student.MaSV}/graduation`)
                .then(res => setGraduationInfo(res.data))
                .catch(() => setGraduationInfo(null));
        } else {
            setGraduationInfo(null);
        }
    }, [student]);

    // Fetch tab data khi chuyển tab
    const fetchTabData = useCallback(async (tabId) => {
        if (!student) return;
        setTabLoading(true);
        try {
            const urlMap = {
                hoctap: `/class-management/student-details/${student.MaSV}/learning-process`,
                khenthuong: `/class-management/student-details/${student.MaSV}/rewards`,
                kyluat: `/class-management/student-details/${student.MaSV}/disciplines`,
            };
            const res = await axiosInstance.get(urlMap[tabId]);
            setTabData(res.data || []);
        } catch {
            setTabData([]);
        } finally {
            setTabLoading(false);
        }
    }, [student]);

    useEffect(() => {
        if (student && isOpen) fetchTabData(activeTab);
    }, [activeTab, student, isOpen, fetchTabData]);

    // Thêm mới record (Khen thưởng / Kỷ luật)
    const handleAddRecord = async () => {
        if (!student) return;
        try {
            const url = activeTab === 'khenthuong'
                ? `/class-management/student-details/${student.MaSV}/rewards`
                : `/class-management/student-details/${student.MaSV}/disciplines`;
            await axiosInstance.post(url, { MaHK: '', MaHTKT: '', MaHTKL: '' });
            toast.success('Thêm mới thành công.');
            fetchTabData(activeTab);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi thêm mới.');
        }
    };

    // Xóa record
    const handleConfirmDelete = async () => {
        if (!deleteConfirm || !student) return;
        try {
            const url = activeTab === 'khenthuong'
                ? `/class-management/student-details/${student.MaSV}/rewards/${deleteConfirm}`
                : `/class-management/student-details/${student.MaSV}/disciplines/${deleteConfirm}`;
            await axiosInstance.delete(url);
            toast.success('Xóa thành công.');
            setDeleteConfirm(null);
            fetchTabData(activeTab);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi xóa.');
        }
    };

    // Lưu inline edit một row
    const handleSaveRow = async (row) => {
        if (!student) return;
        try {
            const url = activeTab === 'khenthuong'
                ? `/class-management/student-details/${student.MaSV}/rewards/${row.ID}`
                : `/class-management/student-details/${student.MaSV}/disciplines/${row.ID}`;
            await axiosInstance.put(url, row);
            toast.success('Cập nhật thành công.');
            fetchTabData(activeTab);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi cập nhật.');
        }
    };

    // Xử lý đóng form
    const handleCloseRequest = () => {
        if (hasChanges) {
            setShowConfirmClose(true);
        } else {
            onClose();
        }
    };

    const handleConfirmSaveAndClose = async () => {
        setShowConfirmClose(false);
        await handleSave();
        onClose();
    };

    const handleDiscardAndClose = () => {
        setShowConfirmClose(false);
        onClose();
    };


    // Helper: Lấy value cho field
    const getVal = (key) => {
        const config = columnConfigs[key];
        if (config) return formData[config.updateField];
        return formData[key];
    };

    // Helper: onChange cho field editable
    const onChange = (key) => (e) => {
        const config = columnConfigs[key];
        if (!config) return;
        const val = e?.target ? e.target.value : e;
        handleFieldChange(config.updateField, val === '' ? null : val);
    };

    // Helper: disabled?
    const isDisabled = (key) => {
        if (!canEdit) return true;
        const config = columnConfigs[key];
        if (!config) return true;
        if (config.adminOnly && !isAdmin) return true;
        return false;
    };

    // Render input theo editor type
    const renderInput = (key, extraClass = '') => {
        const config = columnConfigs[key];
        const disabled = isDisabled(key);
        const cls = disabled ? inputDisabled : inputEnabled;
        const value = getVal(key);

        if (!config) {
            // Readonly
            let display = value;
            if (key === 'Tinhtrang') display = statusMap[value] || value;
            else if (key === 'Gioitinh') display = value ? 'Nữ' : 'Nam';
            else if (['Ngaysinh', 'NgaycapCMND', 'Ngaybatdau', 'Ngayketthuc'].includes(key) && value) {
                display = moment(value).format('DD/MM/YYYY');
            }
            return <div className={cn(inputDisabled, extraClass)}>{display ?? '—'}</div>;
        }

        switch (config.editor) {
            case 'checkbox':
                return (
                    <div className={cn("flex items-center gap-4 h-[38px]", disabled && "opacity-60 pointer-events-none")}>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="radio" name="gioitinh_form" checked={!value}
                                onChange={() => handleFieldChange(config.updateField, false)}
                                className="w-4 h-4 text-blue-600" disabled={disabled} />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Nam</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="radio" name="gioitinh_form" checked={!!value}
                                onChange={() => handleFieldChange(config.updateField, true)}
                                className="w-4 h-4 text-pink-600" disabled={disabled} />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Nữ</span>
                        </label>
                    </div>
                );
            case 'date':
                return <input type="date" value={value ? moment(value).format('YYYY-MM-DD') : ''}
                    onChange={(e) => handleFieldChange(config.updateField, e.target.value || null)}
                    className={cn(cls, extraClass)} disabled={disabled} />;
            case 'number':
                return <input type="number" value={value || ''}
                    onChange={(e) => handleFieldChange(config.updateField, e.target.value)}
                    className={cn(cls, extraClass)} disabled={disabled} />;
            case 'select': {
                const options = lookups?.[config.lookupKey] || [];
                return (
                    <select value={value ?? ''}
                        onChange={(e) => handleFieldChange(config.updateField, e.target.value === '' ? null : e.target.value)}
                        className={cn(cls, extraClass)} disabled={disabled}>
                        <option value="">-- Chọn --</option>
                        {options.map(opt => (
                            <option key={opt[config.valueField]} value={opt[config.valueField]}>{opt[config.labelField]}</option>
                        ))}
                    </select>
                );
            }
            case 'select-simple': {
                const opts = lookups?.[config.lookupKey] || [];
                return (
                    <select value={value ?? ''}
                        onChange={(e) => handleFieldChange(config.updateField, e.target.value === '' ? null : e.target.value)}
                        className={cn(cls, extraClass)} disabled={disabled}>
                        <option value="">-- Chọn --</option>
                        {opts.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                );
            }
            case 'text':
            default:
                return <input type="text" value={value || ''}
                    onChange={(e) => handleFieldChange(config.updateField, e.target.value)}
                    className={cn(cls, extraClass)} disabled={disabled} />;
        }
    };

    // Section header
    const SectionHeader = ({ title }) => (
        <h3 className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 mb-3 tracking-wider border-b border-gray-200 dark:border-gray-700 pb-2 mt-5 first:mt-0">
            {title}
        </h3>
    );

    // Luôn render Dialog.Root (không bao giờ return null)
    // Chỉ render Portal content khi thật sự mở + có dữ liệu student
    const dialogOpen = isOpen && !!student;

    return (
        <>
        <Dialog.Root open={dialogOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content
                    className={cn(
                        "fixed z-50 animate-scale-in focus:outline-none",
                        "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
                        "w-[96vw] max-w-5xl max-h-[94vh]",
                        "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
                        "flex flex-col overflow-hidden"
                    )}
                >
                    {/* ===== HEADER ===== */}
                    <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-4 flex-shrink-0 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-1/4 w-20 h-20 bg-white/5 rounded-full translate-y-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/15 rounded-xl">
                                    <User className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <Dialog.Title className="text-lg font-bold text-white">
                                        THÔNG TIN CHI TIẾT SINH VIÊN
                                    </Dialog.Title>
                                    <p className="text-sm text-blue-100 mt-0.5">
                                        {student?.Holot} {student?.Ten} — {student?.Maso} {tenlop && `(${tenlop})`}
                                    </p>
                                </div>
                            </div>
                            <button onClick={handleCloseRequest} className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* ===== BODY (scrollable) ===== */}
                    <div className="flex-1 overflow-y-auto p-5 md:p-6">

                        {/* === ẢNH + DÒNG 1-2: Mã số, MaSV, Họ lót, Tên === */}
                        <div className="flex flex-col md:flex-row gap-5 mb-5">
                            {/* Ảnh sinh viên */}
                            <div className="flex-shrink-0 flex items-start justify-center md:justify-start">
                                <div className="w-28 h-36 md:w-32 md:h-40 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 flex items-center justify-center overflow-hidden">
                                    {imgSrc ? (
                                        <img src={imgSrc} alt="Ảnh SV" className="w-full h-full object-cover"
                                            onError={handleImgError} />
                                    ) : (
                                        <User className="w-12 h-12 text-gray-300 dark:text-gray-500" />
                                    )}
                                </div>
                            </div>

                            {/* Grid 2 cột cho info cơ bản cạnh ảnh */}
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                                <FormField label="Mã số">{renderInput('Maso')}</FormField>
                                <FormField label="ID">
                                    <div className={inputDisabled}>{formData.MaSV || '—'}</div>
                                </FormField>
                                <FormField label="Họ lót">{renderInput('Holot')}</FormField>
                                <FormField label="Tên">{renderInput('Ten')}</FormField>
                            </div>
                        </div>

                        {/* === Từ dòng 3 trở đi: Grid 3 cột Desktop, 1 cột Mobile === */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">

                            {/* --- Dòng 3: Nam/Nữ | Ngày sinh | Mật khẩu --- */}
                            <FormField label="Giới tính">{renderInput('Gioitinh')}</FormField>
                            <FormField label="Ngày sinh">{renderInput('Ngaysinh')}</FormField>
                            <FormField label="Mật khẩu">
                                <div className="flex items-center gap-1">
                                    {(isAdmin || isHssv) && (
                                        <>
                                            <button type="button" onClick={() => setShowPassword(p => !p)}
                                                className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                                                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                            <button type="button" onClick={handleResetPassword}
                                                className="p-2 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/30 transition-colors"
                                                title="Reset mật khẩu về mặc định">
                                                <RotateCcw className="w-4 h-4" />
                                            </button>
                                        </>
                                    )}
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.Matkhau || ''}
                                        readOnly
                                        className={cn(inputDisabled, "flex-1")}
                                    />
                                </div>
                            </FormField>

                            {/* --- Dòng 4: Nơi sinh | Dân tộc | Tôn giáo --- */}
                            <FormField label="Nơi sinh">{renderInput('Noisinh')}</FormField>
                            <FormField label="Dân tộc">{renderInput('Dantoc')}</FormField>
                            <FormField label="Tôn giáo">{renderInput('Tongiao')}</FormField>

                            {/* --- Dòng 5: ĐT chính sách | Khu vực | Trình độ VH --- */}
                            <FormField label="Đối tượng chính sách">{renderInput('DTCS')}</FormField>
                            <FormField label="Khu vực">{renderInput('Khuvuc')}</FormField>
                            <FormField label="Trình độ văn hóa">{renderInput('TrinhdoVH')}</FormField>

                            {/* --- Dòng 5b: Cán sự lớp --- */}
                            <FormField label="Cán sự lớp">{renderInput('ChucvuSV')}</FormField>
                        </div>

                        {/* --- Dòng 6: Giấy tờ tùy thân --- */}
                        <SectionHeader title="Giấy tờ tùy thân" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                            <FormField label="Số CCCD">
                                <input type="text" value={formData.SoCMND || ''}
                                    onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); handleFieldChange('SoCMND', v); }}
                                    className={cn(canEdit ? inputEnabled : inputDisabled)} disabled={!canEdit} />
                            </FormField>
                            <FormField label="Ngày cấp CCCD">{renderInput('NgaycapCMND')}</FormField>
                            <FormField label="Nơi cấp CCCD">{renderInput('NoicapCMND')}</FormField>
                        </div>

                        {/* --- Dòng 7-9: Liên hệ --- */}
                        <SectionHeader title="Liên hệ" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                            <FormField label="Số điện thoại">
                                <input type="text" value={formData.Dienthoai || ''}
                                    onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); handleFieldChange('Dienthoai', v); }}
                                    className={cn(canEdit ? inputEnabled : inputDisabled)} disabled={!canEdit} />
                            </FormField>
                            <FormField label="Email" span={2}>{renderInput('Email')}</FormField>
                            <FormField label="Địa chỉ liên lạc" span={3}>{renderInput('Diachi')}</FormField>
                            <FormField label="Hộ khẩu thường trú" span={3}>{renderInput('Hokhau')}</FormField>
                        </div>

                        {/* --- Dòng 10-11: Gia đình --- */}
                        <SectionHeader title="Thông tin gia đình" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                            <FormField label="Họ tên bố">{renderInput('HotenBo')}</FormField>
                            <FormField label="Nghề nghiệp bố">{renderInput('NghenghiepBo')}</FormField>
                            <FormField label="Ghi chú bố">{renderInput('GhichuBo')}</FormField>
                            <FormField label="Họ tên mẹ">{renderInput('HotenMe')}</FormField>
                            <FormField label="Nghề nghiệp mẹ">{renderInput('NghenghiepMe')}</FormField>
                            <FormField label="Ghi chú mẹ">{renderInput('GhichuMe')}</FormField>
                        </div>

                        {/* --- Dòng 12-13: Tạm trú --- */}
                        <SectionHeader title="Tạm trú" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                            <FormField label="Hình thức tạm trú">{renderInput('Hinhthuctamtru')}</FormField>
                            <FormField label="Tên chủ nhà">{renderInput('Chunhatamtru')}</FormField>
                            <FormField label="Điện thoại">{renderInput('Dienthoaitamtru')}</FormField>
                            <FormField label="Địa chỉ tạm trú" span={3}>{renderInput('Diachitamtru')}</FormField>
                        </div>

                        {/* --- Dòng 14-15: Ghi chú --- */}
                        <SectionHeader title="Ghi chú" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                            <FormField label="Tỷ lệ miễn giảm (%)">{renderInput('Miengiam')}</FormField>
                            <FormField label="Ghi chú" span={2}>{renderInput('Ghichu')}</FormField>
                            <FormField label="Thông tin việc làm" span={3}>
                                <input type="text" value={formData.Noilamviec || ''}
                                    onChange={(e) => handleFieldChange('Noilamviec', e.target.value)}
                                    className={cn((isAdmin || isHssv) ? inputEnabled : inputDisabled)}
                                    disabled={!(isAdmin || isHssv)} />
                            </FormField>
                        </div>

                        {/* --- Tình trạng: Chỉ hiện khi Tinhtrang = 3 (Tốt nghiệp) --- */}
                        {formData.Tinhtrang === 3 && (
                            <>
                                <SectionHeader title="Tình trạng tốt nghiệp" />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                                    <FormField label="Tình trạng">
                                        <div className={cn(inputDisabled, "text-green-600 dark:text-green-400 font-semibold flex items-center gap-2")}>
                                            <GraduationCap className="w-4 h-4" /> Tốt nghiệp
                                        </div>
                                    </FormField>
                                    <FormField label="Xếp loại HT">
                                        <div className={inputDisabled}>{graduationInfo?.XeploaiTN || '—'}</div>
                                    </FormField>
                                    <FormField label="Xếp loại RL">
                                        <div className={inputDisabled}>{graduationInfo?.XeploaiRL || '—'}</div>
                                    </FormField>
                                    <FormField label="Số hiệu bằng">
                                        <div className={inputDisabled}>{graduationInfo?.Sohieu || '—'}</div>
                                    </FormField>
                                    <FormField label="Số vào sổ">
                                        <div className={inputDisabled}>{graduationInfo?.Sovaoso || '—'}</div>
                                    </FormField>
                                    <FormField label="Quyết định">
                                        <div className={inputDisabled}>
                                            {graduationInfo?.QuyetdinhSo
                                                ? `${graduationInfo.QuyetdinhSo} (${graduationInfo.QuyetdinhNgayky ? moment(graduationInfo.QuyetdinhNgayky).format('DD/MM/YYYY') : ''})`
                                                : '—'}
                                        </div>
                                    </FormField>
                                </div>
                            </>
                        )}

                        {/* === TABS QUÁ TRÌNH === */}
                        <div className="mt-6">
                            <h3 className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 mb-3 tracking-wider border-b border-gray-200 dark:border-gray-700 pb-2">
                                Thông tin liên quan
                            </h3>
                            <div className="flex flex-wrap gap-1 mb-3 bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1">
                                {DETAIL_TABS.map(tab => (
                                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
                                            activeTab === tab.id
                                                ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                                                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-600/50"
                                        )}>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Nút Thêm / Xóa cho Khen thưởng & Kỷ luật */}
                            {canEdit && (activeTab === 'khenthuong' || activeTab === 'kyluat') && (
                                <div className="flex gap-2 mb-3">
                                    <button onClick={handleAddRecord}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors shadow-sm">
                                        <Plus className="w-3.5 h-3.5" /> Thêm mới
                                    </button>
                                </div>
                            )}

                            {/* Tab content */}
                            <div className="min-h-[120px] border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden">
                                {tabLoading ? (
                                    <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Đang tải...</div>
                                ) : tabData.length === 0 ? (
                                    <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Không có dữ liệu</div>
                                ) : activeTab === 'hoctap' ? (
                                    /* === Tab Học tập: bảng readonly === */
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400">
                                                    <th className="px-3 py-2 text-left font-medium whitespace-nowrap">Thời gian</th>
                                                    <th className="px-3 py-2 text-left font-medium">Nội dung</th>
                                                    <th className="px-3 py-2 text-left font-medium">Ghi chú</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                                {tabData.map((row, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                                        <td className="px-3 py-2 whitespace-nowrap text-gray-700 dark:text-gray-300">
                                                            {row.Thoigian ? moment(row.Thoigian).format('DD/MM/YY HH:mm') : '—'}
                                                        </td>
                                                        <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.Noidung || '—'}</td>
                                                        <td className="px-3 py-2 text-gray-500 dark:text-gray-400">{row.Ghichu || '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    /* === Tab Khen thưởng / Kỷ luật: bảng inline-edit === */
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400">
                                                    <th className="px-2 py-2 text-center font-medium w-10">Stt</th>
                                                    <th className="px-2 py-2 text-left font-medium">Học kỳ</th>
                                                    <th className="px-2 py-2 text-left font-medium">Hình thức</th>
                                                    <th className="px-2 py-2 text-left font-medium">Lý do</th>
                                                    <th className="px-2 py-2 text-left font-medium">Quyết định</th>
                                                    {activeTab === 'kyluat' ? (
                                                        <><th className="px-2 py-2 text-left font-medium whitespace-nowrap">Từ ngày</th>
                                                        <th className="px-2 py-2 text-left font-medium whitespace-nowrap">Đến ngày</th></>
                                                    ) : (
                                                        <th className="px-2 py-2 text-left font-medium">Ngày</th>
                                                    )}
                                                    <th className="px-2 py-2 text-left font-medium">Ghi chú</th>
                                                    {canEdit && <th className="px-2 py-2 text-center font-medium w-16"></th>}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                                {tabData.map((row, idx) => (
                                                    <InlineEditRow key={row.ID} row={row} idx={idx}
                                                        activeTab={activeTab} lookups={lookups} canEdit={canEdit}
                                                        onSave={handleSaveRow} onDelete={(id) => setDeleteConfirm(id)} />
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Dialog xác nhận xóa */}
                        {deleteConfirm && (
                            <div className="fixed inset-0 z-[200] flex items-center justify-center">
                                <div className="fixed inset-0 bg-black/40" onClick={() => setDeleteConfirm(null)} />
                                <div className="relative z-10 w-[90vw] max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 animate-scale-in">
                                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-3">Xác nhận xóa</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">Bạn có chắc muốn xóa bản ghi này?</p>
                                    <div className="flex justify-end gap-3">
                                        <button onClick={() => setDeleteConfirm(null)}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 transition-all">
                                            Hủy
                                        </button>
                                        <button onClick={handleConfirmDelete}
                                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-xl hover:bg-red-700 shadow-md transition-all">
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ===== FOOTER ===== */}
                    <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                                {hasChanges ? (
                                    <span className="text-amber-600 dark:text-amber-400 font-medium">
                                        ● {Object.keys(changedFields).length} trường đã thay đổi
                                    </span>
                                ) : (
                                    <span>Không có thay đổi</span>
                                )}
                            </div>
                            <div className="flex items-center gap-3">

                                {/* Nút Bảo lưu (pending disabled) */}
                                {(isAdmin || isHssv) && (
                                    <button type="button" disabled
                                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl text-gray-400 bg-gray-200 dark:bg-gray-700 cursor-not-allowed shadow-none">
                                        <ShieldAlert className="w-4 h-4" /> Bảo lưu
                                    </button>
                                )}

                                {/* Nút Thôi học */}
                                {(isAdmin || isHssv) && (
                                    <button type="button" onClick={() => setLeaveStudyOpen(true)}
                                        disabled={!student || student.Tinhtrang !== 0 || classLocked}
                                        className={cn(
                                            "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 shadow-md",
                                            student?.Tinhtrang === 0 && !classLocked
                                                ? "text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                                                : "text-gray-400 bg-gray-200 dark:bg-gray-700 cursor-not-allowed shadow-none"
                                        )}>
                                        <UserX className="w-4 h-4" /> Thôi học
                                    </button>
                                )}

                                {/* Nút Lưu */}
                                {(isAdmin || isHssv) && (
                                    <button type="button" onClick={handleSave}
                                        disabled={!hasChanges || isSaving}
                                        className={cn(
                                            "inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 shadow-md",
                                            hasChanges && !isSaving
                                                ? "text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                                                : "text-gray-400 bg-gray-200 dark:bg-gray-700 cursor-not-allowed shadow-none"
                                        )}>
                                        <Save className="w-4 h-4" />
                                        {isSaving ? 'Đang lưu...' : 'Lưu'}
                                    </button>
                                )}

                                {/* Nút Đóng (đặt cuối cùng, bên phải nút Lưu) */}
                                <button type="button" onClick={handleCloseRequest}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200">
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
            <ConfirmCloseDialog
                open={showConfirmClose}
                onSave={handleConfirmSaveAndClose}
                onDiscard={handleDiscardAndClose}
            />
        </Dialog.Root>
        {/* Modal Xử lý thôi học */}
        {student && (
            <LeaveStudyModal
                isOpen={leaveStudyOpen}
                onClose={() => setLeaveStudyOpen(false)}
                student={student}
                lookups={lookups}
                onSuccess={() => {
                    setLeaveStudyOpen(false);
                    onClose();
                    if (onSaved) onSaved();
                }}
            />
        )}
    </>
    );
};

// ===== DIALOG XÁC NHẬN ĐƠN GIẢN (không dùng Radix Dialog lồng) =====
const ConfirmCloseDialog = ({ open, onSave, onDiscard }) => {
    if (!open) return null;
    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div className="fixed inset-0 bg-black/40" onClick={onDiscard} />
            <div className="relative z-10 w-[90vw] max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 animate-scale-in">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-3">
                    Xác nhận
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                    Thông tin sinh viên đã được chỉnh sửa, bạn có lưu lại không?
                </p>
                <div className="flex justify-end gap-3">
                    <button onClick={onDiscard}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                        Không lưu
                    </button>
                    <button onClick={onSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all">
                        Lưu lại
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

// ===== COMPONENT: InlineEditRow cho Khen thưởng / Kỷ luật =====
const InlineEditRow = ({ row, idx, activeTab, lookups, canEdit, onSave, onDelete }) => {
    const [localRow, setLocalRow] = useState({ ...row });
    const cellCls = "px-2 py-1.5 text-gray-700 dark:text-gray-300";
    const inputCls = "w-full px-1.5 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-500";
    const selectCls = cn(inputCls, "pr-5");

    useEffect(() => { setLocalRow({ ...row }); }, [row]);

    const handleChange = (field, value) => {
        setLocalRow(prev => ({ ...prev, [field]: value }));
    };

    const handleBlur = () => {
        // Kiểm tra nếu có thay đổi thì gọi save
        const changed = Object.keys(localRow).some(k => localRow[k] !== row[k]);
        if (changed) onSave(localRow);
    };

    const hocKyList = lookups?.hocKy || [];
    const htList = activeTab === 'khenthuong'
        ? (lookups?.hinhThucKhenThuong || [])
        : (lookups?.hinhThucKyLuat || []);
    const htValueField = activeTab === 'khenthuong' ? 'MaHTKT' : 'MaHTKL';
    const htLabelField = activeTab === 'khenthuong' ? 'HinhthucKT' : 'HinhthucKL';

    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
            <td className={cn(cellCls, "text-center text-gray-400")}>{idx + 1}</td>
            <td className={cellCls}>
                {canEdit ? (
                    <select value={localRow.MaHK || ''} onChange={e => handleChange('MaHK', e.target.value)} onBlur={handleBlur} className={selectCls}>
                        <option value="">--</option>
                        {hocKyList.map(h => <option key={h.MaHK} value={h.MaHK}>{h.Hocky}</option>)}
                    </select>
                ) : (localRow.Hocky || '—')}
            </td>
            <td className={cellCls}>
                {canEdit ? (
                    <select value={localRow[htValueField] || ''} onChange={e => handleChange(htValueField, e.target.value)} onBlur={handleBlur} className={selectCls}>
                        <option value="">--</option>
                        {htList.map(h => <option key={h[htValueField]} value={h[htValueField]}>{h[htLabelField]}</option>)}
                    </select>
                ) : (localRow[htLabelField] || '—')}
            </td>
            <td className={cellCls}>
                {canEdit ? <input value={localRow.Lydo || ''} onChange={e => handleChange('Lydo', e.target.value)} onBlur={handleBlur} className={inputCls} /> : (localRow.Lydo || '—')}
            </td>
            <td className={cellCls}>
                {canEdit ? <input value={localRow.Quyetdinh || ''} onChange={e => handleChange('Quyetdinh', e.target.value)} onBlur={handleBlur} className={inputCls} /> : (localRow.Quyetdinh || '—')}
            </td>
            {activeTab === 'kyluat' ? (
                <>
                    <td className={cellCls}>
                        {canEdit ? <input type="date" value={localRow.Tungay ? moment(localRow.Tungay).format('YYYY-MM-DD') : ''} onChange={e => handleChange('Tungay', e.target.value || null)} onBlur={handleBlur} className={inputCls} /> : (localRow.Tungay ? moment(localRow.Tungay).format('DD/MM/YY') : '—')}
                    </td>
                    <td className={cellCls}>
                        {canEdit ? <input type="date" value={localRow.Denngay ? moment(localRow.Denngay).format('YYYY-MM-DD') : ''} onChange={e => handleChange('Denngay', e.target.value || null)} onBlur={handleBlur} className={inputCls} /> : (localRow.Denngay ? moment(localRow.Denngay).format('DD/MM/YY') : '—')}
                    </td>
                </>
            ) : (
                <td className={cellCls}>
                    {canEdit ? <input type="date" value={localRow.Ngay ? moment(localRow.Ngay).format('YYYY-MM-DD') : ''} onChange={e => handleChange('Ngay', e.target.value || null)} onBlur={handleBlur} className={inputCls} /> : (localRow.Ngay ? moment(localRow.Ngay).format('DD/MM/YY') : '—')}
                </td>
            )}
            <td className={cellCls}>
                {canEdit ? <input value={localRow.Ghichu || ''} onChange={e => handleChange('Ghichu', e.target.value)} onBlur={handleBlur} className={inputCls} /> : (localRow.Ghichu || '—')}
            </td>
            {canEdit && (
                <td className={cn(cellCls, "text-center")}>
                    <button onClick={() => onDelete(row.ID)} className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors" title="Xóa">
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </td>
            )}
        </tr>
    );
};

export default StudentDetailsModal;
