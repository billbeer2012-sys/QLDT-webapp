/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\class-fee-management\ResitAndRetakeFeeModal.jsx
 * Cập nhật: 20/03/2026
 * - thay đổi cách mở file PDF
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader, Users, User, Hash, Cake, History, Banknote, StickyNote, Landmark, Printer, Save, FileText, BookHeart, Calendar, RefreshCw } from 'lucide-react';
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
            {icon && React.cloneElement(icon, { className: "w-4 h-4 text-amber-500" })}
            <span className="ml-2">{label}:</span>
        </label>
        <div className="w-full">{children}</div>
    </div>
);
const ReadOnlyInput = ({ value, className }) => (
    <input type="text" value={value ?? ''} readOnly className={cn("w-full p-2 border-2 border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none text-sm", className)} />
);
const CustomInput = ({ value, onChange, placeholder, type = "text", as: Component = 'input', children, className = "", ...rest }) => (
    <Component type={type} value={value} onChange={onChange} className={cn("w-full p-2 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200", className)} placeholder={placeholder} {...rest}>{children}</Component>
);
const formatCurrency = (value) => { if (value === null || value === undefined) return ''; const num = parseInt(String(value).replace(/[^0-9]/g, ''), 10); return isNaN(num) ? '' : num.toLocaleString('vi-VN'); };

