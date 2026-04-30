/*
* D:\QLDT-app\client\src\store\authStore.js
* Cập nhật: 25/02/2026
* Bổ sung người dùng isVC
* Bổ sung thêm thông tin Email
*/
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            token: null,
            isLoggedIn: false,
            isAdmin: false,
            isKetoan: false,
            isXepTKB: false,
            isKhaothi: false,
            isHssv: false,
            isTuyensinh: false,
            isVC: false,
            nhapDiem: false,

            login: (userData, token) => set({
                user: userData,
                token: token,
                isLoggedIn: true,
                isAdmin: !!userData.isAdmin,
                isKetoan: !!userData.isKetoan,
                isXepTKB: !!userData.isXepTKB,
                isKhaothi: !!userData.isKhaothi,
                isHssv: !!userData.isHssv,
                isTuyensinh: !!userData.isTuyensinh,
                isVC: !!userData.isVC,
                nhapDiem: !!userData.nhapDiem,
                email: userData.email || ''

            }),

            // SỬA LỖI: Bổ sung các dấu phẩy bị thiếu
            logout: () => set({
                user: null,
                token: null,
                isLoggedIn: false,
                isAdmin: false,
                isKetoan: false,
                isXepTKB: false,
                isKhaothi: false,
                isHssv: false,
                isTuyensinh: false,
                isVC: false,
                nhapDiem: false
            }),
        }),
        {
            name: 'auth-storage',
        }
    )
);

export default useAuthStore;
