/*
 * Đường dẫn file: client/src/components/ui/ClassStatusBar.jsx
 * Phiên bản: 05/03/2026 (Mobile Responsive)
 * Tóm tắt:
 * - Desktop: hiển thị inline text flex-wrap như cũ
 * - Mobile: chuyển sang lưới 2 cột, chia 3 nhóm, có nút thu gọn/mở rộng
 */

import React, { useState } from 'react';
import { Lock, KeyRound, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

// Helper: render giá trị với màu sắc
const StatusValue = ({ value, type = 'bit' }) => {
    if (type === 'bit') {
        const numVal = value === true ? 1 : (value === false ? 0 : Number(value));
        const is1 = numVal === 1;
        return (
            <span className={is1 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                {is1 ? 1 : 0}
            </span>
        );
    }
    if (type === 'int') {
        const numVal = Number(value);
        const is1 = numVal === 1;
        return (
            <span className={is1 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold'}>
                {is1 ? 1 : 0}
            </span>
        );
    }
    return <span className="font-semibold text-gray-700 dark:text-gray-200">{value ?? ''}</span>;
};

const Separator = () => <span className="text-gray-300 dark:text-gray-600">·</span>;

// Badge nhỏ cho dạng lưới mobile
const StatusBadge = ({ label, value, type }) => (
    <div className="flex items-center justify-between gap-1 px-2 py-1 bg-white/60 dark:bg-gray-700/60 rounded-md border border-gray-200/80 dark:border-gray-600/50">
        <span className="text-gray-500 dark:text-gray-400 text-[10px]">{label}:</span>
        <StatusValue value={value} type={type} />
    </div>
);

const ClassStatusBar = ({ classInfo }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!classInfo) return null;

    return (
        <div className="flex-shrink-0 bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 border-t border-gray-200 dark:border-gray-600 select-none">

            {/* ===== DESKTOP: inline text (hiện từ md trở lên) ===== */}
            <div className="hidden md:flex flex-wrap items-center gap-x-3 gap-y-0.5 min-w-0 px-3 py-1 text-[11px]">
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wide whitespace-nowrap">
                    <Lock className="w-2.5 h-2.5" /> LOCK
                </span>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <span className="whitespace-nowrap">Đ.ký: <StatusValue value={classInfo.LockDK} type="bit" /></span>
                <Separator />
                <span className="whitespace-nowrap">Đ.danh: <StatusValue value={classInfo.LockDiemdanh} type="bit" /></span>
                <Separator />
                <span className="whitespace-nowrap">X.thi: <StatusValue value={classInfo.LockXetthi} type="bit" /></span>
                <Separator />
                <span className="whitespace-nowrap">N.điểm: <StatusValue value={classInfo.LockND} type="bit" /></span>
                <Separator />
                <span className="whitespace-nowrap">Đ.giá: <StatusValue value={classInfo.LockDGCK} type="bit" /></span>

                <span className="text-gray-300 dark:text-gray-600 mx-1">│</span>

                <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wide whitespace-nowrap">
                    <KeyRound className="w-2.5 h-2.5" /> ALLOW
                </span>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <span className="whitespace-nowrap">KTr 1/2: <StatusValue value={classInfo.NhapdiemKiemtraL1} type="int" />/<StatusValue value={classInfo.NhapdiemKiemtraL2} type="int" /></span>
                <Separator />
                <span className="whitespace-nowrap">Thi 1/2: <StatusValue value={classInfo.NhapdiemThiL1} type="int" />/<StatusValue value={classInfo.NhapdiemThiL2} type="int" /></span>

                <span className="text-gray-300 dark:text-gray-600 mx-1">│</span>

                <span className="flex items-center gap-1 text-red-500 dark:text-red-400 font-bold uppercase tracking-wide whitespace-nowrap">
                    <Info className="w-2.5 h-2.5" /> STATUS
                </span>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <span className="whitespace-nowrap">Xác nhận: <StatusValue value={classInfo.Daxacnhan} type="int" /></span>
                <Separator />
                <span className="whitespace-nowrap">Công bố: <StatusValue value={classInfo.Dacongbo} type="int" /></span>
                <Separator />
                <span className="whitespace-nowrap">C.điểm: <StatusValue value={classInfo.MaCT2 ? String(classInfo.MaCT2).slice(-1) : ''} type="string" /></span>
            </div>

            {/* ===== MOBILE: Lưới 2 cột + nút toggle (hiện dưới md) ===== */}
            <div className="md:hidden">
                {/* Thanh tiêu đề với nút toggle */}
                <button
                    onClick={() => setIsExpanded(prev => !prev)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-gray-600 dark:text-gray-400 active:bg-gray-100 dark:active:bg-gray-700 transition-colors"
                >
                    <span className="flex items-center gap-2 font-medium">
                        <Lock className="w-3 h-3 text-amber-500" />
                        <span>
                            LOCK: <StatusValue value={classInfo.LockDK} type="bit" />·{' '}
                            <StatusValue value={classInfo.LockND} type="bit" />
                        </span>
                        <span className="text-gray-300 dark:text-gray-600">│</span>
                        <span className="text-purple-600 dark:text-purple-400 font-bold">XN: <StatusValue value={classInfo.Daxacnhan} type="int" /></span>
                        <span>CB: <StatusValue value={classInfo.Dacongbo} type="int" /></span>
                    </span>
                    {isExpanded
                        ? <ChevronUp className="w-3.5 h-3.5 flex-shrink-0" />
                        : <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" />}
                </button>

                {/* Nội dung mở rộng */}
                {isExpanded && (
                    <div className="px-3 pb-2 space-y-2">
                        {/* Nhóm LOCK */}
                        <div>
                            <div className="flex items-center gap-1 mb-1">
                                <Lock className="w-2.5 h-2.5 text-amber-500" />
                                <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400 tracking-wide">Lock</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <StatusBadge label="Đăng ký" value={classInfo.LockDK} type="bit" />
                                <StatusBadge label="Điểm danh" value={classInfo.LockDiemdanh} type="bit" />
                                <StatusBadge label="Xét thi" value={classInfo.LockXetthi} type="bit" />
                                <StatusBadge label="Nhập điểm" value={classInfo.LockND} type="bit" />
                                <StatusBadge label="ĐG CK" value={classInfo.LockDGCK} type="bit" />
                            </div>
                        </div>
                        {/* Nhóm ALLOW ENTRY */}
                        <div>
                            <div className="flex items-center gap-1 mb-1">
                                <KeyRound className="w-2.5 h-2.5 text-blue-500" />
                                <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400 tracking-wide">Allow Entry</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <StatusBadge label="KTr L1" value={classInfo.NhapdiemKiemtraL1} type="int" />
                                <StatusBadge label="KTr L2" value={classInfo.NhapdiemKiemtraL2} type="int" />
                                <StatusBadge label="Thi L1" value={classInfo.NhapdiemThiL1} type="int" />
                                <StatusBadge label="Thi L2" value={classInfo.NhapdiemThiL2} type="int" />
                            </div>
                        </div>
                        {/* Nhóm STATUS */}
                        <div>
                            <div className="flex items-center gap-1 mb-1">
                                <Info className="w-2.5 h-2.5 text-purple-500" />
                                <span className="text-[10px] font-bold uppercase text-red-500 dark:text-red-400 tracking-wide">Status</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <StatusBadge label="Xác nhận" value={classInfo.Daxacnhan} type="int" />
                                <StatusBadge label="Công bố" value={classInfo.Dacongbo} type="int" />
                                <StatusBadge label="Số cột điểm" value={classInfo.MaCT2 ? String(classInfo.MaCT2).slice(-1) : ''} type="string" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClassStatusBar;
