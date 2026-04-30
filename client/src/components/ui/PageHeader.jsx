/*
 * Đường dẫn file: client/src/components/ui/PageHeader.jsx
 * Phiên bản: 09/02/2026
 * Mô tả: Reusable Page Header component cho tất cả data pages
 */
import React from 'react';
import { cn } from '../../lib/utils';

const PageHeader = ({
    title,
    subtitle,
    icon: Icon,
    actions,
    gradient = 'from-blue-600 via-blue-700 to-indigo-700',
    className
}) => {
    return (
        <div className={cn(
            "relative overflow-hidden rounded-2xl shadow-xl p-6 text-white mb-6",
            `bg-gradient-to-r ${gradient}`,
            className
        )}>
            {/* Decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl" />
                <div className="absolute bottom-0 left-1/4 w-24 h-24 bg-white/5 rounded-full -mb-12 blur-xl" />
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    {Icon && (
                        <div className="p-3 bg-white/10 rounded-xl">
                            <Icon className="w-6 h-6" />
                        </div>
                    )}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        {subtitle && (
                            <p className="text-white/70 text-sm mt-1">{subtitle}</p>
                        )}
                    </div>
                </div>

                {actions && (
                    <div className="flex items-center gap-2 flex-wrap">
                        {actions}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;
