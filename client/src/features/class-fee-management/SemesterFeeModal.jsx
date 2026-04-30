/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\class-fee-management\SemesterFeeModal.jsx
 * Cập nhật: 20/03/2026
 * - thay đổi cách mở file PDF
 */

import React, { useState, useEffect, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader, Users, User, Hash, Cake, History, Banknote, StickyNote, Landmark, Printer, Save, Info, Calendar, Wallet } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import moment from 'moment-timezone';
import { cn } from '../../lib/utils';
import useAuthStore from '../../store/authStore';
import { generateReceiptPDF } from './ReceiptGenerator';

// --- Helper Components & Functions ---
const FormRow = ({ icon, label, children }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center flex-shrink-0 sm:w-32 mb-1 sm:mb-0">
            {icon && React.cloneElement(icon, { className: "w-4 h-4 text-indigo-500" })}
            <span className="ml-2">{label}:</span>
        </label>
        <div className="w-full">{children}</div>
    </div>
);
const ReadOnlyInput = ({ value }) => (
    <input type="text" value={value || ''} readOnly className="w-full p-2 border-2 border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none text-sm" />
);
const CustomInput = ({ value, onChange, placeholder, type = "text", as: Component = 'input', children, className = "" }) => (
    <Component type={type} value={value} onChange={onChange} className={cn("w-full p-2 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200", className)} placeholder={placeholder}>{children}</Component>
);
const formatCurrency = (value) => { if (value === null || value === undefined) return ''; const num = Number(value); if (isNaN(num)) return ''; if (num === 0) return '0'; return num.toLocaleString('vi-VN'); };

