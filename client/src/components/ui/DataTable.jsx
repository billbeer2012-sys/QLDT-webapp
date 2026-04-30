/*
 * Đường dẫn file: client/src/components/ui/DataTable.jsx
 * Phiên bản: 09/02/2026
 * Mô tả: Reusable DataTable wrapper với consistent styling
 */
import React from 'react';
import { cn } from '../../lib/utils';
import LoadingSpinner from './LoadingSpinner';

const DataTable = ({
    children,
    loading = false,
    emptyMessage = "Không có dữ liệu",
    emptyIcon: EmptyIcon,
    isEmpty = false,
    className
}) => {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <LoadingSpinner size="lg" text="Đang tải dữ liệu..." />
            </div>
        );
    }

    if (isEmpty) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                {EmptyIcon && <EmptyIcon className="w-16 h-16 mb-4 opacity-30" />}
                <p className="text-sm">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className={cn("overflow-x-auto", className)}>
            {children}
        </div>
    );
};

// Table Header Row
export const TableHeader = ({ children, className }) => (
    <thead className={cn(
        "bg-gray-50 dark:bg-gray-800/50",
        "border-b border-gray-200 dark:border-gray-700",
        className
    )}>
        {children}
    </thead>
);

// Table Header Cell
export const TableHeaderCell = ({ children, className, sortable, sorted, onSort, align = 'left' }) => {
    const alignClass = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    };

    return (
        <th
            className={cn(
                "px-4 py-3 text-xs font-semibold uppercase tracking-wider",
                "text-gray-600 dark:text-gray-300",
                alignClass[align],
                sortable && "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors",
                className
            )}
            onClick={sortable ? onSort : undefined}
        >
            <div className="flex items-center gap-1">
                {children}
                {sortable && sorted && (
                    <span className="text-blue-600 dark:text-blue-400">
                        {sorted === 'asc' ? '↑' : '↓'}
                    </span>
                )}
            </div>
        </th>
    );
};

// Table Body
export const TableBody = ({ children, className }) => (
    <tbody className={cn(
        "divide-y divide-gray-200 dark:divide-gray-700",
        className
    )}>
        {children}
    </tbody>
);

// Table Row
export const TableRow = ({ children, className, selected, onClick }) => (
    <tr
        className={cn(
            "transition-colors duration-150",
            "hover:bg-blue-50 dark:hover:bg-blue-900/20",
            selected && "bg-blue-50 dark:bg-blue-900/30",
            onClick && "cursor-pointer",
            className
        )}
        onClick={onClick}
    >
        {children}
    </tr>
);

// Table Cell
export const TableCell = ({ children, className, align = 'left' }) => {
    const alignClass = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    };

    return (
        <td className={cn(
            "px-4 py-3 text-sm text-gray-700 dark:text-gray-300",
            alignClass[align],
            className
        )}>
            {children}
        </td>
    );
};

export default DataTable;