// --- Main Component ---
const ResitAndRetakeFeeModal = ({ isOpen, onClose, studentData, semesterInfo, classInfo, onSaveSuccess }) => {
    const { user } = useAuthStore();
    const [subjects, setSubjects] = useState([]);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [selectedFeeType, setSelectedFeeType] = useState('666'); // 666: Học lại, 777: Thi lại
    const [selectedSubjectId, setSelectedSubjectId] = useState('');
    const [donGia, setDonGia] = useState(10000);
    const [newPayment, setNewPayment] = useState({ soPhieu: '', ngayThu: moment().tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY'), soTien: '', ghiChu: '', lyDo: '', hinhThuc: 'CK qua VCB' });
    const [loading, setLoading] = useState({ subjects: false, history: false, nextReceipt: false });
    const [isSaving, setIsSaving] = useState(false);

    const selectedSubject = useMemo(() => subjects.find(s => s.MaLHP === selectedSubjectId), [selectedSubjectId, subjects]);

    useEffect(() => {
        if (!isOpen) return;
        setLoading(p => ({ ...p, subjects: true }));
        axiosInstance.get('/class-fee-management/subjects-for-resit', { params: { maSV: studentData.MaSV } })
            .then(res => {
                setSubjects(res.data);
                if (res.data.length > 0) setSelectedSubjectId(res.data[0].MaLHP);
                else setSelectedSubjectId('');
            })
            .catch(() => toast.error("Lỗi khi tải danh sách học phần."))
            .finally(() => setLoading(p => ({ ...p, subjects: false })));
    }, [isOpen, studentData.MaSV]);

    const fetchHistory = useCallback(() => {
        if (!isOpen || !studentData?.MaSV || !semesterInfo?.maHK || !selectedFeeType) return;
        setLoading(p => ({ ...p, history: true }));
        axiosInstance.get('/class-fee-management/tuition-history', { params: { maSV: studentData.MaSV, maHK: semesterInfo.maHK, maKT: selectedFeeType } })
            .then(res => setPaymentHistory(res.data))
            .catch(() => toast.error("Lỗi khi tải lịch sử thu."))
            .finally(() => setLoading(p => ({ ...p, history: false })));
    }, [isOpen, studentData?.MaSV, semesterInfo?.maHK, selectedFeeType]);

    useEffect(fetchHistory, [fetchHistory]);

    useEffect(() => { setDonGia(selectedFeeType === '666' ? 10000 : 50000); }, [selectedFeeType]);

    useEffect(() => {
        if (!selectedSubject) { setNewPayment(p => ({ ...p, soTien: 0, lyDo: '' })); return; }
        let defaultAmount = 0; let prefix = '';
        if (selectedFeeType === '666') { defaultAmount = (selectedSubject.Tongsotiet || 0) * donGia; prefix = 'HPhí học lại:'; }
        else { defaultAmount = donGia; prefix = 'LPhí thi lại:'; }
        const lyDo = `${prefix} ${selectedSubject.Hocphan} (tc: ${selectedSubject.SoTC} / tiết: ${selectedSubject.Tongsotiet})`;
        setNewPayment(p => ({ ...p, soTien: defaultAmount, lyDo }));
    }, [selectedFeeType, selectedSubject, donGia]);

    useEffect(() => {
        const maLPT = selectedFeeType === '666' ? '001' : '002';
        setLoading(p => ({ ...p, nextReceipt: true }));
        axiosInstance.get('/class-fee-management/next-receipt-number-by-type', { params: { maLPT } })
            .then(res => setNewPayment(p => ({ ...p, soPhieu: res.data.nextSoCT, ngayThu: moment().tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY') })))
            .catch(() => toast.error("Lỗi khi lấy số phiếu thu."))
            .finally(() => setLoading(p => ({ ...p, nextReceipt: false })));
    }, [selectedFeeType, paymentHistory]);

    const handleValueChange = (setter) => (e) => { setter(e.target.value.replace(/[^0-9]/g, '')); };

    const performSave = async () => {
        const soTienNum = parseInt(newPayment.soTien, 10);
        if (isNaN(soTienNum) || soTienNum <= 0) { toast.error("Vui lòng nhập số tiền thu hợp lệ."); return null; }
        if (!newPayment.lyDo) { toast.error("Không có lý do thu. Vui lòng chọn học phần."); return null; }
        const payload = { maSV: studentData.MaSV, maHK: semesterInfo.maHK, maKT: selectedFeeType, lan: paymentHistory.length + 1, lyDo: newPayment.lyDo, soCT: newPayment.soPhieu, soTien: soTienNum, ngayNop: newPayment.ngayThu, ghiChu: newPayment.ghiChu, hinhThuc: newPayment.hinhThuc, ...(selectedFeeType === '777' && { lanthi: 2 }) };
        await axiosInstance.post('/log-action', { Cuaso: "Khoản thu Lớp SH", Congviec: selectedFeeType === '666' ? "Thu HP học lại" : "Thu LP thi lại", Ghichu: `Thu cho SV: ${studentData.Maso}, Số phiếu: ${payload.soCT}, Số tiền: ${payload.soTien.toLocaleString('vi-VN')}` });
        await axiosInstance.post('/class-fee-management/resit-fee', payload);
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
                lyDo: item.Lydo,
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
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 w-[95vw] max-w-4xl max-h-[90vh] flex flex-col animate-scale-in">
                    {/* Gradient Header */}
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-t-2xl px-6 py-4 relative overflow-hidden flex-shrink-0">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                    <RefreshCw className="w-5 h-5" />
                                    THU HỌC PHÍ HỌC LẠI - LỆ PHÍ THI LẠI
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

                        {/* Fee Type & Unit Price */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                            <FormRow icon={<Banknote />} label="Khoản thu"><CustomInput as="select" value={selectedFeeType} onChange={e => setSelectedFeeType(e.target.value)}><option value="666">Học phí học lại</option><option value="777">Lệ phí thi lại</option></CustomInput></FormRow>
                            <FormRow icon={<Banknote />} label="Đơn giá"><CustomInput type="text" value={formatCurrency(donGia)} onChange={handleValueChange(setDonGia)} className="text-right" /></FormRow>
                        </div>

                        {/* Subject Select */}
                        <div className="md:col-span-2">
                            <FormRow icon={<FileText />} label="Học phần">
                                <CustomInput as="select" value={selectedSubjectId} onChange={e => setSelectedSubjectId(e.target.value)} disabled={loading.subjects || subjects.length === 0}>
                                    {loading.subjects ? <option>Đang tải...</option> : subjects.length > 0 ? subjects.map(s => <option key={s.MaLHP} value={s.MaLHP}>{s.DisplayText}</option>) : <option>Không có học phần</option>}
                                </CustomInput>
                            </FormRow>
                        </div>

                        {/* Subject Details */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-4 gap-y-2 text-sm">
                            <div className="flex items-center gap-2"><strong className="text-gray-500">Số TC:</strong><ReadOnlyInput value={selectedSubject?.SoTC} className="!w-20 text-center" /></div>
                            <div className="flex items-center gap-2"><strong className="text-gray-500">Số tiết:</strong><ReadOnlyInput value={selectedSubject?.Tongsotiet} className="!w-20 text-center" /></div>
                            <div className="flex items-center gap-2"><strong className="text-gray-500">Đ10:</strong><ReadOnlyInput value={selectedSubject?.DHP?.toFixed(2)} className="!w-20 text-center" /></div>
                            <div className="flex items-center gap-2"><strong className="text-gray-500">Đ4:</strong><ReadOnlyInput value={selectedSubject?.DHPBon} className="!w-20 text-center" /></div>
                            <div className="flex items-center gap-2"><strong className="text-gray-500">Chữ:</strong><ReadOnlyInput value={selectedSubject?.DHPChu} className="!w-20 text-center" /></div>
                        </div>

                        {/* Payment History */}
                        <div>
                            <h3 className="font-semibold mb-2 text-sm flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                                <History className="w-4 h-4 text-amber-500" />Danh sách các lần thu
                            </h3>
                            <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                                {loading.history ? (
                                    <div className="p-4 text-center"><Loader className="animate-spin text-amber-500 mx-auto" /></div>
                                ) : (
                                    <table className="w-full text-xs">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-700/50 border-b-2 border-gray-200 dark:border-gray-600">
                                            <tr><th className="p-2 text-center">Lần</th><th className="p-2 text-center">Số phiếu</th><th className="p-2 text-right">Số tiền</th><th className="p-2 text-center">Ngày thu</th><th className="p-2 text-left">Người thu</th><th className="p-2 text-left">Lý do</th><th className="p-2 text-center">Thao tác</th></tr>
                                        </thead>
                                        <tbody>
                                            {paymentHistory.map(item => (
                                                <tr key={item.Lan} className="border-t dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                    <td className="p-2 text-center">{item.Lan}</td><td className="p-2 text-center">{item.SoCT}</td><td className="p-2 text-right">{formatCurrency(item.Sotien)}</td><td className="p-2 text-center">{item.Ngaynop}</td><td className="p-2">{item.NguoiThu || item.MaUser}</td><td className="p-2">{item.Lydo}</td>
                                                    <td className="p-2 text-center">
                                                        <button onClick={() => handlePrintHistoryItem(item)} className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700 rounded transition-colors" title="In biên lai">
                                                            <Printer className="w-4 h-4 mx-auto" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                        {/* New Payment Form */}
                        <div>
                            <h3 className="font-semibold mb-2 border-t-2 border-gray-100 dark:border-gray-600 pt-3 text-sm text-gray-700 dark:text-gray-300">Chi tiết lần thu</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                <FormRow icon={<Hash />} label="Số phiếu"><ReadOnlyInput value={newPayment.soPhieu} /></FormRow>
                                <FormRow icon={<Calendar />} label="Ngày thu"><ReadOnlyInput value={newPayment.ngayThu} /></FormRow>
                                <FormRow icon={<Banknote />} label="Số tiền thu"><CustomInput type="text" value={formatCurrency(newPayment.soTien)} onChange={(e) => setNewPayment(p => ({ ...p, soTien: e.target.value.replace(/[^0-9]/g, '') }))} className="text-right font-bold text-lg" /></FormRow>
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
export default ResitAndRetakeFeeModal;
