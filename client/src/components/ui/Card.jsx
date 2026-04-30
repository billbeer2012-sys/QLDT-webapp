/*
 * Đường dẫn file: client/src/components/ui/Card.jsx
 * Phiên bản: 09/02/2026
 * Mô tả: Reusable Card components với consistent styling
 */
import React from 'react';
import { cn } from '../../lib/utils';

// Base Card
const Card = ({ children, className, hover = false, ...props }) => (
    <div
        className={cn(
            "bg-white dark:bg-gray-800 rounded-xl shadow-md",
            "border border-gray-200 dark:border-gray-700",
            hover && "card-hover",
            className
        )}
        {...props}
    >
        {children}
    </div>
);

// Card Header
export const CardHeader = ({ children, className, border = true }) => (
    <div className={cn(
        "px-6 py-4",
        border && "border-b border-gray-200 dark:border-gray-700",
        "bg-gray-50 dark:bg-gray-800/50",
        className
    )}>
        {children}
    </div>
);

// Card Title
export const CardTitle = ({ children, className, icon: Icon }) => (
    <h3 className={cn(
        "font-semibold text-gray-900 dark:text-white",
        "flex items-center gap-2",
        className
    )}>
        {Icon && <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
        {children}
    </h3>
);

// Card Description
export const CardDescription = ({ children, className }) => (
    <p className={cn(
        "text-sm text-gray-500 dark:text-gray-400 mt-1",
        className
    )}>
        {children}
    </p>
);

// Card Body
export const CardBody = ({ children, className, noPadding = false }) => (
    <div className={cn(
        !noPadding && "p-6",
        className
    )}>
        {children}
    </div>
);

// Card Footer
export const CardFooter = ({ children, className, border = true }) => (
    <div className={cn(
        "px-6 py-4",
        border && "border-t border-gray-200 dark:border-gray-700",
        "bg-gray-50 dark:bg-gray-800/50",
        className
    )}>
        {children}
    </div>
);

// Stat Card
export const StatCard = ({
    title,
    value,
    subtitle,
    icon: Icon,
    gradient = 'from-blue-500 to-blue-600',
    trend,
    className
}) => (
    <Card className={cn("group relative overflow-hidden", className)} hover>
        {/* Gradient accent */}
        <div className={cn(
            "absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r",
            gradient
        )} />

        <CardBody>
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        {title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1 transition-transform group-hover:scale-105">
                        {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
                    </p>
                    {subtitle && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {subtitle}
                        </p>
                    )}
                    {trend !== undefined && (
                        <p className={cn(
                            "text-xs mt-1 flex items-center gap-1",
                            trend > 0 ? "text-emerald-600" : trend < 0 ? "text-red-600" : "text-gray-500"
                        )}>
                            {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
                        </p>
                    )}
                </div>
                {Icon && (
                    <div
                        className={cn(
                            "p-3 rounded-xl shadow-lg bg-gradient-to-br",
                            gradient,
                            "transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
                        )}
                    >
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                )}
            </div>
        </CardBody>
    </Card>
);

export default Card;
