/*
 * Đường dẫn file: client/src/pages/LoginPage.jsx
 * Phiên bản cập nhật: 02/03/2026
 * Tóm tắt những nội dung cập nhật:
 * - Đã thêm chức năng đăng nhập với Google
 * - Đã thêm chức năng quên mật khẩu
 */
import React, { useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import useAuthStore from '../store/authStore';
import { toast } from 'react-hot-toast';
import { User, Lock, ShieldQuestion, Eye, EyeOff, AlertTriangle, Loader } from 'lucide-react';
import ForgotPasswordModal from '../features/auth/ForgotPasswordModal';

const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.021 35.596 44 30.138 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
);

const LoginPage = () => {
    const savedUsername = localStorage.getItem('qldt_remembered_user') || '';
    const [username, setUsername] = useState(savedUsername);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(!!savedUsername);
    const [captchaText, setCaptchaText] = useState('');
    const [captchaSvg, setCaptchaSvg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [appVersion, setAppVersion] = useState('');
    const [error, setError] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    useEffect(() => {
        const fetchVersion = async () => {
            try {
                const { data } = await axiosInstance.get('/version');
                setAppVersion(data.version);
            } catch (error) {
                console.error("Không thể lấy phiên bản ứng dụng:", error);
            }
        };
        fetchVersion();
    }, []);

    // Xử lý token từ Google OAuth redirect (backend redirect về /login?token=...)
    useEffect(() => {
        const tokenParam = searchParams.get('token');
        if (tokenParam) {
            try {
                const user = jwtDecode(tokenParam);
                login(user, tokenParam);
                toast.success(`Chào mừng trở lại, ${user.hoTen || 'người dùng'}!`);
                navigate('/', { replace: true });
            } catch (err) {
                console.error('Lỗi giải mã token Google:', err);
                toast.error('Token xác thực không hợp lệ. Vui lòng đăng nhập lại.');
            }
            searchParams.delete('token');
            setSearchParams(searchParams, { replace: true });
            return;
        }

        const errorParam = searchParams.get('error');
        if (errorParam) {
            toast.error('Đăng nhập với Google thất bại. Vui lòng thử lại.');
            searchParams.delete('error');
            setSearchParams(searchParams, { replace: true });
        }
    }, [searchParams, setSearchParams, login, navigate]);

    const fetchCaptcha = useCallback(async () => {
        try {
            const { data } = await axiosInstance.get('/auth/captcha', { responseType: 'text' });
            setCaptchaSvg(data);
        } catch {
            toast.error('Không thể tải mã xác thực.');
        }
    }, []);

    useEffect(() => {
        fetchCaptcha();
    }, [fetchCaptcha]);

    const handleInputChange = (setter) => (e) => {
        if (error) setError('');
        setter(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const { data } = await axiosInstance.post('/auth/login', {
                username: username,
                password: password,
                captcha: captchaText,
                rememberMe: rememberMe
            });
            // Lưu/xóa tài khoản vào localStorage
            if (rememberMe) {
                localStorage.setItem('qldt_remembered_user', username);
            } else {
                localStorage.removeItem('qldt_remembered_user');
            }
            login(data.user, data.token);
            toast.success(data.message || 'Đăng nhập thành công!');
            navigate('/', { replace: true });
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
            setError(errorMessage);
            toast.error(errorMessage);
            fetchCaptcha();
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
            {/* Premium Gradient Background - Blue/Sky palette */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-700 via-sky-800 to-cyan-900">
                {/* Subtle overlay texture */}
                <div className="absolute inset-0 opacity-40">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/30 via-transparent to-sky-500/20" />
                </div>

                {/* Floating Orbs - Blue/Sky palette */}
                <div className="absolute top-[15%] left-[20%] w-80 h-80 bg-blue-400/20 rounded-full filter blur-3xl animate-pulse"
                    style={{ animationDuration: '5s' }} />
                <div className="absolute bottom-[15%] right-[15%] w-96 h-96 bg-sky-400/15 rounded-full filter blur-3xl animate-pulse"
                    style={{ animationDuration: '7s', animationDelay: '1s' }} />
                <div className="absolute top-[55%] left-[60%] w-52 h-52 bg-cyan-400/20 rounded-full filter blur-2xl animate-pulse"
                    style={{ animationDuration: '6s', animationDelay: '2.5s' }} />

                {/* Grid pattern overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
            </div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-md mx-4 animate-scale-in">
                {/* Glassmorphism Card - improved contrast */}
                <div className="bg-white/[0.12] backdrop-blur-2xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                    {/* Logo Section with School Name */}
                    <div className="text-center mb-8">
                        <div className="relative inline-block">
                            <img
                                src="/Logo.jpg"
                                alt="Logo trường CĐ Nghề VN-HQ Cà Mau"
                                className="w-24 h-24 mx-auto rounded-full border-[3px] border-white/30 shadow-xl object-cover"
                                onError={(e) => {
                                    e.target.src = "https://camauvkc.edu.vn/img/Logo.jpg";
                                }}
                            />
                            {/* Glow effect */}
                            <div className="absolute inset-0 rounded-full bg-blue-400/20 blur-xl -z-10 scale-150" />
                        </div>

                        <h1 className="text-xl font-extrabold text-white mt-5 tracking-tight drop-shadow-lg uppercase leading-tight">
                            Quản lý Đào tạo
                        </h1>
                        <p className="text-sky-200/80 text-sm mt-1.5 font-medium">
                            CamauVKC
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username Input */}
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-sky-300 transition-colors duration-200" />
                            <input
                                type="text"
                                placeholder="Tên đăng nhập"
                                value={username}
                                onChange={handleInputChange(setUsername)}
                                required
                                className="w-full pl-12 pr-4 py-3.5 bg-white/[0.08] border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-400/60 focus:border-sky-400/40 focus:bg-white/[0.12] transition-all duration-200"
                            />
                        </div>

                        {/* Password Input */}
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-sky-300 transition-colors duration-200" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Mật khẩu"
                                value={password}
                                onChange={handleInputChange(setPassword)}
                                required
                                className="w-full pl-12 pr-12 py-3.5 bg-white/[0.08] border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-400/60 focus:border-sky-400/40 focus:bg-white/[0.12] transition-all duration-200"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>

                        {/* Checkbox Ghi nhớ tài khoản */}
                        <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 rounded border-white/30 bg-white/10 text-sky-500 focus:ring-sky-400/50 focus:ring-offset-0 cursor-pointer"
                            />
                            <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">
                                Ghi nhớ tài khoản
                            </span>
                        </label>

                        {/* Captcha Section */}
                        <div className="flex items-center gap-3">
                            <div className="relative group flex-grow">
                                <ShieldQuestion className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-sky-300 transition-colors duration-200" />
                                <input
                                    type="text"
                                    placeholder="Mã xác thực"
                                    value={captchaText}
                                    onChange={handleInputChange(setCaptchaText)}
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-white/[0.08] border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-400/60 focus:border-sky-400/40 focus:bg-white/[0.12] transition-all duration-200"
                                />
                            </div>
                            <div
                                onClick={fetchCaptcha}
                                dangerouslySetInnerHTML={{ __html: captchaSvg }}
                                className="h-[52px] w-32 cursor-pointer rounded-xl bg-white/15 backdrop-blur-sm flex-shrink-0 overflow-hidden border border-white/20 hover:bg-white/25 transition-colors"
                                title="Nhấn để đổi mã"
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500/15 backdrop-blur-sm border border-red-400/25 text-red-200 px-4 py-3 rounded-xl flex items-center gap-2 animate-shake">
                                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        {/* Submit Button - Gradient chuẩn Blue/Sky */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                        >
                            {isLoading ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin" />
                                    <span>Đang xử lý...</span>
                                </>
                            ) : (
                                'Đăng nhập'
                            )}
                        </button>

                        {/* Quên mật khẩu */}
                        <div className="text-center">
                            <button
                                type="button"
                                onClick={() => setShowForgotPassword(true)}
                                className="text-sm text-white/40 hover:text-sky-300 transition-colors duration-200 cursor-pointer"
                            >
                                Quên mật khẩu?
                            </button>
                        </div>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center">
                        <div className="flex-grow border-t border-white/15"></div>
                        <span className="mx-4 text-sm text-white/40">hoặc</span>
                        <div className="flex-grow border-t border-white/15"></div>
                    </div>

                    {/* Google Login Button */}
                    <button
                        type="button"
                        onClick={async () => {
                            try {
                                const { data } = await axiosInstance.get('/auth/google/init');
                                window.location.href = data.authUrl;
                            } catch (err) {
                                toast.error('Không thể khởi tạo đăng nhập Google. Vui lòng thử lại.');
                            }
                        }}
                        className="w-full flex items-center justify-center py-3 bg-white/[0.08] border border-white/15 text-white font-medium rounded-xl hover:bg-white/[0.15] hover:border-white/25 transition-all duration-200 active:scale-[0.98] cursor-pointer"
                    >
                        <GoogleIcon />
                        <span>Đăng nhập với Google</span>
                    </button>
                </div>

                {/* Forgot Password Modal */}
                <ForgotPasswordModal
                    isOpen={showForgotPassword}
                    onClose={() => setShowForgotPassword(false)}
                />

                {/* Version info */}
                {appVersion && (
                    <p className="text-center text-xs text-white/30 mt-6">
                        Phiên bản {appVersion}
                    </p>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
