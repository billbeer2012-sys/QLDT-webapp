/*
 * Đường dẫn file: client/src/components/layout/Navbar.jsx
 * Phiên bản cập nhật: 06/03/2026
 * Tóm tắt những nội dung cập nhật:
 * - BỔ SUNG: Icon Lịch cá nhân + PersonalScheduleModal
 * - Bổ sung: Icon QL Lớp Học phần + CreditClassManagementPage
 */
import React, { useState } from 'react';
import { Home, Menu, X, CalendarDays, Library } from 'lucide-react';
import MainMenu from './MainMenu.jsx';
import UserProfile from '../../features/auth/UserProfile';
import ChangePasswordModal from '../../features/auth/ChangePasswordModal';
import UpdateProfileModal from '../../features/auth/UpdateProfileModal';
import PersonalScheduleModal from '../PersonalScheduleModal';
import PrintSetupModal from '../PrintSetupModal';
import useTabStore from '../../store/tabStore.jsx';
import useAuthStore from '../../store/authStore';

const Navbar = ({ className }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [changePassOpen, setChangePassOpen] = useState(false);
    const [updateProfileOpen, setUpdateProfileOpen] = useState(false);
    const [personalScheduleOpen, setPersonalScheduleOpen] = useState(false);
    const [printSetupOpen, setPrintSetupOpen] = useState(false);
    const setActiveTab = useTabStore(state => state.setActiveTab);
    const openTab = useTabStore(state => state.openTab);
    const { isLoggedIn, user } = useAuthStore();

    const hasCreditClassAccess = user?.isAdmin === 1 || user?.isKhaothi === 1 || user?.isXepTKB === 1 || user?.nhapDiem === 1;

    const handleOpenChangePass = () => setChangePassOpen(true);
    const handleOpenUpdateProfile = () => setUpdateProfileOpen(true);
    const handleOpenPrintSetup = () => setPrintSetupOpen(true);
    const handleOpenPersonalSchedule = () => setPersonalScheduleOpen(true);

    return (
        <>
            <nav className={`bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 ${className}`}>
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-11">
                        {/* Desktop Menu & Home Icon */}
                        <div className="hidden md:flex items-center gap-1">
                            <button
                                onClick={() => setActiveTab('home')}
                                className="group p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200"
                                aria-label="Trang chủ"
                                title="Trang chủ"
                            >
                                <Home className="w-5 h-5 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                            </button>
                            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />
                            <MainMenu
                                isMobile={false}
                                onOpenChangePass={handleOpenChangePass}
                                onOpenPrintSetup={handleOpenPrintSetup}
                                onOpenPersonalSchedule={handleOpenPersonalSchedule}
                                onOpenUpdateProfile={handleOpenUpdateProfile}
                            />
                        </div>

                        {/* Desktop: Calendar Icon + User Profile */}
                        <div className="hidden md:flex items-center gap-2">
                            {isLoggedIn && hasCreditClassAccess && (
                                <button
                                    onClick={() => openTab({ id: 'credit-class-management', title: 'QL Lớp Học phần', componentName: 'CreditClassManagementPage', props: {} })}
                                    className="group p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 relative"
                                    aria-label="QL Lớp Học phần"
                                    title="QL Lớp Học phần"
                                >
                                    <Library className="w-7 h-7 text-indigo-600 dark:text-indigo-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                                </button>
                            )}
                            {isLoggedIn && (
                                <button
                                    onClick={() => setPersonalScheduleOpen(true)}
                                    className="group p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 relative"
                                    aria-label="TKB cá nhân"
                                    title="TKB cá nhân"
                                >
                                    <CalendarDays className="w-7 h-7 text-green-600 dark:text-green-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                                </button>
                            )}
                            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
                            <UserProfile onOpenUpdateProfile={handleOpenUpdateProfile} />
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex-1">
                            <button
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                                aria-label="Mở menu"
                            >
                                <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                            </button>
                        </div>

                        {/* Mobile: Calendar Icon + User Profile */}
                        <div className="md:hidden flex items-center gap-1">
                            {isLoggedIn && hasCreditClassAccess && (
                                <button
                                    onClick={() => openTab({ id: 'credit-class-management', title: 'QL Lớp Học phần', componentName: 'CreditClassManagementPage', props: {} })}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="QL Lớp Học phần"
                                    title="QL Lớp Học phần"
                                >
                                    <Library className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                                </button>
                            )}
                            {isLoggedIn && (
                                <button
                                    onClick={() => setPersonalScheduleOpen(true)}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="Lịch đào tạo cá nhân"
                                    title="Lịch cá nhân"
                                >
                                    <CalendarDays className="w-7 h-7 text-green-600 dark:text-green-400" />
                                </button>
                            )}
                            <UserProfile onOpenUpdateProfile={handleOpenUpdateProfile} />
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Overlay */}
                {isMobileMenuOpen && (
                    <div
                        className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in"
                        onClick={() => setIsMobileMenuOpen(false)}
                    >
                        <div
                            className="fixed top-0 left-0 h-full w-4/5 max-w-sm bg-white dark:bg-gray-800 shadow-2xl z-50 animate-slide-in overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Mobile Menu Header */}
                            <div className="sticky top-0 flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Menu className="w-5 h-5 text-blue-600" />
                                    Menu
                                </h2>
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="Đóng menu"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            {/* Mobile Menu Content */}
                            <div className="p-4">
                                <MainMenu
                                    isMobile={true}
                                    onNavigate={() => setIsMobileMenuOpen(false)}
                                    onOpenChangePass={handleOpenChangePass}
                                    onOpenPrintSetup={handleOpenPrintSetup}
                                    onOpenPersonalSchedule={handleOpenPersonalSchedule}
                                    onOpenUpdateProfile={handleOpenUpdateProfile}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            <ChangePasswordModal open={changePassOpen} onOpenChange={setChangePassOpen} />
            <UpdateProfileModal open={updateProfileOpen} onOpenChange={setUpdateProfileOpen} />
            <PersonalScheduleModal open={personalScheduleOpen} onClose={() => setPersonalScheduleOpen(false)} />
            <PrintSetupModal open={printSetupOpen} onOpenChange={setPrintSetupOpen} />
        </>
    );
};

// Animation styles moved to index.css
export default Navbar;

