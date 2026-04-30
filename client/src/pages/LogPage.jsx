/*
* Đường dẫn file: D:\QLDT-app\client\src\pages\LogPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient page header (Slate -> Zinc)
* - Premium control panel with rounded-2xl container
* - Upgraded inputs (border-2, focus ring) and toggle buttons
* - Gradient table header, improved row styling with break-words
* - Premium action buttons (Gradient Blue/Green)
*/
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { Loader, Calendar, Download, AlertCircle, Search, Server, Database, History, FileText } from 'lucide-react';
import moment from 'moment-timezone';

// --- HÀM HỖ TRỢ (Không thay đổi) ---
const exportToCsv = (filename, rows) => {
    if (!rows || !rows.length) { return; }
    const separator = ',';
    const keys = Object.keys(rows[0]);
    const csvContent =
        keys.join(separator) + '\n' +
        rows.map(row => {
            return keys.map(k => {
                let cell = row[k] === null || row[k] === undefined ? '' : row[k];
                cell = cell instanceof Date ? cell.toLocaleString() : cell.toString().replace(/"/g, '""');
                if (cell.search(/("|,|\n)/g) >= 0) { cell = `"${cell}"`; }
                return cell;
            }).join(separator);
        }).join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

const LogPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dateRange, setDateRange] = useState({
        startDate: moment().subtract(2, 'days').format('YYYY-MM-DD'),
        endDate: moment().format('YYYY-MM-DD'),
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [logSource, setLogSource] = useState('webapp');
    const initialFetchDone = useRef(false);

    const fetchLogs = useCallback(async (start, end, term, source) => {
        setLoading(true);
        setError('');
        try {
            const response = await axiosInstance.get('/log', {
                params: {
                    startDate: start,
                    endDate: end,
                    searchTerm: term,
                    logSource: source
                }
            });
            setLogs(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Không thể tải dữ liệu log. Bạn có thể không có quyền truy cập.');
            setLogs([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleDateChange = (e) => {
        const { name, value } = e.target;
        setDateRange(prev => ({ ...prev, [name]: value }));
    };

    const handleFilter = () => {
        fetchLogs(dateRange.startDate, dateRange.endDate, searchTerm, logSource);
    }

    useEffect(() => {
        if (!initialFetchDone.current) {
            fetchLogs(dateRange.startDate, dateRange.endDate, '', 'webapp');
            initialFetchDone.current = true;
        }
    }, [fetchLogs, dateRange.startDate, dateRange.endDate]);

    const handleExport = () => {
        if (logs.length > 0) {
            toast.success("Đang xuất file CSV...");
            const sourceName = logSource === 'webapp' ? 'Log_Webapp' : 'Log_EdumanUNI';
            const filename = `${sourceName}_Tu_${dateRange.startDate}_Den_${dateRange.endDate}.csv`;
            exportToCsv(filename, logs);
        } else {
            toast.error("Không có dữ liệu để xuất.");
        }
    };

    const handleSourceChange = (newSource) => {
        setLogSource(newSource);
        fetchLogs(dateRange.startDate, dateRange.endDate, searchTerm, newSource);
    }

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-100 dark:bg-gray-900">
            {/* Premium Page Header */}
            <div className="mb-4">
                <div className="bg-gradient-to-r from-slate-700 via-gray-700 to-zinc-700 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-3">
                        <History className="w-7 h-7" />
                        {logSource === 'webapp' ? 'NHẬT KÝ HỆ THỐNG (WEBAPP)' : 'NHẬT KÝ HỆ THỐNG (EDUMANUNI)'}
                    </h1>
                </div>
            </div>

            {/* Control Panel */}
            <div className="mb-4 p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col gap-5">
                {/* Source Selection Toggle */}
                <div className="flex justify-center">
                    <div className="flex items-center p-1.5 bg-gray-100 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                        <button
                            onClick={() => handleSourceChange('webapp')}
                            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${logSource === 'webapp'
                                    ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
                                }`}
                        >
                            <Server className="w-4 h-4" />
                            Webapp
                        </button>
                        <button
                            onClick={() => handleSourceChange('eduman')}
                            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${logSource === 'eduman'
                                    ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
                                }`}
                        >
                            <Database className="w-4 h-4" />
                            EdumanUNI
                        </button>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row items-end gap-4">
                    {/* Date Filters */}
                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        <div className="flex-1 min-w-[150px]">
                            <label htmlFor="startDate" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-blue-500" /> Từ ngày
                            </label>
                            <input
                                type="date"
                                id="startDate"
                                name="startDate"
                                value={dateRange.startDate}
                                onChange={handleDateChange}
                                className="w-full p-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                            />
                        </div>
                        <div className="flex-1 min-w-[150px]">
                            <label htmlFor="endDate" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-blue-500" /> Đến ngày
                            </label>
                            <input
                                type="date"
                                id="endDate"
                                name="endDate"
                                value={dateRange.endDate}
                                onChange={handleDateChange}
                                className="w-full p-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                            />
                        </div>
                    </div>

                    {/* Search Input */}
                    <div className="flex-grow w-full lg:w-auto">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
                            <Search className="w-4 h-4 text-blue-500" /> Tìm kiếm
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Tìm theo người dùng, công việc, ghi chú..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
                                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
                            />
                            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 w-full lg:w-auto">
                        <button
                            onClick={handleFilter}
                            disabled={loading}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 shadow-sm transition-all duration-200 font-semibold text-sm"
                        >
                            <Search className="w-4 h-4" />
                            Xem
                        </button>
                        <button
                            onClick={handleExport}
                            disabled={loading || logs.length === 0}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all duration-200 font-semibold text-sm"
                        >
                            <Download className="w-4 h-4" />
                            Xuất
                        </button>
                    </div>
                </div>
            </div>

            {/* Table Container */}
            <div className="flex-grow overflow-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 relative">
                {loading ? (
                    <div className="absolute inset-0 bg-white/60 dark:bg-gray-800/60 z-10 flex flex-col items-center justify-center rounded-2xl">
                        <Loader className="w-10 h-10 animate-spin text-indigo-600 mb-2" />
                        <span className="text-sm text-gray-500 font-medium">Đang tải dữ liệu...</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-10 text-red-600">
                        <AlertCircle className="w-12 h-12 mb-4" />
                        <p className="font-semibold">{error}</p>
                    </div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 table-fixed">
                        <thead className="bg-gradient-to-r from-gray-700 to-gray-800 text-white sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-[15%]">Thời gian</th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-[10%]">Người dùng</th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-[15%]">Cửa sổ</th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-[15%]">Công việc</th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider w-[45%]">Ghi chú</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                            {logs.map((log, index) => (
                                <tr key={index} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                                    <td className="px-6 py-3.5 text-sm text-gray-600 dark:text-gray-400 break-words">{log.Thoigian}</td>
                                    <td className="px-6 py-3.5 text-sm font-medium text-blue-600 dark:text-blue-400 break-words">{log.MaUser}</td>
                                    <td className="px-6 py-3.5 text-sm text-gray-700 dark:text-gray-300 break-words font-medium">{log.Cuaso}</td>
                                    <td className="px-6 py-3.5 text-sm text-gray-600 dark:text-gray-400 break-words">{log.Congviec}</td>
                                    <td className="px-6 py-3.5 text-sm text-gray-500 dark:text-gray-400 break-words leading-relaxed relative group">
                                        <div className="flex items-start gap-2">
                                            <FileText className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <span>{log.Ghichu}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {!loading && !error && logs.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <History className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">Không có dữ liệu log cho các tiêu chí đã chọn.</p>
                        <p className="text-sm text-gray-400 mt-1">Vui lòng thử thay đổi bộ lọc hoặc ngày tháng.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogPage;