// --- Main Component ---
const SemesterFeeModal = ({ isOpen, onClose, studentData, semesterInfo, classInfo, onSaveSuccess }) => {
    const { user } = useAuthStore();
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [newPayment, setNewPayment] = useState({ soPhieu: '', ngayThu: moment().tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY'), soTien: '', ghiChu: '', lyDo: '', hinhThuc: 'CK qua VCB' });
    const [loading, setLoading] = useState({ history: false, nextReceipt: false });
    const [isSaving, setIsSaving] = useState(false);

    // Sửa lỗi: API fetchHistory
    const fetchHistory = useCallback(() => {
        if (!isOpen || !studentData?.MaSV || !semesterInfo?.maHK) return;
        setLoading(prev => ({ ...prev, history: true }));
        axiosInstance.get('/class-fee-management/tuition-history', { params: { maSV: studentData.MaSV, maHK: semesterInfo.maHK, maKT: '555' } })
            .then(res => setPaymentHistory(res.data.map(item => ({ ...item, Ngaynop: moment(item.Ngaynop).isValid() ? moment(item.Ngaynop).format('DD/MM/YYYY') : '' }))))
            .catch(() => toast.error("Lỗi tải lịch sử thu học phí."))
            .finally(() => setLoading(prev => ({ ...prev, history: false })));
    }, [isOpen, studentData?.MaSV, semesterInfo?.maHK]);

    useEffect(() => {
        if (isOpen) {
            fetchHistory();
            setLoading(prev => ({ ...prev, nextReceipt: true }));
            axiosInstance.get('/class-fee-management/next-receipt-number-by-type', { params: { maLPT: '001' } })
                .then(res => {
                    setPaymentHistory(currentHistory => {
                        const lanThu = (currentHistory.length || 0) + 1;
                        setNewPayment({
                            soPhieu: res.data.nextSoCT,
                            ngayThu: moment().tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY'),
                            soTien: Math.max(0, studentData.HP_ConNo || 0),
                            ghiChu: '',
                            lyDo: lanThu === 1 ? `Học phí: ${semesterInfo.tenHK}` : `Học phí: ${semesterInfo.tenHK} (lần ${lanThu})`,
                            hinhThuc: 'CK qua VCB'
                        });
                        return currentHistory;
                    });
                })
                .catch(() => toast.error("Lỗi khi lấy số phiếu thu."))
                .finally(() => setLoading(prev => ({ ...prev, nextReceipt: false })));
        }
    }, [isOpen, fetchHistory, studentData.HP_ConNo, semesterInfo.tenHK]);


    const handleSoTienChange = (e) => { setNewPayment(prev => ({ ...prev, soTien: e.target.value.replace(/[^0-9]/g, '') })); };

    const performSave = async () => {
        const soTienNum = parseInt(newPayment.soTien, 10);
        if (isNaN(soTienNum) || soTienNum <= 0) { toast.error("Vui lòng nhập số tiền thu hợp lệ."); return null; }
        const payload = { maSV: studentData.MaSV, maHK: semesterInfo.maHK, lan: paymentHistory.length + 1, lyDo: newPayment.lyDo, soCT: newPayment.soPhieu, soTien: soTienNum, ngayNop: newPayment.ngayThu, ghiChu: newPayment.ghiChu, hinhThuc: newPayment.hinhThuc, };
        await axiosInstance.post('/log-action', { Cuaso: "Khoản thu Lớp SH", Congviec: "Thu học phí học kỳ", Ghichu: `Thu HP cho SV: ${studentData.Maso}, Số phiếu: ${payload.soCT}, Số tiền: ${payload.soTien.toLocaleString('vi-VN')}, Lý do: ${payload.lyDo}` });
        await axiosInstance.post('/class-fee-management/semester-fee', payload);
        return payload;
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const savedData = await performSave();
            if (savedData) { toast.success("Lưu phiếu thu thành công!"); onSaveSuccess(); onClose(); }
        } catch (error) { toast.error(error.response?.data?.message || "Lưu phiếu thu thất bại."); }
        finally { setIsSaving(false); }
    };

    const handlePrint = async () => {
        const pdfWindow = window.open('', '_blank');
        if (!pdfWindow) return toast.error("Vui lòng cho phép pop-up để xem biên lai.");
        pdfWindow.document.write('<body><p>Đang tạo biên lai, vui lòng chờ...</p></body>');
        setIsSaving(true);
        try {
            const savedData = await performSave();
            if (savedData) {
                toast.success("Lưu thành công, đang tạo biên lai...");
                const pdfBlob = generateReceiptPDF({
                    soPhieu: savedData.soCT, hoTenSV: `${studentData.Holot} ${studentData.Ten}`, maSoSV: studentData.Maso,
                    ngaySinhSV: moment(studentData.Ngaysinh).format('DD/MM/YYYY'), tenLop: classInfo.tenLop, lyDo: savedData.lyDo,
                    soTien: savedData.soTien, nguoiThu: user.hoTen,
                    hinhThucNop: newPayment.hinhThuc, ngayNop: newPayment.ngayThu
                });
                if (pdfBlob) {
                    pdfWindow.location.href = URL.createObjectURL(pdfBlob);
                } else pdfWindow.close();
                onSaveSuccess(); onClose();
            } else pdfWindow.close();
        } catch (error) {
            toast.error(error.response?.data?.message || "Thao tác thất bại.");
            if (pdfWindow) pdfWindow.close();
        }
        finally { setIsSaving(false); }
    };

    const handlePrintHistoryItem = (item) => {
        const pdfWindow = window.open('', '_blank');
        if (!pdfWindow) return toast.error("Vui lòng cho phép pop-up để xem biên lai.");
        pdfWindow.document.write('<body><p>Đang tạo biên lai, vui lòng chờ...</p></body>');
        try {
            const pdfBlob = generateReceiptPDF({
                soPhieu: item.SoCT,
                hoTenSV: `${studentData.Holot} ${studentData.Ten}`,
                maSoSV: studentData.Maso,
                ngaySinhSV: moment(studentData.Ngaysinh).format('DD/MM/YYYY'),
                tenLop: classInfo.tenLop,
                lyDo: item.Lydo || `Học phí: ${semesterInfo.tenHK} (lần ${item.Lan})`,
                soTien: item.Sotien,
                nguoiThu: item.NguoiThu || user.hoTen,
                hinhThucNop: item.Hinhthucthanhtoan || '',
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
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 w-[95vw] max-w-3xl max-h-[90vh] flex flex-col animate-scale-in">
                    {/* Gradient Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl px-6 py-4 relative overflow-hidden flex-shrink-0">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                    <Wallet className="w-5 h-5" />
                                    THU HỌC PHÍ HỌC KỲ
                                </Dialog.Title>
                                <p className="text-sm text-white/60 mt-0.5">{semesterInfo.tenHK}</p>
                            </div>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                            </Dialog.Close>
                        </div>
                    </div>

                    <div className="flex-grow overflow-y-auto p-4 space-y-4">
                        {/* Student Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                            <FormRow icon={<Users />} label="Tên lớp SH"><ReadOnlyInput value={classInfo.tenLop} /></FormRow>
                            <FormRow icon={<User />} label="Họ và tên SV"><ReadOnlyInput value={`${studentData.Holot} ${studentData.Ten}`} /></FormRow>
                            <FormRow icon={<Hash />} label="Mã số"><ReadOnlyInput value={studentData.Maso} /></FormRow>
                            <FormRow icon={<Cake />} label="Ngày sinh"><ReadOnlyInput value={moment(studentData.Ngaysinh).format('DD/MM/YYYY')} /></FormRow>
                        </div>

                        {/* Fee Details */}
                        <div>
                            <h3 className="font-semibold mb-2 text-sm flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                <Info className="w-4 h-4 text-indigo-500" />Chi tiết học phí cần thu
                            </h3>
                            <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden">
                                <table className="w-full text-xs text-center">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-700/50 border-b-2 border-gray-200 dark:border-gray-600">
                                        <tr><th className="p-2">HP Quy định</th><th className="p-2">Miễn giảm</th><th className="p-2 font-bold">Phải nộp</th><th className="p-2">Đã thu</th><th className="p-2 font-bold">Còn nợ</th></tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-t dark:border-gray-600 font-mono text-sm">
                                            <td className="p-2">{formatCurrency(studentData.HocphiQD)}</td>
                                            <td className="p-2">{formatCurrency(studentData.Miengiam)}</td>
                                            <td className="p-2 font-bold">{formatCurrency(studentData.Phainop)}</td>
                                            <td className="p-2">{formatCurrency(studentData.HP_DaThu)}</td>
                                            <td className={cn("p-2 font-bold", studentData.HP_ConNo > 0 ? "text-red-600" : "text-green-700 bg-green-100 dark:bg-green-900/50")}>{formatCurrency(studentData.HP_ConNo)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Payment History */}
                        <div>
                            <h3 className="font-semibold mb-2 text-sm flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                <History className="w-4 h-4 text-indigo-500" />Danh sách các lần thu
                            </h3>
                            {loading.history ? (
                                <div className="flex justify-center p-4"><Loader className="w-6 h-6 animate-spin text-indigo-500" /></div>
                            ) : (
                                <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden max-h-32 overflow-y-auto">
                                    <table className="w-full text-xs">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-700/50 border-b-2 border-gray-200 dark:border-gray-600">
                                            <tr><th className="p-2 text-center">Lần</th><th className="p-2 text-center">Số phiếu</th><th className="p-2 text-right">Số tiền</th><th className="p-2 text-center">Ngày thu</th><th className="p-2 text-left">Người thu</th><th className="p-2 text-left">Ghi chú</th><th className="p-2 text-center">Thao tác</th></tr>
                                        </thead>
                                        <tbody>
                                            {paymentHistory.map((item) => (
                                                <tr key={item.Lan} className="border-t dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                    <td className="p-2 text-center">{item.Lan}</td><td className="p-2 text-center">{item.SoCT}</td><td className="p-2 text-right">{formatCurrency(item.Sotien)}</td><td className="p-2 text-center">{item.Ngaynop}</td><td className="p-2">{item.NguoiThu || item.MaUser}</td><td className="p-2">{item.Ghichu}</td>
                                                    <td className="p-2 text-center">
                                                        <button onClick={() => handlePrintHistoryItem(item)} className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700 rounded transition-colors" title="In biên lai">
                                                            <Printer className="w-4 h-4 mx-auto" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* New Payment Form */}
                        <div>
                            <h3 className="font-semibold mb-2 border-t-2 border-gray-100 dark:border-gray-600 pt-3 text-sm text-gray-700 dark:text-gray-300">Chi tiết lần nộp</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                <FormRow icon={<Hash />} label="Số phiếu"><ReadOnlyInput value={newPayment.soPhieu} /></FormRow>
                                <FormRow icon={<Calendar />} label="Ngày thu"><ReadOnlyInput value={newPayment.ngayThu} /></FormRow>
                                <FormRow icon={<Banknote />} label="Số tiền thu"><CustomInput type="text" value={formatCurrency(newPayment.soTien)} onChange={handleSoTienChange} className="text-right font-bold text-lg" placeholder="0" /></FormRow>
                                <FormRow icon={<StickyNote />} label="Ghi chú"><CustomInput value={newPayment.ghiChu} onChange={(e) => setNewPayment(p => ({ ...p, ghiChu: e.target.value }))} /></FormRow>
                                <div className="md:col-span-2"><FormRow icon={<StickyNote />} label="Lý do thu"><ReadOnlyInput value={newPayment.lyDo} /></FormRow></div>
                                <FormRow icon={<Landmark />} label="Hình thức"><CustomInput as="select" value={newPayment.hinhThuc} onChange={(e) => setNewPayment(p => ({ ...p, hinhThuc: e.target.value }))}><option>CK qua VCB</option><option>CK qua BIDV</option><option>Tiền mặt</option></CustomInput></FormRow>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 p-4 border-t-2 border-gray-100 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl flex-shrink-0">
                        <button onClick={handlePrint} disabled={isSaving} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 text-sm font-semibold shadow-sm transition-all duration-200">
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />} In phiếu
                        </button>
                        <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-sm font-semibold shadow-sm transition-all duration-200">
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Lưu
                        </button>
                        <Dialog.Close asChild>
                            <button className="flex items-center gap-2 px-4 py-2.5 bg-white text-gray-800 rounded-xl hover:bg-gray-100 border-2 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 text-sm font-semibold transition-all duration-200">Thoát</button>
                        </Dialog.Close>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
export default SemesterFeeModal;
