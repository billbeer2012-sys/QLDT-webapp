/*
* D:/QLDT-app/client/src/pages/AdmissionStatsPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient page header (Red/Orange -> Admission theme)
* - Premium filters and control panel
* - Upgraded StatCards with glassmorphism effect
* - Enhanced Charts container
* - Premium data table with sticky header
*/
import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts';
import { Target, UserCheck, UserPlus, Users, Loader2, ServerCrash, Download, BarChart3, Filter, FileSpreadsheet } from 'lucide-react';
import { exportToExcel } from '../lib/excelExporter';
import useMediaQuery from '../hooks/useMediaQuery';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { usePageLogger } from '../hooks/usePageLogger';

// Component Thẻ điểm (StatCard) - Upgraded
const StatCard = ({ title, value, icon, color, extraValue, extraLabel, gradientFrom, gradientTo }) => (
    <div className={`relative overflow-hidden bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group`}>
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />
        <div className="flex items-start justify-between relative z-10">
            <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString('vi-VN')}</h3>
                    {extraValue && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border`} style={{ color: color, borderColor: `${color}30` }}>
                            {extraValue}% {extraLabel}
                        </span>
                    )}
                </div>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradientFrom} ${gradientTo} text-white shadow-lg shadow-${color}/30`}>
                {icon}
            </div>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-2xl">
                <p className="font-bold text-base mb-3 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">{label}</p>
                <div className="space-y-1.5">
                    {payload.map((p, index) => {
                        let rateInfo = '';
                        if (p.dataKey === 'NV1') rateInfo = `(${data.TyLeNV1}%)`;
                        if (p.dataKey === 'Sum_Trungtuyen') rateInfo = `(${data.TyLeTT}%)`;
                        if (p.dataKey === 'Sum_Nhaphoc') rateInfo = `(${data.TyLeNH}%)`;
                        return (
                            <div key={index} className="flex items-center justify-between gap-4 text-sm font-medium" style={{ color: p.color }}>
                                <span>{p.name}:</span>
                                <span>{p.value.toLocaleString('vi-VN')} {rateInfo}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }
    return null;
};

// Component chính của trang
const AdmissionStatsPage = () => {
    const isMobile = useMediaQuery('(max-width: 768px)');
    const [availableKhoa, setAvailableKhoa] = useState([]);
    const [selectedKhoa, setSelectedKhoa] = useState('');
    const [availableDot, setAvailableDot] = useState([]);
    const [selectedDot, setSelectedDot] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
	
	usePageLogger('TK Tuyển sinh');

    useEffect(() => {
        const fetchKhoa = async () => {
            try {
                const res = await axiosInstance.get('/statistics/admission-cohorts');
                const khoaList = res.data.map(item => item.Khoa);
                setAvailableKhoa(khoaList);
                if (khoaList.length > 0) setSelectedKhoa(khoaList[0]);
            } catch (err) { toast.error("Không thể tải danh sách khóa tuyển sinh."); }
        };
        fetchKhoa();
    }, []);

    useEffect(() => {
        if (!selectedKhoa) return;
        setAvailableDot([]); setSelectedDot([]);
        const fetchDot = async () => {
            try {
                const res = await axiosInstance.get(`/statistics/admission-phases?khoa=${selectedKhoa}`);
                setAvailableDot(res.data);
                setSelectedDot(res.data.map(d => d.MaDXT));
            } catch (err) { toast.error("Không thể tải danh sách đợt tuyển sinh."); }
        };
        fetchDot();
    }, [selectedKhoa]);

    useEffect(() => {
        if (!selectedKhoa) return;
        const fetchData = async () => {
            setLoading(true); setError(null);
            try {
                const params = new URLSearchParams({ khoa: selectedKhoa, dxt: selectedDot.join(',') });
                const res = await axiosInstance.get(`/statistics/admissions?${params.toString()}`);
                setData(res.data);
            } catch (err) {
                setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại.');
                toast.error('Lỗi khi tải dữ liệu thống kê.');
            } finally { setLoading(false); }
        };
        fetchData();
    }, [selectedKhoa, selectedDot]);
    
    const processedData = useMemo(() => {
        return data.map(item => ({
            ...item,
            TyLeNV1: item.Chitieu > 0 ? ((item.NV1 / item.Chitieu) * 100).toFixed(1) : "0.0",
            TyLeTT: item.Chitieu > 0 ? ((item.Sum_Trungtuyen / item.Chitieu) * 100).toFixed(1) : "0.0",
            TyLeNH: item.Chitieu > 0 ? ((item.Sum_Nhaphoc / item.Chitieu) * 100).toFixed(1) : "0.0",
            TyLePL: item.Chitieu > 0 ? ((item.Sum_Phanlop / item.Chitieu) * 100).toFixed(1) : "0.0",
        }));
    }, [data]);

    const summary = useMemo(() => {
        const initial = { totalChitieu: 0, totalNV1: 0, totalTrungTuyen: 0, totalNhapHoc: 0 };
        const summaryData = processedData.reduce((acc, curr) => {
            acc.totalChitieu += curr.Chitieu;
            acc.totalNV1 += curr.NV1;
            acc.totalTrungTuyen += curr.Sum_Trungtuyen;
            acc.totalNhapHoc += curr.Sum_Nhaphoc;
            return acc;
        }, initial);
        summaryData.tyLeNV1 = summaryData.totalChitieu > 0 ? ((summaryData.totalNV1 / summaryData.totalChitieu) * 100).toFixed(1) : 0;
        summaryData.tyLeTrungTuyen = summaryData.totalChitieu > 0 ? ((summaryData.totalTrungTuyen / summaryData.totalChitieu) * 100).toFixed(1) : 0;
        summaryData.tyLeNhapHoc = summaryData.totalChitieu > 0 ? ((summaryData.totalNhapHoc / summaryData.totalChitieu) * 100).toFixed(1) : 0;
        return summaryData;
    }, [processedData]);

    const handleDotChange = (dxt) => {
        setSelectedDot(prev => prev.includes(dxt) ? prev.filter(d => d !== dxt) : [...prev, dxt]);
    };

    const handleExport = (format) => {
        if (processedData.length === 0) {
            toast.error("Không có dữ liệu để xuất."); return;
        }
        const dataToExport = processedData.map((item, index) => ({
            'Stt': index + 1,
            'Bậc ĐT': item.BacDT, 'Ngành nghề': item.Nganhhoc, 'Chỉ tiêu': item.Chitieu, 'NV1': item.NV1,
            'Tỷ lệ NV1 (%)': item.TyLeNV1, 'Trúng tuyển': item.Sum_Trungtuyen, 'Tỷ lệ TT (%)': item.TyLeTT,
            'Nhập học': item.Sum_Nhaphoc, 'Tỷ lệ NH (%)': item.TyLeNH, 'Phân lớp': item.Sum_Phanlop,
            'Tỷ lệ PL (%)': item.TyLePL,
        }));
        
        const filename = `ThongKeTuyenSinh_${selectedKhoa}`;
        const selectedDotInfo = selectedDot.length === availableDot.length ? "Tất cả" : selectedDot.map(sd => availableDot.find(d => d.MaDXT === sd)?.DotXT).join(', ');
        const subTitle = `Khóa tuyển sinh: ${selectedKhoa} - Đợt: ${selectedDotInfo}`;

        if (format === 'excel') {
            exportToExcel({
                data: dataToExport, filename, mainTitle: "THỐNG KÊ TUYỂN SINH", subTitle: subTitle
            });
        } else if (format === 'csv') {
            const csvContent = '\uFEFF' + 
                Object.keys(dataToExport[0]).join(',') + '\n' + 
                dataToExport.map(row => Object.values(row).join(',')).join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = `${filename}.csv`;
            link.click();
        }
        toast.success(`Đã xuất file ${format.toUpperCase()} thành công!`);
    };
    
    return (
        <div className="p-4 md:p-6 bg-gray-100 dark:bg-gray-900 min-h-full h-full overflow-auto">
             {/* Premium Page Header */}
             <div className="mb-6">
                <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 rounded-2xl px-8 py-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl opacity-50" />
                    
                    <h1 className="text-3xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-4">
                        <BarChart3 className="w-10 h-10 text-white" />
                        THỐNG KÊ TUYỂN SINH
                    </h1>
                </div>
            </div>

            {/* Filters Panel */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8 transition-all hover:shadow-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-3">
                        <label htmlFor="khoa-select" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                             <Target className="w-4 h-4 text-red-500" /> Khóa tuyển sinh
                        </label>
                        <div className="relative">
                            <select 
                                id="khoa-select" 
                                value={selectedKhoa} 
                                onChange={(e) => setSelectedKhoa(e.target.value)} 
                                className="w-full pl-4 pr-10 py-2.5 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all duration-200 appearance-none font-semibold text-gray-800 dark:text-white"
                            >
                                {availableKhoa.map(k => <option key={k} value={k}>{k}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-9">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <Filter className="w-4 h-4 text-indigo-500" /> Đợt tuyển sinh (chọn nhiều)
                        </label>
                        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                             {availableDot.map(d => {
                                 const isSelected = selectedDot.includes(d.MaDXT);
                                 return (
                                    <button 
                                        key={d.MaDXT} 
                                        onClick={() => handleDotChange(d.MaDXT)} 
                                        className={`px-4 py-1.5 text-sm rounded-lg transition-all duration-200 border transform active:scale-95 ${
                                            isSelected 
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold border-transparent shadow-md' 
                                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                        }`}
                                    >
                                        {d.DotXT}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {loading && (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-16 h-16 animate-spin text-red-500 mb-4" />
                    <p className="text-xl font-medium text-gray-500">Đang tải dữ liệu phân tích...</p>
                </div>
            )}

            {error && !loading && (
                <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-red-100">
                    <div className="p-4 bg-red-100 rounded-full mb-4">
                        <ServerCrash className="w-12 h-12 text-red-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Đã xảy ra lỗi</h3>
                    <p className="text-gray-500 dark:text-gray-400">{error}</p>
                </div>
            )}
            
            {!loading && !error && (
            <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard 
                        title="Tổng Chỉ tiêu" 
                        value={summary.totalChitieu} 
                        icon={<Target className="w-8 h-8"/>} 
                        color="#3b82f6" 
                        gradientFrom="from-blue-400" 
                        gradientTo="to-blue-600" 
                    />
                    <StatCard 
                        title="Tổng Đăng ký (NV1)" 
                        value={summary.totalNV1} 
                        icon={<UserPlus className="w-8 h-8"/>} 
                        color="#f97316" 
                        extraValue={summary.tyLeNV1} 
                        extraLabel="chỉ tiêu" 
                        gradientFrom="from-orange-400" 
                        gradientTo="to-orange-600"
                    />
                    <StatCard 
                        title="Tổng Trúng tuyển" 
                        value={summary.totalTrungTuyen} 
                        icon={<UserCheck className="w-8 h-8"/>} 
                        color="#22c55e" 
                        extraValue={summary.tyLeTrungTuyen} 
                        extraLabel="chỉ tiêu" 
                        gradientFrom="from-green-400" 
                        gradientTo="to-green-600"
                    />
                    <StatCard 
                        title="Tổng Nhập học" 
                        value={summary.totalNhapHoc} 
                        icon={<Users className="w-8 h-8"/>} 
                        color="#8b5cf6" 
                        extraValue={summary.tyLeNhapHoc} 
                        extraLabel="chỉ tiêu" 
                        gradientFrom="from-violet-400" 
                        gradientTo="to-violet-600"
                    />
                </div>
                
                <div className="flex flex-col gap-8">
                    {/* Chart Section */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <BarChart3 className="w-6 h-6 text-indigo-500" />
                                Biểu đồ phân tích tuyển sinh
                            </h3>
                        </div>
                        <div style={{ width: '100%', height: isMobile ? 600 : 500 }}>
                            <ResponsiveContainer>
                                <ComposedChart data={processedData} layout={isMobile ? 'vertical' : 'horizontal'} margin={isMobile ? { top: 20, right: 30, left: 20, bottom: 20 } : { top: 20, right: 20, left: 20, bottom: 120 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                    {isMobile ? (
                                        <>
                                            <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                            <YAxis type="category" dataKey="NganhViettat" width={100} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                                        </>
                                    ) : (
                                        <>
                                            <XAxis dataKey="NganhViettat" angle={-45} textAnchor="end" interval={0} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={20} />
                                            <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                        </>
                                    )}
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}/>
                                    <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '14px', fontWeight: 500 }} iconType="circle" />
                                    <Bar dataKey="NV1" name="NV1" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="Sum_Trungtuyen" name="Trúng tuyển" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="Sum_Nhaphoc" name="Nhập học" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                    <Line type="monotone" dataKey="Chitieu" name="Cd Chỉ tiêu" stroke="#3b82f6" strokeWidth={3} dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4, fill: '#fff' }} activeDot={{ r: 6 }}>
                                        <LabelList dataKey="Chitieu" position={isMobile ? "right" : "top"} fill="#3b82f6" fontSize={12} fontWeight="bold" offset={10} />
                                    </Line>
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Data Table Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <FileSpreadsheet className="w-6 h-6 text-green-600" />
                                Bảng dữ liệu chi tiết
                            </h3>
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <button disabled={loading || data.length === 0} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-bold rounded-xl shadow-md hover:from-green-700 hover:to-emerald-700 transition-all duration-200 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                        <Download className="w-4 h-4" /> Xuất dữ liệu
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content align="end" className="w-56 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-in fade-in zoom-in duration-200">
                                        <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors">
                                            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Xuất Excel (.xlsx)
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors">
                                            <FileSpreadsheet className="w-4 h-4 text-blue-600" /> Xuất CSV (.csv)
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs font-bold uppercase bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 text-gray-600 dark:text-gray-300">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600">Stt</th>
                                        <th scope="col" className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">Bậc ĐT</th>
                                        <th scope="col" className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">Ngành nghề</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-blue-600">Chỉ tiêu</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-orange-600">NV1</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-orange-600">% NV1</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-green-600">Trúng tuyển</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-green-600">% TT</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-purple-600">Nhập học</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-purple-600">% NH</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-gray-600">Phân lớp</th>
                                        <th scope="col" className="px-6 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-gray-600">% PL</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {processedData.map((item, index) => (
                                        <tr key={index} className="bg-white dark:bg-gray-800 hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="px-6 py-4 text-center font-medium text-gray-500">{index + 1}</td>
                                            <td className="px-6 py-4 font-medium">{item.BacDT}</td>
                                            <td className="px-6 py-4 font-semibold text-gray-800 dark:text-white">{item.Nganhhoc}</td>
                                            <td className="px-6 py-4 text-center font-bold text-blue-600 dark:text-blue-400 bg-blue-50/30">{item.Chitieu.toLocaleString('vi-VN')}</td>
                                            <td className="px-6 py-4 text-center font-bold text-orange-600 dark:text-orange-400">{item.NV1.toLocaleString('vi-VN')}</td>
                                            <td className="px-6 py-4 text-center font-medium text-orange-600/70 dark:text-orange-400/70">{item.TyLeNV1}%</td>
                                            <td className="px-6 py-4 text-center font-bold text-green-600 dark:text-green-400 bg-green-50/30">{item.Sum_Trungtuyen.toLocaleString('vi-VN')}</td>
                                            <td className="px-6 py-4 text-center font-medium text-green-600/70 dark:text-green-400/70">{item.TyLeTT}%</td>
                                            <td className="px-6 py-4 text-center font-bold text-purple-600 dark:text-purple-400 bg-purple-50/30">{item.Sum_Nhaphoc.toLocaleString('vi-VN')}</td>
                                            <td className="px-6 py-4 text-center font-medium text-purple-600/70 dark:text-purple-400/70">{item.TyLeNH}%</td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-700 dark:text-gray-300">{item.Sum_Phanlop.toLocaleString('vi-VN')}</td>
                                            <td className="px-6 py-4 text-center font-medium text-gray-500 dark:text-gray-400">{item.TyLePL}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </>
            )}
        </div>
    );
};

export default AdmissionStatsPage;
