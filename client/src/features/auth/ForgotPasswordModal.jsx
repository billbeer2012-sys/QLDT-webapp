/*
 * File: client/src/features/auth/ForgotPasswordModal.jsx
 * Phiên bản cập nhật: 02/03/2026
 * Tính năng: Modal "Quên mật khẩu" - Xác thực chéo Tên đăng nhập + Email
 */
import React, { useState } from 'react';
import axiosInstance from '../../api/axios';
import { toast } from 'react-hot-toast';
import { X, User, Mail, Loader, KeyRound } from 'lucide-react';

const ForgotPasswordModal = ({ isOpen, onClose }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim() || !email.trim()) {
            toast.error('Vui lòng nhập đầy đủ thông tin.');
            return;
        }
        setIsLoading(true);
        try {
            const { data } = await axiosInstance.post('/auth/forgot-password', {
                username: username.trim(),
                email: email.trim()
            });
            toast.success(data.message, { duration: 5000 });
            setUsername('');
            setEmail('');
            onClose();
        } catch (err) {
            alert('Tên người dùng hoặc Email không đúng!\nHãy nhập chính xác thông tin đã đăng ký trên hệ thống.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-md mx-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-white/15 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header */}
                <div className="text-center mb-6">
                    <div className="w-14 h-14 mx-auto mb-3 bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-xl flex items-center justify-center">
                        <KeyRound className="w-7 h-7 text-amber-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Quên mật khẩu</h3>
                    <p className="text-sm text-white/50 mt-1.5">
                        Nhập Tên đăng nhập và Email đã đăng ký để đặt lại mật khẩu.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Username */}
                    <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-amber-300 transition-colors duration-200" />
                        <input
                            type="text"
                            placeholder="Tên đăng nhập"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoFocus
                            className="w-full pl-12 pr-4 py-3 bg-white/[0.08] border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-amber-400/40 focus:bg-white/[0.12] transition-all duration-200"
                        />
                    </div>

                    {/* Email */}
                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-amber-300 transition-colors duration-200" />
                        <input
                            type="email"
                            placeholder="Email đã đăng ký"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full pl-12 pr-4 py-3 bg-white/[0.08] border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-amber-400/40 focus:bg-white/[0.12] transition-all duration-200"
                        />
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                    >
                        {isLoading ? (
                            <>
                                <Loader className="w-5 h-5 animate-spin" />
                                <span>Đang xử lý...</span>
                            </>
                        ) : (
                            'Đặt lại mật khẩu'
                        )}
                    </button>
                </form>

                {/* Note */}
                <p className="text-xs text-white/35 text-center mt-4">
                    Mật khẩu mới sẽ được gửi đến email đã đăng ký.
                </p>
            </div>
        </div>
    );
};

export default ForgotPasswordModal;
