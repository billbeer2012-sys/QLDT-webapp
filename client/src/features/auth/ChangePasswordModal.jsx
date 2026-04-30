/*
 * D:\QLDT-app\client\src\features\auth\ChangePasswordModal.jsx
 * Cập nhật: 10/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Upgraded overlay với backdrop blur
 * - Premium form inputs với rounded-xl
 * - Gradient header và buttons
 * - Animations
 */
import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Lock, KeyRound } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

const ChangePasswordModal = ({ open, onOpenChange }) => {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const resetForm = () => {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setIsLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error('Mật khẩu mới không khớp.');
            return;
        }
        if (newPassword.length < 6) {
            toast.error('Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axiosInstance.post('/auth/change-password', { oldPassword, newPassword });
            toast.success(response.data.message);
            resetForm();
            onOpenChange(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputClass = cn(
        "mt-1.5 block w-full px-4 py-2.5 text-sm",
        "border-2 border-gray-200 dark:border-gray-600 rounded-xl",
        "bg-white dark:bg-gray-700 dark:text-white",
        "focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
        "transition-all duration-200",
        "placeholder-gray-400 dark:placeholder-gray-500"
    );

    return (
        <Dialog.Root open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm();
            onOpenChange(isOpen);
        }}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className={cn(
                    "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
                    "w-[90vw] max-w-md",
                    "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
                    "p-0 animate-scale-in focus:outline-none"
                )}>
                    {/* Header with gradient */}
                    <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/15 rounded-xl">
                                    <Lock className="w-5 h-5 text-white" />
                                </div>
                                <Dialog.Title className="text-lg font-bold text-white">
                                    Đổi mật khẩu
                                </Dialog.Title>
                            </div>
                            <Dialog.Description className="text-white/60 text-sm mt-2 ml-12">
                                Cập nhật mật khẩu mới cho tài khoản của bạn.
                            </Dialog.Description>
                        </div>
                    </div>

                    {/* Close button */}
                    <Dialog.Close asChild>
                        <button className="absolute top-3 right-3 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </Dialog.Close>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                <KeyRound className="w-4 h-4 inline mr-1.5 text-gray-400" />
                                Mật khẩu cũ
                            </label>
                            <input
                                type="password"
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                required
                                placeholder="Nhập mật khẩu hiện tại"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                <Lock className="w-4 h-4 inline mr-1.5 text-gray-400" />
                                Mật khẩu mới
                            </label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                placeholder="Ít nhất 6 ký tự"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                <Lock className="w-4 h-4 inline mr-1.5 text-gray-400" />
                                Xác nhận mật khẩu mới
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                placeholder="Nhập lại mật khẩu mới"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Dialog.Close asChild>
                                <button
                                    type="button"
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200"
                                >
                                    Trở về
                                </button>
                            </Dialog.Close>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 shadow-md transition-all duration-200"
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Đang lưu...
                                    </>
                                ) : (
                                    'Lưu thay đổi'
                                )}
                            </button>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
export default ChangePasswordModal;