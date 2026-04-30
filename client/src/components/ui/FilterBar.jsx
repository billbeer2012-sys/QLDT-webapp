/*
 * Đường dẫn file: client/src/components/ui/FilterBar.jsx
 * Phiên bản: 09/02/2026
 * Mô tả: Reusable FilterBar component cho data pages
 */
import React from 'react';
import { cn } from '../../lib/utils';
import { Search, X, ChevronDown } from 'lucide-react';

// Container for filter bar
const FilterBar = ({ children, className }) => (
    <div className={cn(
        "flex flex-wrap items-center gap-3 p-4",
        "bg-gray-50 dark:bg-gray-800/50",
        "border-b border-gray-200 dark:border-gray-700",
        className
    )}>
        {children}
    </div>
);

// Search input
export const SearchInput = ({
    value,
    onChange,
    placeholder = "Tìm kiếm...",
    className
}) => (
    <div className={cn("relative", className)}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={cn(
                "w-full sm:w-64 pl-10 pr-10 py-2 rounded-lg",
                "border border-gray-300 dark:border-gray-600",
                "bg-white dark:bg-gray-700",
                "text-gray-900 dark:text-white",
                "placeholder-gray-400 dark:placeholder-gray-500",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "transition-all duration-200"
            )}
        />
        {value && (
            <button
                onClick={() => onChange({ target: { value: '' } })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
                <X className="w-4 h-4" />
            </button>
        )}
    </div>
);

// Select dropdown
export const FilterSelect = ({
    value,
    onChange,
    options = [],
    placeholder = "Chọn...",
    label,
    className,
    loading = false
}) => (
    <div className={cn("flex items-center gap-2", className)}>
        {label && (
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">
                {label}:
            </span>
        )}
        <div className="relative">
            <select
                value={value}
                onChange={onChange}
                disabled={loading}
                className={cn(
                    "appearance-none rounded-lg px-4 py-2 pr-10",
                    "border border-gray-300 dark:border-gray-600",
                    "bg-white dark:bg-gray-700",
                    "text-gray-900 dark:text-white",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                    "cursor-pointer transition-all duration-200",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
            >
                <option value="">{placeholder}</option>
                {options.map((opt, idx) => (
                    <option key={opt.value ?? idx} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
    </div>
);

// Action buttons group
export const FilterActions = ({ children, className }) => (
    <div className={cn("flex items-center gap-2 ml-auto", className)}>
        {children}
    </div>
);

// Separator
export const FilterSeparator = () => (
    <div className="hidden sm:block w-px h-8 bg-gray-300 dark:bg-gray-600" />
);

export default FilterBar;
