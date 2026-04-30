/*
 * Đường dẫn file: client/src/components/PrintSetupModal.jsx
 * Ngày tạo: 03/03/2026
 * Mô tả: 
 * - Modal form "Tùy chọn in" - cho phép người dùng thiết lập thông số in/xuất PDF cho từng báo cáo
 * - Thêm chức năng: Gọi form từ In Bảng điểm rút gọn (BĐ1)
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { X, Printer, Save, RotateCcw, LogOut } from 'lucide-react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';
import useAuthStore from '../store/authStore';

const PrintSetupModal = ({ open, onOpenChange, initialMaBC, onSaveSuccess }) => {
    const { user } = useAuthStore();

    // Danh sách báo cáo
    const [reports, setReports] = useState([]);
    const [selectedMaBC, setSelectedMaBC] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showCloseConfirm, setShowCloseConfirm] = useState(false);

    // Snapshot dữ liệu gốc để detect thay đổi
    const snapshotRef = useRef(null);

    // Form state
    const [truongBC, setTruongBC] = useState(true); // true = Nhà trường, false = Phòng/Khoa
    const [dvtructhuocBC, setDvtructhuocBC] = useState('');
    const [noiky, setNoiky] = useState('Cà Mau,');
    const [ngayky, setNgayky] = useState('');
    const [chieucaoTieudeBang, setChieucaoTieudeBang] = useState(36);
    const [chieucaoDongBang, setChieucaoDongBang] = useState(18);
    const [ktLeft, setKtLeft] = useState('');
    const [cvLeft, setCvLeft] = useState('');
    const [nguoikyLeft, setNguoikyLeft] = useState('');
    const [ktCenter, setKtCenter] = useState('');
    const [cvCenter, setCvCenter] = useState('');
    const [nguoikyCenter, setNguoikyCenter] = useState('');
    const [ktRight, setKtRight] = useState('');
    const [cvRight, setCvRight] = useState('GIẢNG VIÊN');
    const [nguoikyRight, setNguoikyRight] = useState('');

    // Thông tin khổ giấy (readonly, từ db_DMBaocao)
    const [khogiay, setKhogiay] = useState('');
    const [trangDung, setTrangDung] = useState(true); // true = Đứng

    // Format ngày hiện tại thành yyyy-mm-dd cho input[type=date]
    const todayStr = new Date().toISOString().slice(0, 10);

    // Hàm đặt giá trị mặc định cho form
    const setDefaults = useCallback(() => {
        setTruongBC(true);
        setDvtructhuocBC(user?.donVi || '');
        setNoiky('Cà Mau,');
        setNgayky(todayStr);
        setChieucaoTieudeBang(36);
        setChieucaoDongBang(18);
        setKtLeft(''); setCvLeft(''); setNguoikyLeft('');
        setKtCenter(''); setCvCenter(''); setNguoikyCenter('');
        setKtRight(''); setCvRight('GIẢNG VIÊN');
        setNguoikyRight(user?.hoTen || '');
    }, [user, todayStr]);

    // Load danh sách báo cáo khi mở modal
    useEffect(() => {
        if (!open) return;
        const fetchReports = async () => {
            try {
                const res = await axiosInstance.get('/print-setup/reports');
                setReports(res.data);
                if (res.data.length > 0) {
                    // Nếu có initialMaBC, chọn báo cáo đó; ngược lại chọn báo cáo đầu tiên
                    const target = initialMaBC && res.data.find(r => r.MaBC === initialMaBC);
                    setSelectedMaBC(target ? initialMaBC : res.data[0].MaBC);
                }
            } catch (err) {
                toast.error('Không thể tải danh sách báo cáo.');
            }
        };
        setDefaults();
        fetchReports();
    }, [open, setDefaults]);

    // Khi chọn báo cáo, load cấu hình hoặc đặt mặc định
    useEffect(() => {
        if (!selectedMaBC || !open) return;

        // Cập nhật khổ giấy từ danh mục
        const selectedReport = reports.find(r => r.MaBC === selectedMaBC);
        if (selectedReport) {
            setKhogiay(selectedReport.Khogiay || 'A4, 210cm X 297 cm');
            setTrangDung(selectedReport.TrangDung == null ? true : !!selectedReport.TrangDung);
        }

        const fetchConfig = async () => {
            setIsLoading(true);
            try {
                const res = await axiosInstance.get(`/print-setup/config/${selectedMaBC}`);
                if (res.data) {
                    const d = res.data;
                    setTruongBC(d.TruongBC != null ? !!d.TruongBC : true);
                    setDvtructhuocBC(d.DvtructhuocBC || user?.donVi || '');
                    setNoiky(d.Noiky || 'Cà Mau,');
                    setNgayky(d.Ngayky ? new Date(d.Ngayky).toISOString().slice(0, 10) : todayStr);
                    setChieucaoTieudeBang(d.ChieucaoTieudeBang != null ? d.ChieucaoTieudeBang : 36);
                    setChieucaoDongBang(d.ChieucaoDongBang != null ? d.ChieucaoDongBang : 18);
                    setKtLeft(d.KTleft || ''); setCvLeft(d.CVleft || ''); setNguoikyLeft(d.NguoikyLeft || '');
                    setKtCenter(d.KTcenter || ''); setCvCenter(d.CVcenter || ''); setNguoikyCenter(d.NguoikyCenter || '');
                    setKtRight(d.KTright || ''); setCvRight(d.CVright || 'GIẢNG VIÊN');
                    setNguoikyRight(d.NguoikyRight || user?.hoTen || '');
                } else {
                    // Chưa có cấu hình cho báo cáo này → đặt mặc định
                    setDefaults();
                }
            } catch (err) {
                console.error('Lỗi load cấu hình:', err);
                setDefaults();
            } finally {
                setIsLoading(false);
            }
        };
        fetchConfig();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedMaBC, open, reports, user, todayStr, setDefaults]);

    // Lưu snapshot sau khi load xong (sau khi isLoading chuyển từ true → false)
    useEffect(() => {
        if (!isLoading && open && selectedMaBC) {
            snapshotRef.current = getCurrentFormData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading, open, selectedMaBC]);

    // Lấy dữ liệu form hiện tại dạng object
    const getCurrentFormData = () => ({
        truongBC, dvtructhuocBC, noiky, ngayky,
        chieucaoTieudeBang, chieucaoDongBang,
        ktLeft, cvLeft, nguoikyLeft,
        ktCenter, cvCenter, nguoikyCenter,
        ktRight, cvRight, nguoikyRight,
    });

    // So sánh dữ liệu hiện tại với snapshot
    const isDirty = () => {
        if (!snapshotRef.current) return false;
        const current = getCurrentFormData();
        return JSON.stringify(current) !== JSON.stringify(snapshotRef.current);
    };

    // Xử lý đóng form với kiểm tra thay đổi
    const handleCloseRequest = () => {
        if (isDirty()) {
            setShowCloseConfirm(true);
        } else {
            onOpenChange(false);
        }
    };

    // Lưu rồi đóng
    const handleSaveAndClose = async () => {
        setShowCloseConfirm(false);
        await handleSave();
        onOpenChange(false);
    };

    // Không lưu, đóng luôn
    const handleDiscardAndClose = () => {
        setShowCloseConfirm(false);
        onOpenChange(false);
    };

    const handleSave = async () => {
        if (!selectedMaBC) {
            toast.error('Vui lòng chọn báo cáo.');
            return;
        }
        const selectedReport = reports.find(r => r.MaBC === selectedMaBC);
        setIsSaving(true);
        try {
            await axiosInstance.put('/print-setup/config', {
                MaBC: selectedMaBC,
                TenBC: selectedReport?.TenBC || '',
                TruongBC: truongBC,
                DvtructhuocBC: dvtructhuocBC,
                Noiky: noiky,
                Ngayky: ngayky,
                ChieucaoTieudeBang: chieucaoTieudeBang,
                ChieucaoDongBang: chieucaoDongBang,
                KTleft: ktLeft, CVleft: cvLeft, NguoikyLeft: nguoikyLeft,
                KTcenter: ktCenter, CVcenter: cvCenter, NguoikyCenter: nguoikyCenter,
                KTright: ktRight, CVright: cvRight, NguoikyRight: nguoikyRight,
            });
            toast.success('Lưu cấu hình thành công!');
            snapshotRef.current = getCurrentFormData(); // Cập nhật snapshot sau khi lưu
            if (onSaveSuccess) onSaveSuccess();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Lỗi khi lưu cấu hình.');
        } finally {
            setIsSaving(false);
        }
    };

    // Styling
    const inputClass = cn(
        "block w-full px-3 py-1.5 text-sm",
        "border border-gray-300 dark:border-gray-600 rounded-lg",
        "bg-white dark:bg-gray-700 dark:text-white",
        "focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30",
        "transition-all duration-200"
    );
    const readonlyClass = cn(inputClass, "bg-gray-100 dark:bg-gray-600 cursor-not-allowed text-gray-500 dark:text-gray-300");
    const labelClass = "text-xs font-medium text-gray-600 dark:text-gray-400 mb-0.5 block";
    const fieldsetClass = "border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2";
    const legendClass = "text-xs font-semibold text-blue-700 dark:text-blue-400 px-1";

    return (
        <>
            <Dialog.Root open={open} onOpenChange={(isOpen) => {
                if (!isOpen) { handleCloseRequest(); return; }
                onOpenChange(isOpen);
            }}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                    <Dialog.Content className={cn(
                        "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
                        "w-[95vw] max-w-3xl max-h-[90vh] overflow-y-auto",
                        "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
                        "p-0 animate-scale-in focus:outline-none"
                    )}>
                        {/* Header */}
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                            <div className="relative z-10">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/15 rounded-xl">
                                            <Printer className="w-5 h-5 text-white" />
                                        </div>
                                        <Dialog.Title className="text-lg font-bold text-white">
                                            TÙY CHỌN IN
                                        </Dialog.Title>
                                    </div>
                                    <Dialog.Description className="text-white/70 text-sm pr-8">
                                        User: <span className="text-white font-medium">{user?.hoTen || '---'}</span>
                                    </Dialog.Description>
                                </div>
                            </div>
                        </div>

                        {/* Close button (header X) */}
                        <button
                            onClick={handleCloseRequest}
                            className="absolute top-3 right-3 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors z-20"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Form Body */}
                        <div className="p-5 space-y-4">
                            {/* Combobox Tên báo cáo */}
                            <div className="flex items-center gap-3">
                                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Tên báo cáo:</label>
                                <select
                                    value={selectedMaBC}
                                    onChange={(e) => setSelectedMaBC(e.target.value)}
                                    className={cn(inputClass, "flex-1")}
                                >
                                    {reports.map(r => (
                                        <option key={r.MaBC} value={r.MaBC}>- {r.TenBC}</option>
                                    ))}
                                </select>
                            </div>

                            {isLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="w-6 h-6 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                                </div>
                            ) : (
                                <>
                                    {/* Row 1: Cấp ban hành + Ngày ký */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <fieldset className={fieldsetClass}>
                                            <legend className={legendClass}>Cấp ban hành</legend>
                                            <div className="space-y-2">
                                                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                                    <input
                                                        type="radio" name="truongBC" checked={truongBC === true}
                                                        onChange={() => setTruongBC(true)}
                                                        className="accent-blue-600"
                                                    />
                                                    Nhà trường
                                                </label>
                                                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                                    <input
                                                        type="radio" name="truongBC" checked={truongBC === false}
                                                        onChange={() => setTruongBC(false)}
                                                        className="accent-blue-600"
                                                    />
                                                    Phòng / Khoa
                                                </label>
                                                <input
                                                    type="text"
                                                    value={dvtructhuocBC}
                                                    onChange={(e) => setDvtructhuocBC(e.target.value)}
                                                    placeholder="Đơn vị trực thuộc"
                                                    className={inputClass}
                                                />
                                            </div>
                                        </fieldset>

                                        <fieldset className={fieldsetClass}>
                                            <legend className={legendClass}>Ngày ký</legend>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <label className="text-xs text-gray-600 dark:text-gray-400 w-16 shrink-0">Nơi ký</label>
                                                    <input type="text" value={noiky} onChange={(e) => setNoiky(e.target.value)} className={cn(inputClass, "flex-1")} />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <label className="text-xs text-gray-600 dark:text-gray-400 w-16 shrink-0">Ngày ký</label>
                                                    <input type="date" value={ngayky} onChange={(e) => setNgayky(e.target.value)} className={cn(inputClass, "w-36")} />
                                                    <button
                                                        type="button"
                                                        onClick={() => setNgayky(new Date().toISOString().slice(0, 10))}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors shrink-0"
                                                        title="Đặt ngày ký về hôm nay"
                                                    >
                                                        <RotateCcw className="w-3 h-3" />
                                                        Hôm nay
                                                    </button>
                                                </div>
                                            </div>
                                        </fieldset>
                                    </div>

                                    {/* Row 2: Khổ giấy + Chiều cao */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <fieldset className={fieldsetClass}>
                                            <legend className={legendClass}>Khổ giấy, kiểu trang</legend>
                                            <div className="space-y-2">
                                                <input type="text" value={khogiay} readOnly className={readonlyClass} />
                                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                                    <label className="flex items-center gap-1.5 cursor-default">
                                                        <input type="radio" checked={trangDung === true} readOnly className="accent-blue-600" />
                                                        Đứng
                                                    </label>
                                                    <label className="flex items-center gap-1.5 cursor-default">
                                                        <input type="radio" checked={trangDung === false} readOnly className="accent-blue-600" />
                                                        Ngang
                                                    </label>
                                                </div>
                                            </div>
                                        </fieldset>

                                        <fieldset className={fieldsetClass}>
                                            <legend className={legendClass}>Chiều cao</legend>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <label className="text-xs text-gray-600 dark:text-gray-400 w-28">Tiêu đề bảng</label>
                                                    <input type="number" value={chieucaoTieudeBang} onChange={(e) => setChieucaoTieudeBang(parseInt(e.target.value) || 0)} className={cn(inputClass, "w-20")} />
                                                    <button
                                                        type="button"
                                                        onClick={() => { setChieucaoTieudeBang(36); setChieucaoDongBang(18); }}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors shrink-0"
                                                        title="Đặt lại chiều cao mặc định (36 / 18)"
                                                    >
                                                        <RotateCcw className="w-3 h-3" />
                                                        Mặc định
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <label className="text-xs text-gray-600 dark:text-gray-400 w-28">Dòng trong bảng</label>
                                                    <input type="number" value={chieucaoDongBang} onChange={(e) => setChieucaoDongBang(parseInt(e.target.value) || 0)} className={cn(inputClass, "w-20")} />
                                                </div>
                                            </div>
                                        </fieldset>
                                    </div>

                                    {/* Row 3: Người ký (Left / Center / Right) */}
                                    <div className="space-y-1">
                                        <p className="text-center text-sm font-bold text-gray-700 dark:text-gray-300">Người ký cuối bảng</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {/* Left */}
                                            <fieldset className="border-2 border-red-400 dark:border-red-500 rounded-lg px-3 py-2">
                                                <legend className="text-xs font-semibold text-red-600 dark:text-red-400 px-1">Left</legend>
                                                <div className="space-y-2">
                                                    <div>
                                                        <label className={labelClass}>TL/KT</label>
                                                        <input type="text" value={ktLeft} onChange={(e) => setKtLeft(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Chức vụ</label>
                                                        <input type="text" value={cvLeft} onChange={(e) => setCvLeft(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Họ và tên</label>
                                                        <input type="text" value={nguoikyLeft} onChange={(e) => setNguoikyLeft(e.target.value)} className={inputClass} />
                                                    </div>
                                                </div>
                                            </fieldset>

                                            {/* Center */}
                                            <fieldset className="border-2 border-red-400 dark:border-red-500 rounded-lg px-3 py-2">
                                                <legend className="text-xs font-semibold text-red-600 dark:text-red-400 px-1">Center</legend>
                                                <div className="space-y-2">
                                                    <div>
                                                        <label className={labelClass}>TL/KT</label>
                                                        <input type="text" value={ktCenter} onChange={(e) => setKtCenter(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Chức vụ</label>
                                                        <input type="text" value={cvCenter} onChange={(e) => setCvCenter(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Họ và tên</label>
                                                        <input type="text" value={nguoikyCenter} onChange={(e) => setNguoikyCenter(e.target.value)} className={inputClass} />
                                                    </div>
                                                </div>
                                            </fieldset>

                                            {/* Right */}
                                            <fieldset className="border-2 border-red-400 dark:border-red-500 rounded-lg px-3 py-2">
                                                <legend className="text-xs font-semibold text-red-600 dark:text-red-400 px-1">Right</legend>
                                                <div className="space-y-2">
                                                    <div>
                                                        <label className={labelClass}>TL/KT</label>
                                                        <input type="text" value={ktRight} onChange={(e) => setKtRight(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Chức vụ</label>
                                                        <input type="text" value={cvRight} onChange={(e) => setCvRight(e.target.value)} className={inputClass} />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Họ và tên</label>
                                                        <input type="text" value={nguoikyRight} onChange={(e) => setNguoikyRight(e.target.value)} className={inputClass} />
                                                    </div>
                                                </div>
                                            </fieldset>
                                        </div>
                                    </div>

                                    {/* Save + Close Buttons */}
                                    <div className="flex justify-center gap-3 pt-2">
                                        <button
                                            onClick={handleSave}
                                            disabled={isSaving}
                                            className={cn(
                                                "inline-flex items-center gap-2 px-8 py-2.5 text-sm font-medium text-white",
                                                "bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl",
                                                "hover:from-emerald-700 hover:to-teal-700",
                                                "shadow-md hover:shadow-lg transition-all duration-200",
                                                "disabled:opacity-50"
                                            )}
                                        >
                                            {isSaving ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Đang lưu...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4" />
                                                    Lưu
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCloseRequest}
                                            className="inline-flex items-center gap-2 px-8 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Đóng
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>

            {/* Confirmation dialog khi đóng mà chưa lưu */}
            <AlertDialog.Root open={showCloseConfirm} onOpenChange={setShowCloseConfirm}>
                <AlertDialog.Portal>
                    <AlertDialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] animate-fade-in" />
                    <AlertDialog.Content className={cn(
                        "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60]",
                        "w-[90vw] max-w-sm bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6",
                        "animate-scale-in focus:outline-none"
                    )}>
                        <AlertDialog.Title className="text-base font-bold text-gray-800 dark:text-gray-100">
                            Chưa lưu thay đổi
                        </AlertDialog.Title>
                        <AlertDialog.Description className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            Các tùy chọn in chưa được lưu, bạn có lưu lại không?
                        </AlertDialog.Description>
                        <div className="flex justify-end gap-3 mt-5">
                            <AlertDialog.Cancel asChild>
                                <button className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                    Hủy
                                </button>
                            </AlertDialog.Cancel>
                            <button
                                onClick={handleDiscardAndClose}
                                className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                            >
                                Không lưu
                            </button>
                            <button
                                onClick={handleSaveAndClose}
                                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                            >
                                Lưu
                            </button>
                        </div>
                    </AlertDialog.Content>
                </AlertDialog.Portal>
            </AlertDialog.Root>
        </>
    );
};

export default PrintSetupModal;
