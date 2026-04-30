/*
* Đường dẫn file: D:\QLDT-app\client\src\pages\FeeNotificationSetupPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient card header (Blue -> Indigo)
* - Premium rounded-2xl container with shadow-xl
* - Upgraded inputs (border-2, focus ring, icons)
* - Organized grid layout
* - Premium action buttons
*/
import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import toast from 'react-hot-toast';
import { Save, Loader2, Calendar as CalendarIcon, Building2, FileText, GraduationCap, FilePenLine, BellRing } from 'lucide-react';
import moment from 'moment';
import { usePageLogger } from '../hooks/usePageLogger';

const FeeNotificationSetupPage = () => {
    usePageLogger('Thông báo học phí');

    const [formData, setFormData] = useState({
        MaHK: '',
        SoTB: '',
        NgayTB: '',
        NgayBatdau: '',
        NgayKetthuc: '',
        BankID: '',
        Ghichu: ''
    });
    const [semesters, setSemesters] = useState([]);
    const [banks, setBanks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [settingsRes, semestersRes, banksRes] = await Promise.all([
                axiosInstance.get('/fee-notification/settings'),
                axiosInstance.get('/fee-notification/semesters'),
                axiosInstance.get('/fee-notification/banks')
            ]);

            const settingsData = settingsRes.data;
            setFormData({
                MaHK: settingsData.MaHK || '',
                SoTB: settingsData.SoTB || '',
                NgayTB: settingsData.NgayTB ? moment(settingsData.NgayTB).format('YYYY-MM-DD') : '',
                NgayBatdau: settingsData.NgayBatdau ? moment(settingsData.NgayBatdau).format('YYYY-MM-DD') : '',
                NgayKetthuc: settingsData.NgayKetthuc ? moment(settingsData.NgayKetthuc).format('YYYY-MM-DD') : '',
                BankID: settingsData.BankID || '',
                Ghichu: settingsData.Ghichu || ''
            });

            setSemesters(semestersRes.data);
            setBanks(banksRes.data);

        } catch (error) {
            console.error("Lỗi khi tải dữ liệu:", error);
            toast.error(error.response?.data?.message || "Không thể tải dữ liệu cần thiết.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        // Validation basic
        for (const key in formData) {
            if (key !== 'Ghichu' && !formData[key]) {
                toast.error('Vui lòng điền đầy đủ các trường thông tin bắt buộc.');
                setIsSaving(false);
                return;
            }
        }

        const toastId = toast.loading('Đang lưu thay đổi...');
        try {
            const payload = {
                ...formData,
                NgayTB: moment(formData.NgayTB).toISOString(),
                NgayBatdau: moment(formData.NgayBatdau).toISOString(),
                NgayKetthuc: moment(formData.NgayKetthuc).toISOString(),
            };
            await axiosInstance.put('/fee-notification/settings', payload);
            toast.success('Cập nhật thông báo thành công!', { id: toastId });
        } catch (error) {
            console.error("Lỗi khi lưu dữ liệu:", error);
            toast.error(error.response?.data?.message || "Có lỗi xảy ra khi lưu.", { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-2" />
                <span className="text-sm text-gray-500">Đang tải dữ liệu thiết lập...</span>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 md:p-8 h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900 overflow-y-auto">
            <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden my-auto">
                {/* Header Gradient */}
                <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-8 py-6 relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />

                    <div className="relative z-10 flex items-center gap-4">
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm shadow-inner">
                            <BellRing className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white uppercase tracking-wide">
                                Thiết lập thông báo thu học phí
                            </h1>
                            <p className="text-blue-100 text-sm font-medium">Cấu hình các tham số cho thông báo học phí toàn trường</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSave} className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Cột trái */}
                        <div className="space-y-6">
                            {/* Học kỳ */}
                            <div>
                                <label htmlFor="MaHK" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4 text-blue-500" /> Học kỳ <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        id="MaHK"
                                        name="MaHK"
                                        value={formData.MaHK}
                                        onChange={handleInputChange}
                                        className="w-full pl-4 pr-10 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 appearance-none font-medium"
                                    >
                                        <option value="">-- Chọn học kỳ --</option>
                                        {semesters.map(semester => (
                                            <option key={semester.MaHK} value={semester.MaHK}>{semester.Hocky}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>

                            {/* Số thông báo */}
                            <div>
                                <label htmlFor="SoTB" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-indigo-500" /> Số thông báo <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="SoTB"
                                    name="SoTB"
                                    value={formData.SoTB}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all duration-200 font-medium"
                                    placeholder="VD: 123/TB-VKC"
                                />
                            </div>

                            {/* Ngày ký TB */}
                            <div>
                                <label htmlFor="NgayTB" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <FilePenLine className="w-4 h-4 text-orange-500" /> Ngày ký thông báo <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="NgayTB"
                                    name="NgayTB"
                                    value={formData.NgayTB}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all duration-200 font-medium"
                                />
                            </div>
                        </div>

                        {/* Cột phải */}
                        <div className="space-y-6">
                            {/* Ngày bắt đầu */}
                            <div>
                                <label htmlFor="NgayBatdau" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4 text-green-500" /> Ngày bắt đầu thu <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="NgayBatdau"
                                    name="NgayBatdau"
                                    value={formData.NgayBatdau}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all duration-200 font-medium"
                                />
                            </div>

                            {/* Ngày kết thúc */}
                            <div>
                                <label htmlFor="NgayKetthuc" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4 text-red-500" /> Ngày hết hạn thu <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="NgayKetthuc"
                                    name="NgayKetthuc"
                                    value={formData.NgayKetthuc}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all duration-200 font-medium"
                                />
                            </div>

                            {/* Thu vào tài khoản */}
                            <div>
                                <label htmlFor="BankID" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <Building2 className="w-4 h-4 text-purple-500" /> Thu vào tài khoản <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        id="BankID"
                                        name="BankID"
                                        value={formData.BankID}
                                        onChange={handleInputChange}
                                        className="w-full pl-4 pr-10 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all duration-200 appearance-none font-medium text-sm"
                                    >
                                        <option value="">-- Chọn tài khoản ngân hàng --</option>
                                        {banks.map(bank => (
                                            <option key={bank.BankID} value={bank.BankID}>
                                                {`${bank.BankName} (${bank.AccountNo})`}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Ghi chú - Full width */}
                    <div className="mt-6">
                        <label htmlFor="Ghichu" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Ghi chú bổ sung</label>
                        <textarea
                            id="Ghichu"
                            name="Ghichu"
                            value={formData.Ghichu}
                            onChange={handleInputChange}
                            rows={3}
                            className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 font-medium"
                            placeholder="Nhập nội dung ghi chú nếu có..."
                        ></textarea>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-70 disabled:shadow-none transition-all duration-200 transform active:scale-[0.98]"
                        >
                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            <span>{isSaving ? 'Đang lưu thiết lập...' : 'Lưu thiết lập'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FeeNotificationSetupPage;
