/*
* D:\QLDT-app\client\src\pages\PermissionsPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient page header (Slate -> Blue for security theme)
* - Premium control panel with rounded-2xl container
* - Upgraded checkboxes (custom styled)
* - Gradient table header, improved row styling
* - Premium action buttons
*/
import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { Loader, Users, Save, X, Eye, EyeOff, KeyRound, ShieldAlert, University, Search, ShieldCheck } from 'lucide-react';
import useAuthStore from '../store/authStore';
import ConfirmationModal from '../components/ui/ConfirmationModal.jsx';

// Component con cho checkbox
const PermissionCheckbox = ({ checked, onChange }) => (
    <div className="flex items-center justify-center">
        <input
            type="checkbox"
            checked={!!checked}
            onChange={onChange}
            className="w-5 h-5 rounded border-2 border-gray-300 text-blue-600 focus:ring-blue-500/20 focus:ring-offset-0 cursor-pointer transition-all duration-200 checked:bg-blue-600 checked:border-blue-600 hover:border-blue-400"
        />
    </div>
);

// Component chính của trang Phân quyền
const PermissionsPage = () => {
    const { isAdmin } = useAuthStore();
    const [users, setUsers] = useState([]);
    const [originalUsers, setOriginalUsers] = useState([]);
    const [donviList, setDonviList] = useState([]);
    const [selectedDonvi, setSelectedDonvi] = useState('<ALL>');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [modalState, setModalState] = useState({
        isOpen: false,
        title: '',
        description: '',
        onConfirm: () => { },
    });

    useEffect(() => {
        const fetchData = async () => {
            if (!isAdmin) {
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const [usersRes, donviRes] = await Promise.all([
                    axiosInstance.get('/permissions/users'),
                    axiosInstance.get('/permissions/donvi')
                ]);

                const usersDataRaw = Array.isArray(usersRes.data) ? usersRes.data : [];
                const usersData = usersDataRaw.map(u => ({ ...u, Matkhau: u.Matkhau || '' }));
                setUsers(usersData);
                setOriginalUsers(JSON.parse(JSON.stringify(usersData)));

                const donviData = Array.isArray(donviRes.data) ? donviRes.data : [];
                setDonviList([{ MaDV: '<ALL>', Donvi: '<Tất cả đơn vị>' }, ...donviData]);
            } catch (error) {
                console.error("Lỗi tải dữ liệu phân quyền:", error);
                toast.error(error.response?.data?.message || "Không thể tải dữ liệu phân quyền.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [isAdmin]);

    const filteredUsers = useMemo(() => {
        return users
            .filter(u => selectedDonvi === '<ALL>' || u.MaDV === selectedDonvi)
            .filter(u =>
                (u.Holot + ' ' + u.Ten).toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [users, selectedDonvi, searchTerm]);

    const hasChanges = useMemo(() => {
        return JSON.stringify(users) !== JSON.stringify(originalUsers);
    }, [users, originalUsers]);

    const handlePermissionChange = (maGV, permissionKey, isChecked) => {
        setUsers(currentUsers =>
            currentUsers.map(user =>
                user.MaGV === maGV ? { ...user, [permissionKey]: isChecked ? 1 : null } : user
            )
        );
    };

    const handleSave = async () => {
        const changedUsers = users.filter(user => {
            const originalUser = originalUsers.find(ou => ou.MaGV === user.MaGV);
            return JSON.stringify(user) !== JSON.stringify(originalUser);
        });

        if (changedUsers.length === 0) {
            toast("Không có thay đổi nào để lưu.", { icon: '💡' });
            return;
        }

        setSaving(true);
        try {
            await axiosInstance.post('/permissions/update', changedUsers);
            toast.success('Cập nhật quyền thành công!');
            setOriginalUsers(JSON.parse(JSON.stringify(users)));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Cập nhật quyền thất bại.');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setUsers(JSON.parse(JSON.stringify(originalUsers)));
        toast.error('Đã hủy bỏ mọi thay đổi.');
    };

    const handleResetPassword = async (maGV, hoTen) => {
        setModalState({
            isOpen: true,
            title: 'Xác nhận Reset mật khẩu',
            message: `Bạn có chắc chắn muốn reset mật khẩu cho giảng viên ${hoTen} về mặc định "vkc1234@" không?`,
            confirmText: 'Reset mật khẩu',
            cancelText: 'Hủy',
            variant: 'warning',
            onConfirm: async () => {
                setModalState(prev => ({ ...prev, isLoading: true }));
                try {
                    const response = await axiosInstance.post('/permissions/reset-password', { maGV });
                    toast.success(response.data.message || 'Reset mật khẩu thành công!');
                    setModalState(prev => ({ ...prev, isOpen: false, isLoading: false }));
                } catch (error) {
                    toast.error(error.response?.data?.message || 'Lỗi khi reset mật khẩu.');
                    setModalState(prev => ({ ...prev, isOpen: false, isLoading: false }));
                }
            }
        });
    };

    if (!isAdmin) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-red-100">
                <ShieldAlert className="w-20 h-20 text-red-500 mb-4" />
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Truy cập bị từ chối</h2>
                <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">Bạn không có quyền truy cập chức năng này. Vui lòng liên hệ quản trị viên.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full">
                <Loader className="w-10 h-10 animate-spin text-blue-600 mb-2" />
                <span className="text-sm text-gray-500">Đang tải dữ liệu phân quyền...</span>
            </div>
        );
    }

    const permissionColumns = [
        { key: 'isAdmin', label: 'Admin' },
        { key: 'isVC', label: 'CBVC' },
        { key: 'Nhapdiem', label: 'G.Viên' },
        { key: 'isXepTKB', label: 'XếpTKB' },
        { key: 'isKhaothi', label: 'K.Thí' },
        { key: 'isHssv', label: 'HSSV' },
        { key: 'isTuyensinh', label: 'T.Sinh' },
        { key: 'isKetoan', label: 'K.Toán' },
    ];

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-100 dark:bg-gray-900">
            <ConfirmationModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
                onConfirm={modalState.onConfirm}
                title={modalState.title}
                message={modalState.message}
                confirmText={modalState.confirmText}
                cancelText={modalState.cancelText}
                variant={modalState.variant}
                isLoading={modalState.isLoading}
            />

            {/* Premium Page Header */}
            <div className="mb-4">
                <div className="bg-gradient-to-r from-slate-800 via-blue-900 to-indigo-900 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-3">
                        <ShieldCheck className="w-8 h-8 text-blue-300" />
                        QUẢN LÝ PHÂN QUYỀN
                    </h1>
                </div>
            </div>

            {/* Control Panel */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4 p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto flex-grow">
                    <div className="relative w-full sm:w-1/3 min-w-[200px]">
                        <University className="w-5 h-5 text-gray-500 absolute top-1/2 left-3 -translate-y-1/2" />
                        <select value={selectedDonvi} onChange={e => setSelectedDonvi(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 appearance-none bg-white text-sm font-medium">
                            {donviList.map(dv => <option key={dv.MaDV} value={dv.MaDV}>{dv.Donvi}</option>)}
                        </select>
                    </div>
                    <div className="relative w-full sm:w-2/3">
                        <Search className="w-5 h-5 text-gray-500 absolute top-1/2 left-3 -translate-y-1/2" />
                        <input type="text" placeholder="Tìm kiếm theo họ tên, mã giảng viên..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm" />
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
                    <button onClick={() => setShowPassword(s => !s)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 text-gray-700 dark:text-gray-200">
                        {showPassword ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
                        {showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    </button>
                    {hasChanges && (
                        <button onClick={handleCancel} disabled={saving} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white border-2 border-yellow-500/50 text-yellow-600 rounded-xl hover:bg-yellow-50 dark:bg-gray-700 dark:text-yellow-400 dark:hover:bg-gray-600 transition-all duration-200">
                            <X className="w-4 h-4" /> Hủy
                        </button>
                    )}
                    <button onClick={handleSave} disabled={!hasChanges || saving} className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:shadow-none transition-all duration-200">
                        {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </div>

            <div className="flex-grow overflow-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 relative">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gradient-to-r from-gray-700 to-gray-800 text-white sticky top-0 z-10">
                        <tr>
                            <th className="px-4 py-3.5 text-center text-xs font-semibold uppercase tracking-wider w-12 border-r border-gray-600">STT</th>
                            <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-32 border-r border-gray-600">Mã số</th>
                            <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider min-w-[200px] border-r border-gray-600">Họ và Tên</th>
                            <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-32 border-r border-gray-600">Mật khẩu</th>
                            {permissionColumns.map(p => (
                                <th key={p.key} className="px-2 py-3.5 text-center text-xs font-semibold uppercase tracking-wider border-r border-gray-600 last:border-0 w-20">{p.label}</th>
                            ))}
                            <th className="px-4 py-3.5 text-center text-xs font-semibold uppercase tracking-wider w-24 sticky right-0 bg-gray-800 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.3)]">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                        {filteredUsers.map((user, index) => (
                            <tr key={user.MaGV} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors duration-150 group">
                                <td className="px-4 py-3 text-center text-sm text-gray-500 dark:text-gray-400 bg-gray-50/50 group-hover:bg-transparent">{index + 1}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-blue-600 dark:text-blue-400 font-mono">{user.Maso}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{user.Holot} {user.Ten}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono bg-gray-50/50 group-hover:bg-transparent">
                                    {showPassword ? <span className="text-gray-800 dark:text-gray-200 bg-yellow-100 dark:bg-yellow-900/30 px-1 rounded">{user.Matkhau}</span> : '••••••••'}
                                </td>
                                {permissionColumns.map(p => (
                                    <td key={p.key} className="px-2 py-3 whitespace-nowrap text-center">
                                        <PermissionCheckbox
                                            checked={user[p.key]}
                                            onChange={e => handlePermissionChange(user.MaGV, p.key, e.target.checked)}
                                        />
                                    </td>
                                ))}
                                <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium sticky right-0 bg-white dark:bg-gray-800 group-hover:bg-blue-50/50 dark:group-hover:bg-gray-800 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.05)]">
                                    <button
                                        onClick={() => handleResetPassword(user.MaGV, `${user.Holot} ${user.Ten}`)}
                                        className="p-1.5 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200 shadow-sm border border-transparent hover:border-red-600"
                                        title="Reset mật khẩu về mặc định"
                                    >
                                        <KeyRound className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium text-lg">Không tìm thấy người dùng phù hợp.</p>
                        <p className="text-sm text-gray-400">Thử thay đổi bộ lọc tìm kiếm hoặc đơn vị.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PermissionsPage;
