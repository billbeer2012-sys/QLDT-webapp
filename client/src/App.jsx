/*
* Đường dẫn file: D:\QLDT-app\client\src\App.jsx
* Phiên bản cập nhật: 22/09/2025
* Tóm tắt những nội dung cập nhật:
* - TÁI CẤU TRÚC: Cấu trúc lại các Route để logic được rõ ràng hơn.
* - `AppShell` giờ đây sẽ là "cổng bảo vệ" cho tất cả các route cần
* đăng nhập, thay vì tự render ra `LoginPage`.
*/
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import AppShell from './AppShell';
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import ErrorBoundary from './ErrorBoundary';
import VersionChecker from './components/layout/VersionChecker';
import useAuthStore from './store/authStore';
import { toast } from 'react-hot-toast';

// Xử lý Google OAuth từ hash fragment TRƯỚC khi React render
// Hash fragment (#) không gửi lên server → IIS không can thiệp
(function processGoogleHash() {
	const hash = window.location.hash;
	if (hash.startsWith('#google_token=')) {
		const token = hash.substring('#google_token='.length);
		try {
			const user = jwtDecode(token);
			useAuthStore.getState().login(user, token);
			setTimeout(() => toast.success(`Chào mừng trở lại, ${user.hoTen || 'người dùng'}!`), 100);
		} catch (err) {
			console.error('Lỗi giải mã token Google:', err);
			setTimeout(() => toast.error('Token xác thực không hợp lệ.'), 100);
		}
		window.history.replaceState(null, '', window.location.pathname + window.location.search);
	} else if (hash.startsWith('#google_error=')) {
		// Hiển thị popup OK-only khi tài khoản Google không tồn tại
		setTimeout(() => alert('Tài khoản Google chưa được đăng ký trên hệ thống. Vui lòng đăng nhập bằng Mật khẩu và cập nhật địa chỉ Google Email để sử dụng cách đăng nhập này!'), 100);
		window.history.replaceState(null, '', window.location.pathname + window.location.search);
	}
})();

function App() {
	document.title = "Quản lý đào tạo - CamauVKC";
	return (
		<ErrorBoundary>
			<VersionChecker>
				<Routes>
					{/* Route công khai cho trang Login */}
					<Route path="/login" element={<LoginPage />} />

					{/* Route công khai cho xử lý callback từ Google */}
					<Route path="/auth/callback" element={<AuthCallbackPage />} />

					{/* Route "bảo vệ" cho toàn bộ phần còn lại của ứng dụng.
                      Bất kỳ ai cố gắng truy cập vào đây mà chưa đăng nhập
                      sẽ bị AppShell chặn lại và điều hướng về /login.
                    */}
					<Route path="/*" element={<AppShell />} />
				</Routes>
			</VersionChecker>
		</ErrorBoundary>
	);
}
export default App;

