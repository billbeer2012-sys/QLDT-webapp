/*
* D:\QLDT-app\client\src\features\admissions\ApplicantFeeModal.jsx
* Cập nhật: 03/04/2026
* - Cho phép in lại tại lịch sử lần thu
*/
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader, Users, User, Calendar, Hash, Cake, History, FilePlus, Banknote, StickyNote, Landmark, Printer, Save } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import moment from 'moment-timezone';
import { cn } from '../../lib/utils';
import useAuthStore from '../../store/authStore';
import { generateReceiptPDF } from './ReceiptGenerator-admissions';

// Helper Components
const FormRow = ({ icon, label, children, className = "" }) => (
    <div className={cn("flex flex-col sm:flex-row sm:items-center sm:gap-2", className)}>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center flex-shrink-0 sm:w-32 mb-1 sm:mb-0">
            {icon}
            <span className="ml-2">{label}:</span>
        </label>
        <div className="w-full">
            {children}
        </div>
    </div>
);

const ReadOnlyInput = ({ value }) => (
    <input
        type="text"
        value={value || ''}
        readOnly
        className="w-full p-2 border-2 border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none text-sm"
    />
);

const CustomSelect = ({ value, onChange, disabled, options, className }) => (
    <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={cn("w-full p-2 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200", className)}
    >
        {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
    </select>
);

const CustomInput = ({ value, onChange, placeholder, className, type = "text" }) => (
    <input
        type={type}
        value={value}
        onChange={onChange}
        className={cn("w-full p-2 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200", className)}
        placeholder={placeholder}
    />
);

const ApplicantFeeModal = ({ isOpen, onClose, periodInfo, applicants, selectedApplicantId: initialSelectedId }) => {
    const { user } = useAuthStore();
    const isPeriodLocked = periodInfo?.Lock === 1 || periodInfo?.Lock === true;

    const [feeTypes, setFeeTypes] = useState([]);
    const [paymentHistory, setPaymentHistory] = useState([]);

    const [selectedApplicantId, setSelectedApplicantId] = useState('');
    const [selectedFeeTypeId, setSelectedFeeTypeId] = useState('');
    const [newPayment, setNewPayment] = useState({
        soPhieu: '',
        ngayThu: moment().tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY'),
        soTien: '',
        ghiChu: '',
        lyDo: '',
        hinhThuc: 'CK qua VCB'
    });
    const [loading, setLoading] = useState({
        feeTypes: false,
        history: false,
        nextReceipt: false,
    });
    const [isSaving, setIsSaving] = useState(false);

    const formatCurrency = (value) => {
        if (!value) return '';
        const num = parseInt(value.toString().replace(/[^0-9]/g, ''), 10);
        return isNaN(num) ? '' : num.toLocaleString('vi-VN');
    };

    const handleSoTienChange = (e) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, '');
        setNewPayment(prev => ({ ...prev, soTien: rawValue }));
    };

    const sortedApplicants = useMemo(() => {
        return [...applicants].sort((a, b) => a.Ten.localeCompare(b.Ten) || a.Holot.localeCompare(b.Holot));
    }, [applicants]);

    const selectedApplicant = useMemo(() => sortedApplicants.find(s => s.MaTSXT === selectedApplicantId), [selectedApplicantId, sortedApplicants]);
    const selectedFeeType = useMemo(() => feeTypes.find(f => f.MaKT === selectedFeeTypeId), [selectedFeeTypeId, feeTypes]);

    // Initial load when modal opens
    useEffect(() => {
        if (isOpen) {
            setSelectedApplicantId(initialSelectedId || sortedApplicants[0]?.MaTSXT || '');

            setLoading(prev => ({ ...prev, feeTypes: true }));
            axiosInstance.get('/admissions/other-fee-types')
                .then(res => {
                    setFeeTypes(res.data);
                    if (res.data.length > 0) {
                        setSelectedFeeTypeId(res.data[0].MaKT);
                    }
                })
                .catch(() => toast.error("Lỗi khi tải danh sách khoản thu."))
                .finally(() => setLoading(prev => ({ ...prev, feeTypes: false })));
        }
    }, [isOpen, sortedApplicants, initialSelectedId]);

    // Fetch payment history
    const fetchHistory = useCallback(() => {
        if (isOpen && selectedApplicantId && selectedFeeTypeId) {
            setLoading(prev => ({ ...prev, history: true }));
            const params = { maTSXT: selectedApplicantId, maKT: selectedFeeTypeId };
            axiosInstance.get('/admissions/other-fee-history', { params })
                .then(res => setPaymentHistory(res.data))
                .catch(() => toast.error("Lỗi khi tải lịch sử thu."))
                .finally(() => setLoading(prev => ({ ...prev, history: false })));
        }
    }, [isOpen, selectedApplicantId, selectedFeeTypeId]);

    useEffect(fetchHistory, [fetchHistory]);

    // ĐIỀU CHỈNH: Fetch số phiếu thu mới khi modal mở hoặc khi "Khoản thu" thay đổi
    useEffect(() => {
        // BỔ SUNG: Chỉ chạy khi modal mở và đã có một khoản thu được chọn
        if (isOpen && selectedFeeTypeId) {
            setLoading(prev => ({ ...prev, nextReceipt: true }));
            // SỬA LỖI: Gọi đúng API của 'admissions' để lấy số phiếu thu
            axiosInstance.get('/admissions/next-receipt-number')
                .then(res => setNewPayment(prev => ({ ...prev, soPhieu: res.data.nextSoCT })))
                .catch(() => toast.error("Lỗi khi lấy số phiếu thu."))
                .finally(() => setLoading(prev => ({ ...prev, nextReceipt: false })));
        }
    }, [isOpen, selectedFeeTypeId]); // BỔ SUNG: Thêm selectedFeeTypeId vào dependency array


    // Update "Lý do thu"
    useEffect(() => {
        if (selectedFeeType) {
            setNewPayment(prev => ({ ...prev, lyDo: selectedFeeType.Lydo }));
        }
    }, [selectedFeeType]);

    const writeLog = async (savedData) => {
        try {
            const logPayload = {
                Cuaso: "Khoản thu thí sinh",
                Congviec: selectedFeeType.Khoanthu,
                Ghichu: `${selectedApplicant.Maso}, ${selectedApplicant.Holot} ${selectedApplicant.Ten}, Số phiếu: ${savedData.SoCT}, Số tiền: ${savedData.Sotien.toLocaleString('vi-VN')}, ${savedData.Lydo}`
            };
            await axiosInstance.post('/log-action', logPayload);
        } catch (error) {
            console.error("Ghi log thất bại:", error);
        }
    };

    const performSave = async () => {
        const soTienNum = parseInt(newPayment.soTien, 10);
        if (isNaN(soTienNum) || soTienNum <= 0) {
            toast.error("Vui lòng nhập số tiền thu hợp lệ.");
            return null;
        }
        if (!newPayment.lyDo) {
            toast.error("Không có lý do thu. Vui lòng chọn khoản thu.");
            return null;
        }

        const payload = {
            MaSV: selectedApplicantId,
            MaHK: "000",
            MaKT: selectedFeeTypeId,
            Lan: paymentHistory.length + 1,
            Lydo: newPayment.lyDo,
            SoCT: newPayment.soPhieu,
            Thue: 0,
            Sotien: soTienNum,
            Sotienthu: soTienNum,
            Ngaynop: newPayment.ngayThu,
            Ghichu: newPayment.ghiChu,
            MaLPT: "002",
            Hinhthucthanhtoan: newPayment.hinhThuc
        };

        await axiosInstance.post('/admissions/save-other-fee', payload);
        await writeLog(payload);
        return payload;
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const savedData = await performSave();
            if (savedData) {
                toast.success("Lưu phiếu thu thành công!");
                fetchHistory();
                setNewPayment(prev => ({ ...prev, soTien: '', ghiChu: '' }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lưu phiếu thu thất bại.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveAndPrint = async () => {
        const pdfWindow = window.open('', '_blank');
        if (!pdfWindow) return toast.error("Vui lòng cho phép pop-up để xem biên lai.");
        pdfWindow.document.write('<body><p>Đang tạo biên lai, vui lòng chờ...</p></body>');
        setIsSaving(true);
        try {
            const savedData = await performSave();
            if (savedData) {
                toast.success("Lưu thành công, đang tạo biên lai...");
                const pdfBlob = generateReceiptPDF({
                    soPhieu: savedData.SoCT,
                    hoTenSV: `${selectedApplicant.Holot} ${selectedApplicant.Ten}`,
                    maSoSV: selectedApplicant.Maso,
                    ngaySinhSV: moment(selectedApplicant.Ngaysinh).format('DD/MM/YYYY'),
                    tenLop: periodInfo.DotXT,
                    lyDo: savedData.Lydo,
                    soTien: savedData.Sotien,
                    nguoiThu: user.hoTen,
                    hinhThucNop: newPayment.hinhThuc,
                });
                if (pdfBlob) {
                    pdfWindow.location.href = URL.createObjectURL(pdfBlob);
                } else pdfWindow.close();
                fetchHistory();
                setNewPayment(prev => ({ ...prev, soTien: '', ghiChu: '' }));
            } else pdfWindow.close();
        } catch (error) {
            toast.error(error.response?.data?.message || "Thao tác thất bại.");
            if (pdfWindow) pdfWindow.close();
        } finally {
            setIsSaving(false);
        }
    };

    const handlePrintHistoryItem = (item) => {
        const pdfWindow = window.open('', '_blank');
        if (!pdfWindow) return toast.error("Vui lòng cho phép pop-up để xem biên lai.");
        pdfWindow.document.write('<body><p>Đang tạo biên lai, vui lòng chờ...</p></body>');
        try {
            const pdfBlob = generateReceiptPDF({
                soPhieu: item.SoCT,
                hoTenSV: `${selectedApplicant.Holot} ${selectedApplicant.Ten}`,
                maSoSV: selectedApplicant.Maso,
                ngaySinhSV: moment(selectedApplicant.Ngaysinh).format('DD/MM/YYYY'),
                tenLop: periodInfo.DotXT,
                lyDo: item.Lydo,
                soTien: item.Sotien,
                nguoiThu: item.NguoiThu || item.MaUser,
                hinhThucNop: item.Hinhthucthanhtoan,
                ngayNop: item.Ngaynop,
            });
            if (pdfBlob) {
                pdfWindow.location.href = URL.createObjectURL(pdfBlob);
            } else pdfWindow.close();
        } catch (error) {
            toast.error("Thao tác thất bại.");
            if (pdfWindow) pdfWindow.close();
        }
    };


    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="bg-black/50 backdrop-blur-sm fixed inset-0 z-50 animate-fade-in" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 w-[95vw] max-w-4xl max-h-[90vh] flex flex-col animate-scale-in">
                    {/* Premium gradient header */}
                    <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex justify-between items-center">
                            <Dialog.Title className="text-lg font-bold text-white flex items-center">
                                <FilePlus className="mr-2" />
                                KHOẢN THU THÍ SINH
                            </Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </Dialog.Close>
                        </div>
                    </div>

                    <div className="flex-grow overflow-y-auto p-5 space-y-4">
                        {/* Applicant Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                            <FormRow icon={<Users className="w-4 h-4 text-blue-500" />} label="Khóa tuyển sinh"><ReadOnlyInput value={periodInfo.DotXT} /></FormRow>
                            <FormRow icon={<User className="w-4 h-4 text-indigo-500" />} label="Họ và tên TS">
                                <CustomSelect value={selectedApplicantId} onChange={e => setSelectedApplicantId(e.target.value)} options={sortedApplicants.map(s => ({ value: s.MaTSXT, label: `${s.Holot} ${s.Ten}` }))} />
                            </FormRow>
                            <FormRow icon={<Hash className="w-4 h-4 text-green-500" />} label="Mã số"><ReadOnlyInput value={selectedApplicant?.Maso} /></FormRow>
                            <FormRow icon={<Cake className="w-4 h-4 text-pink-500" />} label="Ngày sinh"><ReadOnlyInput value={selectedApplicant?.Ngaysinh ? moment(selectedApplicant.Ngaysinh).format('DD/MM/YYYY') : ''} /></FormRow>
                        </div>

                        {/* Payment History Table */}
                        <div>
                            <h3 className="font-semibold mb-2 text-sm flex items-center text-gray-700 dark:text-gray-300"><History className="w-4 h-4 mr-2 text-amber-500" />Danh sách các lần thu</h3>
                            <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                                <table className="w-full text-xs">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-700/50 border-b-2 border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <th className="p-1.5 text-center">Stt</th>
                                            <th className="p-1.5 text-center">Số phiếu</th>
                                            <th className="p-1.5 text-right">Số tiền</th>
                                            <th className="p-1.5 text-center">Ngày thu</th>
                                            <th className="p-1.5 text-left">Người thu</th>
                                            <th className="p-1.5 text-left">Lý do thu</th>
                                            <th className="p-1.5 text-left">Ghi chú</th>
                                            <th className="p-1.5 text-center">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paymentHistory.map((item) => (
                                            <tr key={item.Lan} className="border-t dark:border-gray-600">
                                                <td className="p-1.5 text-center">{item.Lan}</td>
                                                <td className="p-1.5 text-center">{item.SoCT}</td>
                                                <td className="p-1.5 text-right">{formatCurrency(item.Sotien)}</td>
                                                <td className="p-1.5 text-center">{item.Ngaynop}</td>
                                                <td className="p-1.5">{item.NguoiThu || item.MaUser}</td>
                                                <td className="p-1.5">{item.Lydo}</td>
                                                <td className="p-1.5">{item.Ghichu}</td>
                                                <td className="p-1.5 text-center">
                                                    <button onClick={() => handlePrintHistoryItem(item)} className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700 rounded transition-colors" title="In biên lai">
                                                        <Printer className="w-4 h-4 mx-auto" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* New Payment Section */}
                        <div className={cn(isPeriodLocked && "opacity-60 pointer-events-none")}>
                            <h3 className="font-semibold mb-3 border-t-2 border-gray-200 dark:border-gray-600 pt-3 text-sm text-gray-700 dark:text-gray-300">Chi tiết lần thu</h3>
                            <div className="md:col-span-2">
                                <FormRow icon={<Banknote className="w-4 h-4" />} label="Khoản thu">
                                    <CustomSelect value={selectedFeeTypeId} onChange={e => setSelectedFeeTypeId(e.target.value)} disabled={loading.feeTypes || isPeriodLocked} options={feeTypes.map(f => ({ value: f.MaKT, label: f.Khoanthu }))} />
                                </FormRow>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-2">
                                <FormRow icon={<Hash className="w-4 h-4" />} label="Số phiếu"><ReadOnlyInput value={newPayment.soPhieu} /></FormRow>
                                <FormRow icon={<Calendar className="w-4 h-4" />} label="Ngày thu"><ReadOnlyInput value={newPayment.ngayThu} /></FormRow>
                                <FormRow icon={<Banknote className="w-4 h-4" />} label="Số tiền thu">
                                    <CustomInput type="text" value={formatCurrency(newPayment.soTien)} onChange={handleSoTienChange} disabled={isPeriodLocked} className="text-right" placeholder="0" />
                                </FormRow>
                                <FormRow icon={<StickyNote className="w-4 h-4" />} label="Ghi chú">
                                    <CustomInput value={newPayment.ghiChu} onChange={(e) => setNewPayment(prev => ({ ...prev, ghiChu: e.target.value }))} disabled={isPeriodLocked} />
                                </FormRow>
                                <div className="md:col-span-2">
                                    <FormRow icon={<StickyNote className="w-4 h-4" />} label="Lý do thu">
                                        <CustomInput value={newPayment.lyDo} onChange={(e) => setNewPayment(prev => ({ ...prev, lyDo: e.target.value }))} disabled={isPeriodLocked} />
                                    </FormRow>
                                </div>
                                <FormRow icon={<Landmark className="w-4 h-4" />} label="Hình thức">
                                    <CustomSelect value={newPayment.hinhThuc} onChange={(e) => setNewPayment(prev => ({ ...prev, hinhThuc: e.target.value }))} disabled={isPeriodLocked} options={[{ value: 'CK qua VCB', label: 'CK qua VCB' }, { value: 'CK qua BIDV', label: 'CK qua BIDV' }, { value: 'Tiền mặt', label: 'Tiền mặt' }]} />
                                </FormRow>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 p-4 border-t-2 border-gray-200 dark:border-gray-600 flex-shrink-0 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        <button onClick={handleSaveAndPrint} disabled={isSaving || isPeriodLocked} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 text-sm shadow-sm transition-all duration-200">
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                            In & Lưu
                        </button>
                        <button onClick={handleSave} disabled={isSaving || isPeriodLocked} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-sm shadow-sm transition-all duration-200">
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Lưu
                        </button>
                        <Dialog.Close asChild>
                            <button className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-xl hover:bg-gray-100 border-2 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 text-sm transition-all duration-200">Thoát</button>
                        </Dialog.Close>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default ApplicantFeeModal;