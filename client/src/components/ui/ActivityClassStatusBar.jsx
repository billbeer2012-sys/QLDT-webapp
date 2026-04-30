/*
 * Đường dẫn file: client/src/components/ui/ActivityClassStatusBar.jsx
 * Cập nhật: 05/03/2026 (Mobile Responsive)
 * Tóm tắt:
 * - Thanh tình trạng lớp sinh hoạt (Status Bar)
 * - Desktop: hiển thị inline text flex-wrap
 * - Mobile: Dạng lưới 2 cột, có nút thu gọn/mở rộng giống ClassStatusBar
 */

import React, { useState } from 'react';
import { School, GraduationCap, UserCheck, Info, Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

const Separator = () => <span className="text-gray-300 dark:text-gray-600">·</span>;

const StatValue = ({ label, value, percentage, colorClass }) => (
    <span className="whitespace-nowrap">
        <span className={cn("font-medium", colorClass)}>{label}:</span>{' '}
        <span className="font-bold text-gray-700 dark:text-gray-200">{value}</span>
        {percentage !== undefined && (
            <span className="text-gray-500 dark:text-gray-400"> ({percentage}%)</span>
        )}
    </span>
);

const MobileBadge = ({ icon: Icon, label, value, valueClass, alignLeft = false }) => (
    <div className={cn(
        "flex items-center gap-1 px-2 py-1 bg-white/60 dark:bg-gray-700/60 rounded-md border border-gray-200/80 dark:border-gray-600/50 min-w-0",
        alignLeft ? "justify-start" : "justify-between"
    )}>
        <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-[10px] whitespace-nowrap flex-shrink-0">
            {Icon && <Icon className="w-3 h-3 flex-shrink-0" />}
            {label}:
        </span>
        <span className={cn(
            "font-semibold text-gray-700 dark:text-gray-200 text-[11px] truncate",
            alignLeft ? "text-left" : "text-right flex-grow",
            valueClass
        )} title={value}>
            {value}
        </span>
    </div>
);

const ActivityClassStatusBar = ({ classDetails, totalStudents, statsSummary }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!classDetails || !statsSummary) return null;

    const calcPercent = (val) => totalStudents > 0 ? ((val / totalStudents) * 100).toFixed(1) : 0;

    return (
        <div className="flex-shrink-0 bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 border-t border-gray-200 dark:border-gray-600 select-none rounded-b-2xl overflow-hidden">

            {/* ===== DESKTOP: inline text (hiện từ md trở lên) ===== */}
            <div className="hidden md:flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0 px-3 py-1.5 text-[11px]">
                {/* CLASS INFO section */}
                <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wide whitespace-nowrap">
                    <Activity className="w-3 h-3" /> CLASS INFO
                </span>
                <span className="text-gray-300 dark:text-gray-600">|</span>

                <span className="whitespace-nowrap flex items-center gap-1">
                    <School className="w-3 h-3 text-blue-500" />
                    <span className="text-gray-500 dark:text-gray-400">Nghề:</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{classDetails.Dacdiem}</span>
                </span>
                <Separator />

                <span className="whitespace-nowrap flex items-center gap-1">
                    <GraduationCap className="w-3 h-3 text-emerald-500" />
                    <span className="text-gray-500 dark:text-gray-400">Bậc:</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{classDetails.BacDTHienThi} ({classDetails.SoHK} HK)</span>
                </span>
                <Separator />

                <span className="whitespace-nowrap flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-purple-500" />
                    <span className="text-gray-500 dark:text-gray-400">CVHT:</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{classDetails.CVHT}</span>
                </span>
                <Separator />

                <span className="whitespace-nowrap flex items-center gap-1">
                    <span className="text-gray-500 dark:text-gray-400">Số SV:</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{totalStudents}</span>
                </span>

                {/* Divider */}
                <span className="text-gray-300 dark:text-gray-600 mx-1">│</span>

                {/* STATUS section */}
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wide whitespace-nowrap">
                    <Info className="w-3 h-3" /> STATUS
                </span>
                <span className="text-gray-300 dark:text-gray-600">|</span>

                <StatValue label="Đang học" value={statsSummary.dangHoc} percentage={calcPercent(statsSummary.dangHoc)} colorClass="text-green-600 dark:text-green-400" />
                <Separator />
                <StatValue label="BL" value={statsSummary.baoLuu} percentage={calcPercent(statsSummary.baoLuu)} colorClass="text-yellow-600 dark:text-yellow-400" />
                <Separator />
                <StatValue label="Nghỉ" value={statsSummary.thoiHoc} percentage={calcPercent(statsSummary.thoiHoc)} colorClass="text-red-600 dark:text-red-400" />
                <Separator />
                <StatValue label="TN" value={statsSummary.totNghiep} percentage={calcPercent(statsSummary.totNghiep)} colorClass="text-blue-600 dark:text-blue-400" />
            </div>

            {/* ===== MOBILE: Lưới 2 cột + nút toggle (hiện dưới md) ===== */}
            <div className="md:hidden">
                {/* Thanh tiêu đề với nút toggle */}
                <button
                    onClick={() => setIsExpanded(prev => !prev)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-gray-600 dark:text-gray-400 active:bg-gray-100 dark:active:bg-gray-700 transition-colors"
                >
                    <span className="flex items-center gap-2 font-medium truncate w-full pr-2">
                        <Activity className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                        <span className="truncate max-w-[40%] text-left" title={classDetails.Dacdiem}>
                            {classDetails.Dacdiem}
                        </span>
                        <span className="text-gray-300 dark:text-gray-600 mx-0.5 flex-shrink-0">│</span>
                        <span className="text-blue-600 dark:text-blue-400 font-bold flex-shrink-0 flex items-center gap-1">
                            SV: {totalStudents}
                        </span>
                        <span className="text-gray-300 dark:text-gray-600 mx-0.5 flex-shrink-0">│</span>
                        <span className="text-green-600 dark:text-green-400 font-bold flex-shrink-0 flex items-center gap-1">
                            ĐH: {statsSummary.dangHoc}
                        </span>
                    </span>
                    {isExpanded
                        ? <ChevronUp className="w-3.5 h-3.5 flex-shrink-0" />
                        : <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" />}
                </button>

                {/* Nội dung mở rộng */}
                {isExpanded && (
                    <div className="px-3 pb-2 space-y-2">
                        {/* Nhóm CLASS INFO */}
                        <div>
                            <div className="flex items-center gap-1 mb-1">
                                <Activity className="w-2.5 h-2.5 text-indigo-500" />
                                <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400 tracking-wide">Class Info</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1 mb-1">
                                <MobileBadge icon={School} label="Tên nghề" value={classDetails.Dacdiem} alignLeft />
                            </div>
                            <div className="grid grid-cols-2 gap-1 mb-1">
                                <MobileBadge icon={GraduationCap} label="Bậc" value={`${classDetails.BacDTHienThi} (${classDetails.SoHK} HK)`} alignLeft />
                                <MobileBadge icon={UserCheck} label="CVHT" value={classDetails.CVHT} alignLeft />
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <MobileBadge label="Tổng số SV" value={totalStudents} valueClass="text-blue-600 dark:text-blue-400 font-bold" />
                            </div>
                        </div>

                        {/* Nhóm STATUS */}
                        <div className="pt-1 border-t border-gray-100 dark:border-gray-700/50 mt-2">
                            <div className="flex items-center gap-1 mb-1 pt-1">
                                <Info className="w-2.5 h-2.5 text-amber-500" />
                                <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400 tracking-wide">Status</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <MobileBadge label="Đang học" value={`${statsSummary.dangHoc} (${calcPercent(statsSummary.dangHoc)}%)`} valueClass="text-green-600 dark:text-green-400 font-bold" />
                                <MobileBadge label="Bảo lưu" value={`${statsSummary.baoLuu} (${calcPercent(statsSummary.baoLuu)}%)`} valueClass="text-yellow-600 dark:text-yellow-400 font-bold" />
                                <MobileBadge label="Thôi học" value={`${statsSummary.thoiHoc} (${calcPercent(statsSummary.thoiHoc)}%)`} valueClass="text-red-600 dark:text-red-400 font-bold" />
                                <MobileBadge label="Tốt nghiệp" value={`${statsSummary.totNghiep} (${calcPercent(statsSummary.totNghiep)}%)`} valueClass="text-blue-600 dark:text-blue-400 font-bold" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivityClassStatusBar;
