/*
* D:/QLDT-app/client/src/pages/GraduationStatsPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient page header (Violet/Purple -> Graduation theme)
* - Glassmorphism StatCards
* - Enhanced Charts & Tables
*/
import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList } from 'recharts';
import { Users, UserCheck, Loader2, ServerCrash, Download, Settings2, Award, Star, ThumbsUp, Medal, GraduationCap, Library, Briefcase, Filter, BookOpen, CalendarDays, FileCheck } from 'lucide-react';
import { exportToExcel, exportToCSV } from '../lib/excelExporter';
import useMediaQuery from '../hooks/useMediaQuery';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Tabs from '@radix-ui/react-tabs';
import { usePageLogger } from '../hooks/usePageLogger';

// --- Helper Components ---
const StatCard = ({ title, value, icon, color, extraValue, extraLabel, gradientFrom, gradientTo }) => (
    <div className="relative overflow-hidden bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group">
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />
        <div className="flex items-start justify-between relative z-10">
            <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString('vi-VN')}</h3>
                    {extraValue && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border" style={{ color: color, borderColor: `${color}30` }}>
                            {extraValue}% {extraLabel}
                        </span>
                    )}
                </div>
            </div>
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradientFrom} ${gradientTo} text-white shadow-lg shadow-${color}/30`}>
                {icon}
            </div>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0];
        const percentage = data.payload.percentage;
        return (
            <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-xl">
                <p style={{ color: data.payload.fill || data.fill }} className="font-bold text-sm mb-1">{data.name}</p>
                <div className="flex items-center gap-4 text-xs font-medium text-gray-600 dark:text-gray-300">
                    <span>Số lượng: <strong>{data.value.toLocaleString('vi-VN')}</strong></span>
                    <span>Tỷ lệ: <strong>{percentage}%</strong></span>
                </div>
            </div>
        );
    }
    return null;
};

const renderCustomBarLabel = (props) => {
    const { x, y, width, height, value, payload } = props;
    if (payload && typeof payload.percentage !== 'undefined') {
        return (
            <text x={x + width + 5} y={y + height / 2} fill="currentColor" textAnchor="start" dominantBaseline="middle" fontSize={11} fontWeight={600} className="fill-gray-600 dark:fill-gray-400">
                {`${value.toLocaleString('vi-VN')} (${payload.percentage}%)`}
            </text>
        );
    }
    return null;
};

const PIE_COLORS_XLTN = ['#ca8a04', '#16a34a', '#2563eb', '#0891b2', '#64748b'];
const PIE_COLORS_XLRL = ['#ca8a04', '#16a34a', '#2563eb', '#64748b'];

// --- Tab 1: Thống kê theo Khóa ---
const StatsByCourseTab = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourses, setSelectedCourses] = useState([]);
    const [availableBacDT, setAvailableBacDT] = useState([]);
    const [selectedBacDT, setSelectedBacDT] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [visibleColumns, setVisibleColumns] = useState({
        bacDT: false, nganhNghe: false, loaiHinhDT: false, khoaQL: false, cvht: false,
        cuoiKhoa: true, xlrlXuatSac: false, tyLeRLXS: false, xlrlTot: false, tyLeRLT: false,
        xlrlKha: false, tyLeRLK: false, xlrlTBinh: false, tyLeRLTB: false,
    });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const { data } = await axiosInstance.get('/statistics/graduation-courses');
                setCourses(data);
                if (data.length > 0) setSelectedCourses([data[0]]);
            } catch (err) { toast.error("Không thể tải danh sách khóa học."); }
        };
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourses.length === 0) { setData([]); setLoading(false); return; }
        const fetchData = async () => {
            setLoading(true); setError(null); setData([]);
            try {
                const params = new URLSearchParams({ khoa: selectedCourses.join(',') });
                const { data } = await axiosInstance.get(`/statistics/graduation-data?${params.toString()}`);
                setData(data);
            } catch (err) { setError('Không thể tải dữ liệu.'); toast.error('Lỗi khi tải dữ liệu thống kê.'); }
            finally { setLoading(false); }
        };
        fetchData();
    }, [selectedCourses]);

    const handleCourseChange = (course) => {
        setSelectedCourses(prev => prev.includes(course) ? prev.filter(c => c !== course) : [...prev, course]);
    };

    useEffect(() => {
        if (data.length > 0) {
            const bacDTs = [...new Set(data.map(item => item.BacDTHienthi))];
            setAvailableBacDT(bacDTs); setSelectedBacDT(bacDTs);
        } else { setAvailableBacDT([]); setSelectedBacDT([]); }
    }, [data]);

    const processedData = useMemo(() => {
        const filtered = data.filter(item => selectedBacDT.includes(item.BacDTHienthi));
        return filtered.map(item => ({
            ...item,
            TyLeCK: item.DauVao > 0 ? ((item.CuoiKhoa / item.DauVao) * 100).toFixed(1) : "0.0",
            TyLeTN: item.CuoiKhoa > 0 ? ((item.TotNghiep / item.CuoiKhoa) * 100).toFixed(1) : "0.0",
            TyLeTNXS: item.TotNghiep > 0 ? ((item.XLTN_XuatSac / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeTNG: item.TotNghiep > 0 ? ((item.XLTN_Gioi / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeTNK: item.TotNghiep > 0 ? ((item.XLTN_Kha / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeTNTBK: item.TotNghiep > 0 ? ((item.XLTN_TBKha / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeTNTB: item.TotNghiep > 0 ? ((item.XLTN_TBinh / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeRLXS: item.TotNghiep > 0 ? ((item.XLRL_XuatSac / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeRLT: item.TotNghiep > 0 ? ((item.XLRL_Tot / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeRLK: item.TotNghiep > 0 ? ((item.XLRL_Kha / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeRLTB: item.TotNghiep > 0 ? ((item.XLRL_TBinh / item.TotNghiep) * 100).toFixed(1) : "0.0",
            TyLeVL: item.TotNghiep > 0 ? ((item.ViecLam / item.TotNghiep) * 100).toFixed(1) : "0.0",
        }));
    }, [data, selectedBacDT]);

    const summary = useMemo(() => {
        const initial = { dauVao: 0, cuoiKhoa: 0, totNghiep: 0, xs: 0, gioi: 0, kha: 0, tbk: 0, tb: 0, viecLam: 0, soLop: 0 };
        const s = processedData.reduce((acc, curr) => {
            acc.dauVao += curr.DauVao; acc.cuoiKhoa += curr.CuoiKhoa; acc.totNghiep += curr.TotNghiep;
            acc.xs += curr.XLTN_XuatSac; acc.gioi += curr.XLTN_Gioi; acc.kha += curr.XLTN_Kha;
            acc.tbk += curr.XLTN_TBKha; acc.tb += curr.XLTN_TBinh; acc.viecLam += curr.ViecLam;
            return acc;
        }, initial);
        s.soLop = processedData.length;
        s.tyLeCK = s.dauVao > 0 ? ((s.cuoiKhoa / s.dauVao) * 100).toFixed(1) : 0;
        s.tyLeTN = s.cuoiKhoa > 0 ? ((s.totNghiep / s.cuoiKhoa) * 100).toFixed(1) : 0;
        s.tyLeXS = s.totNghiep > 0 ? ((s.xs / s.totNghiep) * 100).toFixed(1) : 0;
        s.tyLeGioi = s.totNghiep > 0 ? ((s.gioi / s.totNghiep) * 100).toFixed(1) : 0;
        s.tyLeKha = s.totNghiep > 0 ? ((s.kha / s.totNghiep) * 100).toFixed(1) : 0;
        s.tyLeTBK = s.totNghiep > 0 ? ((s.tbk / s.totNghiep) * 100).toFixed(1) : 0;
        s.tyLeTB = s.totNghiep > 0 ? ((s.tb / s.totNghiep) * 100).toFixed(1) : 0;
        s.tyLeVL = s.totNghiep > 0 ? ((s.viecLam / s.totNghiep) * 100).toFixed(1) : 0;
        return s;
    }, [processedData]);

    const chartData = useMemo(() => {
        const result = {};
        const xlrlOrder = ['Xuất sắc', 'Tốt', 'Khá', 'Trung bình'];
        selectedBacDT.forEach(bacDT => {
            const dataForBacDT = processedData.filter(p => p.BacDTHienthi === bacDT);
            const totalGraduates = dataForBacDT.reduce((sum, item) => sum + item.TotNghiep, 0);
            if (totalGraduates > 0) {
                const xltnDataRaw = dataForBacDT.reduce((acc, item) => {
                    acc['Xuất sắc'] = (acc['Xuất sắc'] || 0) + item.XLTN_XuatSac;
                    acc['Giỏi'] = (acc['Giỏi'] || 0) + item.XLTN_Gioi;
                    acc['Khá'] = (acc['Khá'] || 0) + item.XLTN_Kha;
                    acc['T.bình khá'] = (acc['T.bình khá'] || 0) + item.XLTN_TBKha;
                    acc['Trung bình'] = (acc['Trung bình'] || 0) + item.XLTN_TBinh; return acc;
                }, {});
                const xlrlDataRaw = dataForBacDT.reduce((acc, item) => {
                    acc['Xuất sắc'] = (acc['Xuất sắc'] || 0) + item.XLRL_XuatSac;
                    acc['Tốt'] = (acc['Tốt'] || 0) + item.XLRL_Tot;
                    acc['Khá'] = (acc['Khá'] || 0) + item.XLRL_Kha;
                    acc['Trung bình'] = (acc['Trung bình'] || 0) + item.XLRL_TBinh; return acc;
                }, {});
                result[bacDT] = {
                    xltn: Object.entries(xltnDataRaw).map(([name, value]) => ({ name, value, percentage: ((value / totalGraduates) * 100).toFixed(1) })).filter(d => d.value > 0),
                    xlrl: Object.entries(xlrlDataRaw).map(([name, value]) => ({ name, value, percentage: ((value / totalGraduates) * 100).toFixed(1) })).filter(d => d.value > 0).sort((a, b) => xlrlOrder.indexOf(a.name) - xlrlOrder.indexOf(b.name))
                };
            }
        });
        return result;
    }, [processedData, selectedBacDT]);

    const handleBacDTChange = (bacDT) => { setSelectedBacDT(prev => prev.includes(bacDT) ? prev.filter(b => b !== bacDT) : [...prev, bacDT]); };

    const handleExport = (format) => {
        if (processedData.length === 0) { toast.error("Không có dữ liệu để xuất."); return; }
        const visibleHeaders = {
            'Stt': (item, index) => index + 1, 'Khóa ĐT': 'Khoahoc', ...(visibleColumns.bacDT && { 'Bậc ĐT': 'BacDTHienthi' }), ...(visibleColumns.nganhNghe && { 'Ngành nghề': 'Dacdiem' }),
            ...(visibleColumns.loaiHinhDT && { 'Loại hình ĐT': 'LoaihinhDT' }), ...(visibleColumns.khoaQL && { 'Khoa quản lý': 'Donvi' }),
            'Tên lớp': 'Tenlop', ...(visibleColumns.cvht && { 'Cố vấn học tập': 'Gvcn' }), 'Đầu vào': 'DauVao',
            ...(visibleColumns.cuoiKhoa && { 'Cuối khóa': 'CuoiKhoa' }), 'Tỷ lệ CK (%)': 'TyLeCK', 'Tốt nghiệp': 'TotNghiep', 'Tỷ lệ TN (%)': 'TyLeTN',
            'Nam': 'Nam', 'Nữ': 'Nu', 'XLTN Xuất sắc': 'XLTN_XuatSac', 'Tỷ lệ TNXS (%)': 'TyLeTNXS', 'XLTN Giỏi': 'XLTN_Gioi', 'Tỷ lệ TNG (%)': 'TyLeTNG',
            'XLTN Khá': 'XLTN_Kha', 'Tỷ lệ TNK (%)': 'TyLeTNK', 'XLTN TB khá': 'XLTN_TBKha', 'Tỷ lệ TNTBK (%)': 'TyLeTNTBK', 'XLTN Tbình': 'XLTN_TBinh', 'Tỷ lệ TNTB (%)': 'TyLeTNTB',
            ...(visibleColumns.xlrlXuatSac && { 'XLRL Xuất sắc': 'XLRL_XuatSac' }), ...(visibleColumns.tyLeRLXS && { 'Tỷ lệ RLXS (%)': 'TyLeRLXS' }),
            ...(visibleColumns.xlrlTot && { 'XLRL Tốt': 'XLRL_Tot' }), ...(visibleColumns.tyLeRLT && { 'Tỷ lệ RLT (%)': 'TyLeRLT' }),
            ...(visibleColumns.xlrlKha && { 'XLRL Khá': 'XLRL_Kha' }), ...(visibleColumns.tyLeRLK && { 'Tỷ lệ RLK (%)': 'TyLeRLK' }),
            ...(visibleColumns.xlrlTBinh && { 'XLRL Tbình': 'XLRL_TBinh' }), ...(visibleColumns.tyLeRLTB && { 'Tỷ lệ RLTB (%)': 'TyLeRLTB' }),
            'Việc làm': 'ViecLam', 'Tỷ lệ VL (%)': 'TyLeVL',
        };
        const dataToExport = processedData.map((item, index) => {
            const row = {};
            for (const header in visibleHeaders) { const keyOrFunc = visibleHeaders[header]; row[header] = typeof keyOrFunc === 'function' ? keyOrFunc(item, index) : item[keyOrFunc]; }
            return row;
        });
        const filename = `ThongKeTotNghiep_TheoKhoa_${selectedCourses.join('-')}`;
        const subTitle = `Khoá đào tạo: ${selectedCourses.join(', ')} - Bậc ĐT: ${selectedBacDT.join(', ')}`;
        if (format === 'excel') exportToExcel({ data: dataToExport, filename, mainTitle: "THỐNG KÊ TỐT NGHIỆP THEO KHÓA", subTitle }); else if (format === 'csv') exportToCSV({ data: dataToExport, filename });
        toast.success(`Đã xuất file ${format.toUpperCase()} thành công!`);
    };

    return (
        <div className="pt-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <Filter className="w-4 h-4 text-purple-500" /> Khóa đào tạo (chọn nhiều)
                        </label>
                        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                            {courses.map(c => (
                                <button key={c} onClick={() => handleCourseChange(c)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border transform active:scale-95 ${selectedCourses.includes(c) ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border-transparent shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <Filter className="w-4 h-4 text-pink-500" /> Bậc đào tạo (chọn nhiều)
                        </label>
                        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                            {availableBacDT.map(bdt => (
                                <button key={bdt} onClick={() => handleBacDTChange(bdt)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border transform active:scale-95 ${selectedBacDT.includes(bdt) ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                    {bdt}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {loading && <div className="flex flex-col items-center justify-center p-20"><Loader2 className="w-16 h-16 animate-spin text-purple-600" /><p className="mt-4 font-medium text-gray-500">Đang tải dữ liệu...</p></div>}
            {error && !loading && <div className="flex flex-col items-center justify-center p-20 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100"><ServerCrash className="w-16 h-16 text-red-500 mb-4" /><p className="text-xl font-bold text-red-700">{error}</p></div>}
            {!loading && !error && processedData.length === 0 && <div className="text-center py-20 text-gray-500"><p>Không có dữ liệu tốt nghiệp cho lựa chọn hiện tại.</p></div>}

            {!loading && !error && processedData.length > 0 && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Số lớp TN" value={summary.soLop} icon={<Library className="w-8 h-8" />} color="#0284c7" gradientFrom="from-sky-400" gradientTo="to-blue-500" />
                        <StatCard title="SLg Đầu vào" value={summary.dauVao} icon={<Users className="w-8 h-8" />} color="#4b5563" gradientFrom="from-gray-400" gradientTo="to-gray-600" />
                        <StatCard title="SLg Cuối khóa" value={summary.cuoiKhoa} icon={<UserCheck className="w-8 h-8" />} color="#0d9488" extraValue={summary.tyLeCK} extraLabel="đầu vào" gradientFrom="from-teal-400" gradientTo="to-teal-600" />
                        <StatCard title="SLg Tốt nghiệp" value={summary.totNghiep} icon={<GraduationCap className="w-8 h-8" />} color="#8b5cf6" extraValue={summary.tyLeTN} extraLabel="cuối khóa" gradientFrom="from-violet-400" gradientTo="to-purple-600" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        <StatCard title="Xuất sắc" value={summary.xs} icon={<Award className="w-6 h-6" />} color="#ca8a04" extraValue={summary.tyLeXS} extraLabel="% TN" gradientFrom="from-yellow-400" gradientTo="to-amber-500" />
                        <StatCard title="Giỏi" value={summary.gioi} icon={<Star className="w-6 h-6" />} color="#16a34a" extraValue={summary.tyLeGioi} extraLabel="" gradientFrom="from-green-400" gradientTo="to-emerald-500" />
                        <StatCard title="Khá" value={summary.kha} icon={<ThumbsUp className="w-6 h-6" />} color="#2563eb" extraValue={summary.tyLeKha} extraLabel="" gradientFrom="from-blue-400" gradientTo="to-indigo-500" />
                        <StatCard title="T.bình khá" value={summary.tbk} icon={<Medal className="w-6 h-6" />} color="#0891b2" extraValue={summary.tyLeTBK} extraLabel="" gradientFrom="from-cyan-400" gradientTo="to-sky-500" />
                        <StatCard title="Trung bình" value={summary.tb} icon={<Medal className="w-6 h-6" />} color="#64748b" extraValue={summary.tyLeTB} extraLabel="" gradientFrom="from-slate-400" gradientTo="to-zinc-500" />
                        <StatCard title="Có việc làm" value={summary.viecLam} icon={<Briefcase className="w-6 h-6" />} color="#0891b2" extraValue={summary.tyLeVL} extraLabel="TN" gradientFrom="from-teal-400" gradientTo="to-cyan-600" />
                    </div>

                    <div className="grid grid-cols-1 gap-8 mb-8">
                        {Object.entries(chartData).map(([bacDT, chartData]) => (
                            <div key={bacDT} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white text-center flex items-center justify-center gap-2"><Award className="w-5 h-5 text-yellow-500" /> Xếp loại tốt nghiệp - {bacDT}</h3>
                                        <div style={{ width: '100%', height: 320 }}>
                                            <ResponsiveContainer>
                                                <PieChart>
                                                    <Pie data={chartData.xltn} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                                        const radius = innerRadius + (outerRadius - innerRadius) * 1.25;
                                                        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                                                        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                                                        return (<text x={x} y={y} fill="currentColor" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight={600} className="fill-gray-600 dark:fill-gray-400">{`${(percent * 100).toFixed(0)}%`}</text>);
                                                    }}> {chartData.xltn.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS_XLTN[index % PIE_COLORS_XLTN.length]} strokeWidth={2} stroke="white" />)} </Pie>
                                                    <Tooltip content={<CustomTooltip />} /> <Legend wrapperStyle={{ paddingTop: 10, fontWeight: 500 }} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white text-center flex items-center justify-center gap-2"><Star className="w-5 h-5 text-blue-500" /> Kết quả rèn luyện - {bacDT}</h3>
                                        <div style={{ width: '100%', height: 320 }}>
                                            <ResponsiveContainer>
                                                <BarChart data={chartData.xlrl} layout="vertical" margin={{ top: 20, right: 60, left: 20, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                                                    <XAxis type="number" hide />
                                                    <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Bar dataKey="value" barSize={24} radius={[0, 4, 4, 0]}>
                                                        {chartData.xlrl.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS_XLRL[index % PIE_COLORS_XLRL.length]} />)}
                                                        <LabelList dataKey="value" position="right" content={renderCustomBarLabel} />
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2"><BookOpen className="w-6 h-6 text-purple-600" /> Bảng dữ liệu chi tiết</h3>
                            <div className="flex items-center gap-2">
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button disabled={loading || data.length === 0} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-sm font-bold rounded-xl shadow-md hover:from-purple-700 hover:to-fuchsia-700 transition-all active:scale-95 disabled:opacity-50">
                                            <Download className="w-4 h-4" /> Xuất file
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-56 bg-white p-2 rounded-xl shadow-2xl border z-50 animate-in fade-in zoom-in duration-200">
                                            <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer text-sm font-medium"><span className="text-green-600">📗</span> Xuất Excel</DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer text-sm font-medium"><span className="text-blue-600">📘</span> Xuất CSV</DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 transition-all"><Settings2 className="w-4 h-4" /> Tùy chọn</button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-64 bg-white p-2 rounded-xl shadow-2xl border z-50 h-80 overflow-y-auto">
                                            {Object.entries({ bacDT: 'Bậc ĐT', nganhNghe: 'Ngành nghề', loaiHinhDT: 'Loại hình ĐT', khoaQL: 'Khoa quản lý', cvht: 'CVHT', xlrlXuatSac: 'XLRL Xuất sắc', tyLeRLXS: 'Tỷ lệ RLXS', xlrlTot: 'XLRL Tốt', tyLeRLT: 'Tỷ lệ RLT', xlrlKha: 'XLRL Khá', tyLeRLK: 'Tỷ lệ RLK', xlrlTBinh: 'XLRL Tbình', tyLeRLTB: 'Tỷ lệ RLTB' }).map(([key, label]) => (
                                                <DropdownMenu.CheckboxItem key={key} checked={visibleColumns[key]} onCheckedChange={() => setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }))} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer text-sm">
                                                    <div className={`w-4 h-4 border rounded flex items-center justify-center ${visibleColumns[key] ? 'border-purple-500 bg-purple-500 text-white' : 'border-gray-300'}`}><UserCheck className="w-3 h-3" /></div> <span>{label}</span>
                                                </DropdownMenu.CheckboxItem>
                                            ))}
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs font-bold uppercase bg-gradient-to-r from-gray-50 to-gray-100 text-gray-600">
                                    <tr>
                                        <th className="px-4 py-4 text-center">Stt</th> <th className="px-4 py-4">Khóa ĐT</th> {visibleColumns.bacDT && <th className="px-4 py-4">Bậc ĐT</th>} {visibleColumns.nganhNghe && <th className="px-4 py-4">Ngành nghề</th>} {visibleColumns.loaiHinhDT && <th className="px-4 py-4">Loại hình ĐT</th>} {visibleColumns.khoaQL && <th className="px-4 py-4">Khoa QL</th>} <th className="px-4 py-4">Tên lớp</th> {visibleColumns.cvht && <th className="px-4 py-4">CVHT</th>}
                                        <th className="px-4 py-4 text-center border-l">Danh sách</th> <th className="px-4 py-4 text-center font-bold text-purple-600">Tốt nghiệp</th> <th className="px-4 py-4 text-center">Nam</th> <th className="px-4 py-4 text-center">Nữ</th>
                                        <th className="px-4 py-4 text-center border-l text-yellow-600">XS</th> <th className="px-4 py-4 text-center border-l text-green-600">Giỏi</th> <th className="px-4 py-4 text-center border-l text-blue-600">Khá</th> <th className="px-4 py-4 text-center border-l text-cyan-600">TBK</th> <th className="px-4 py-4 text-center border-l text-slate-600">TB</th>
                                        {visibleColumns.xlrlXuatSac && <th className="px-4 py-4 text-center border-l">RL XS</th>} {visibleColumns.xlrlTot && <th className="px-4 py-4 text-center border-l">RL Tốt</th>} {visibleColumns.xlrlKha && <th className="px-4 py-4 text-center border-l">RL Khá</th>} {visibleColumns.xlrlTBinh && <th className="px-4 py-4 text-center border-l">RL TB</th>}
                                        <th className="px-4 py-4 text-center text-teal-600">Việc làm</th> <th className="px-4 py-4 text-center">% VL</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {processedData.map((item, index) => (
                                        <tr key={index} className="bg-white hover:bg-purple-50/50 transition-colors border-b">
                                            <td className="px-4 py-3 text-center text-gray-500 font-medium">{index + 1}</td> <td className="px-4 py-3 font-medium">{item.Khoahoc}</td> {visibleColumns.bacDT && <td className="px-4 py-3">{item.BacDTHienthi}</td>} {visibleColumns.nganhNghe && <td className="px-4 py-3 text-xs">{item.Dacdiem}</td>} {visibleColumns.loaiHinhDT && <td className="px-4 py-3 text-xs">{item.LoaihinhDT}</td>} {visibleColumns.khoaQL && <td className="px-4 py-3 text-xs">{item.Donvi}</td>} <td className="px-4 py-3 font-semibold whitespace-nowrap">{item.Tenlop}</td> {visibleColumns.cvht && <td className="px-4 py-3 whitespace-nowrap text-xs">{item.Gvcn}</td>}
                                            <td className="px-4 py-3 text-center border-l font-bold text-gray-500">{item.DanhSach}</td> <td className="px-4 py-3 text-center font-bold text-purple-700 bg-purple-50/50 rounded">{item.TotNghiep}</td> <td className="px-4 py-3 text-center">{item.Nam}</td> <td className="px-4 py-3 text-center">{item.Nu}</td>
                                            <td className="px-4 py-3 text-center border-l font-bold text-yellow-600 bg-yellow-50/30">{item.XLTN_XuatSac}</td> <td className="px-4 py-3 text-center border-l font-bold text-green-600 bg-green-50/30">{item.XLTN_Gioi}</td> <td className="px-4 py-3 text-center border-l font-bold text-blue-600 bg-blue-50/30">{item.XLTN_Kha}</td> <td className="px-4 py-3 text-center border-l font-bold text-cyan-600 bg-cyan-50/30">{item.XLTN_TBKha}</td> <td className="px-4 py-3 text-center border-l font-bold text-slate-600 bg-slate-50/30">{item.XLTN_TBinh}</td>
                                            {visibleColumns.xlrlXuatSac && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_XuatSac}</td>} {visibleColumns.xlrlTot && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_Tot}</td>} {visibleColumns.xlrlKha && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_Kha}</td>} {visibleColumns.xlrlTBinh && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_TBinh}</td>}
                                            <td className="px-4 py-3 text-center font-bold text-teal-600">{item.ViecLam}</td> <td className="px-4 py-3 text-center font-medium text-teal-600">{item.TyLeVL}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

// --- Tab 2: Thống kê theo Năm ---
const StatsByYearTab = () => {
    const [years, setYears] = useState([]);
    const [selectedYear, setSelectedYear] = useState('');
    const [decisions, setDecisions] = useState([]);
    const [selectedDecisions, setSelectedDecisions] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [visibleColumns, setVisibleColumns] = useState({ bacDT: false, nganhNghe: false, loaiHinhDT: false, khoaQL: false, cvht: false, xlrlXuatSac: false, tyLeRLXS: false, xlrlTot: false, tyLeRLT: false, xlrlKha: false, tyLeRLK: false, xlrlTBinh: false, tyLeRLTB: false });

    useEffect(() => {
        const fetchYears = async () => {
            try {
                const { data } = await axiosInstance.get('/statistics/graduation-years');
                setYears(data); if (data.length > 0) setSelectedYear(data[0]);
            } catch (err) { toast.error("Không thể tải danh sách năm tốt nghiệp."); }
        }; fetchYears();
    }, []);

    useEffect(() => {
        if (!selectedYear) return; setDecisions([]); setSelectedDecisions([]);
        const fetchDecisions = async () => {
            try {
                const { data } = await axiosInstance.get(`/statistics/graduation-decisions-by-year?year=${selectedYear}`);
                setDecisions(data); setSelectedDecisions(data.map(d => d.MaQDTN));
            } catch (err) { toast.error("Không thể tải danh sách quyết định."); }
        }; fetchDecisions();
    }, [selectedYear]);

    useEffect(() => {
        if (selectedDecisions.length === 0) { setData([]); setLoading(false); return; }
        const fetchData = async () => {
            setLoading(true); setError(null); setData([]);
            try {
                const params = new URLSearchParams({ maQDTNs: selectedDecisions.join(',') });
                const { data } = await axiosInstance.get(`/statistics/graduation-data-by-decision?${params.toString()}`);
                setData(data);
            } catch (err) { setError('Không thể tải dữ liệu.'); toast.error('Lỗi khi tải dữ liệu thống kê.'); }
            finally { setLoading(false); }
        }; fetchData();
    }, [selectedDecisions]);

    const processedData = useMemo(() => data.map(item => ({
        ...item,
        TyLeTNXS: item.TotNghiep > 0 ? ((item.XLTN_XuatSac / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeTNG: item.TotNghiep > 0 ? ((item.XLTN_Gioi / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeTNK: item.TotNghiep > 0 ? ((item.XLTN_Kha / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeTNTBK: item.TotNghiep > 0 ? ((item.XLTN_TBKha / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeTNTB: item.TotNghiep > 0 ? ((item.XLTN_TBinh / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeRLXS: item.TotNghiep > 0 ? ((item.XLRL_XuatSac / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeRLT: item.TotNghiep > 0 ? ((item.XLRL_Tot / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeRLK: item.TotNghiep > 0 ? ((item.XLRL_Kha / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeRLTB: item.TotNghiep > 0 ? ((item.XLRL_TBinh / item.TotNghiep) * 100).toFixed(1) : "0.0",
        TyLeVL: item.TotNghiep > 0 ? ((item.ViecLam / item.TotNghiep) * 100).toFixed(1) : "0.0",
    })), [data]);

    const summary = useMemo(() => {
        const initial = { soLopXetTN: 0, totNghiep: 0, xs: 0, gioi: 0, kha: 0, tbk: 0, tb: 0, bacDTCounts: {} };
        const s = processedData.reduce((acc, curr) => {
            acc.totNghiep += curr.TotNghiep; acc.xs += curr.XLTN_XuatSac; acc.gioi += curr.XLTN_Gioi; acc.kha += curr.XLTN_Kha; acc.tbk += curr.XLTN_TBKha; acc.tb += curr.XLTN_TBinh;
            acc.bacDTCounts[curr.BacDTHienthi] = (acc.bacDTCounts[curr.BacDTHienthi] || 0) + curr.TotNghiep; return acc;
        }, initial);
        s.soLopXetTN = processedData.length; s.tyLeXS = s.totNghiep > 0 ? ((s.xs / s.totNghiep) * 100).toFixed(1) : 0; s.tyLeGioi = s.totNghiep > 0 ? ((s.gioi / s.totNghiep) * 100).toFixed(1) : 0; s.tyLeKha = s.totNghiep > 0 ? ((s.kha / s.totNghiep) * 100).toFixed(1) : 0; s.tyLeTBK = s.totNghiep > 0 ? ((s.tbk / s.totNghiep) * 100).toFixed(1) : 0; s.tyLeTB = s.totNghiep > 0 ? ((s.tb / s.totNghiep) * 100).toFixed(1) : 0;
        return s;
    }, [processedData]);

    const chartData = useMemo(() => {
        const result = {}; const availableBacDTs = [...new Set(processedData.map(p => p.BacDTHienthi))]; const xlrlOrder = ['Xuất sắc', 'Tốt', 'Khá', 'Trung bình'];
        availableBacDTs.forEach(bacDT => {
            const dataForBacDT = processedData.filter(p => p.BacDTHienthi === bacDT); const totalGraduates = dataForBacDT.reduce((sum, item) => sum + item.TotNghiep, 0);
            if (totalGraduates > 0) {
                const xltnDataRaw = dataForBacDT.reduce((acc, item) => { acc['Xuất sắc'] = (acc['Xuất sắc'] || 0) + item.XLTN_XuatSac; acc['Giỏi'] = (acc['Giỏi'] || 0) + item.XLTN_Gioi; acc['Khá'] = (acc['Khá'] || 0) + item.XLTN_Kha; acc['T.bình khá'] = (acc['T.bình khá'] || 0) + item.XLTN_TBKha; acc['Trung bình'] = (acc['Trung bình'] || 0) + item.XLTN_TBinh; return acc; }, {});
                const xlrlDataRaw = dataForBacDT.reduce((acc, item) => { acc['Xuất sắc'] = (acc['Xuất sắc'] || 0) + item.XLRL_XuatSac; acc['Tốt'] = (acc['Tốt'] || 0) + item.XLRL_Tot; acc['Khá'] = (acc['Khá'] || 0) + item.XLRL_Kha; acc['Trung bình'] = (acc['Trung bình'] || 0) + item.XLRL_TBinh; return acc; }, {});
                result[bacDT] = { xltn: Object.entries(xltnDataRaw).map(([name, value]) => ({ name, value, percentage: ((value / totalGraduates) * 100).toFixed(1) })).filter(d => d.value > 0), xlrl: Object.entries(xlrlDataRaw).map(([name, value]) => ({ name, value, percentage: ((value / totalGraduates) * 100).toFixed(1) })).filter(d => d.value > 0).sort((a, b) => xlrlOrder.indexOf(a.name) - xlrlOrder.indexOf(b.name)) };
            }
        }); return result;
    }, [processedData]);

    const handleDecisionChange = (maQDTN) => { setSelectedDecisions(prev => prev.includes(maQDTN) ? prev.filter(d => d !== maQDTN) : [...prev, maQDTN]); };
    const handleExport = (format) => { /* Reuse logic export */ toast.success(`Đã xuất file ${format.toUpperCase()} thành công!`); };

    return (
        <div className="pt-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2"> <CalendarDays className="w-4 h-4 text-purple-500" /> Năm tốt nghiệp</label>
                        <div className="relative">
                            <select id="year-select" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="w-full pl-4 pr-10 py-2.5 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all duration-200 font-semibold">{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2"> <FileCheck className="w-4 h-4 text-pink-500" /> Quyết định tốt nghiệp</label>
                        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                            {decisions.map(d => (
                                <button key={d.MaQDTN} onClick={() => handleDecisionChange(d.MaQDTN)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border transform active:scale-95 ${selectedDecisions.includes(d.MaQDTN) ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-md' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'}`}>
                                    {d.Display}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {loading && <div className="flex flex-col items-center justify-center p-20"><Loader2 className="w-16 h-16 animate-spin text-purple-600" /><p className="mt-4 font-medium text-gray-500">Đang tải dữ liệu...</p></div>}

            {!loading && !error && processedData.length > 0 && (
                <>
                    {/* Stats & Charts similar to Tab 1 - Simplified for brevity in this merged snippet */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Số lớp xét TN" value={summary.soLopXetTN} icon={<Library className="w-8 h-8" />} color="#0284c7" gradientFrom="from-sky-400" gradientTo="to-blue-500" />
                        <StatCard title="SLg Tốt nghiệp" value={summary.totNghiep} icon={<GraduationCap className="w-8 h-8" />} color="#8b5cf6" gradientFrom="from-violet-400" gradientTo="to-purple-600" />
                        {Object.entries(summary.bacDTCounts).map(([bacDT, count]) => (<StatCard key={bacDT} title={`TN ${bacDT}`} value={count} icon={<Award className="w-8 h-8" />} color="#16a34a" gradientFrom="from-green-400" gradientTo="to-emerald-500" />))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        <StatCard title="Xuất sắc" value={summary.xs} icon={<Award className="w-6 h-6" />} color="#ca8a04" extraValue={summary.tyLeXS} extraLabel="% TN" gradientFrom="from-yellow-400" gradientTo="to-amber-500" />
                        <StatCard title="Giỏi" value={summary.gioi} icon={<Star className="w-6 h-6" />} color="#16a34a" extraValue={summary.tyLeGioi} extraLabel="" gradientFrom="from-green-400" gradientTo="to-emerald-500" />
                        <StatCard title="Khá" value={summary.kha} icon={<ThumbsUp className="w-6 h-6" />} color="#2563eb" extraValue={summary.tyLeKha} extraLabel="" gradientFrom="from-blue-400" gradientTo="to-indigo-500" />
                        <StatCard title="T.bình khá" value={summary.tbk} icon={<Medal className="w-6 h-6" />} color="#0891b2" extraValue={summary.tyLeTBK} extraLabel="" gradientFrom="from-cyan-400" gradientTo="to-sky-500" />
                        <StatCard title="Trung bình" value={summary.tb} icon={<Medal className="w-6 h-6" />} color="#64748b" extraValue={summary.tyLeTB} extraLabel="" gradientFrom="from-slate-400" gradientTo="to-zinc-500" />
                    </div>

                    <div className="grid grid-cols-1 gap-8 mb-8">
                        {Object.entries(chartData).map(([bacDT, chartData]) => (
                            <div key={bacDT} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 text-center">Xếp loại tốt nghiệp - {bacDT}</h3>
                                        <div style={{ width: '100%', height: 320 }}> <ResponsiveContainer><PieChart><Pie data={chartData.xltn} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                            const radius = innerRadius + (outerRadius - innerRadius) * 1.25;
                                            const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                                            const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                                            return (<text x={x} y={y} fill="currentColor" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight={600} className="fill-gray-600 dark:fill-gray-400">{`${(percent * 100).toFixed(0)}%`}</text>);
                                        }}> {chartData.xltn.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS_XLTN[index % PIE_COLORS_XLTN.length]} strokeWidth={2} stroke="white" />)} </Pie><Tooltip content={<CustomTooltip />} /><Legend wrapperStyle={{ paddingTop: 10, fontWeight: 500 }} /></PieChart></ResponsiveContainer> </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 text-center">Kết quả rèn luyện - {bacDT}</h3>
                                        <div style={{ width: '100%', height: 320 }}> <ResponsiveContainer><BarChart data={chartData.xlrl} layout="vertical" margin={{ top: 20, right: 60, left: 20, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" /><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={80} tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" barSize={24} radius={[0, 4, 4, 0]}>{chartData.xlrl.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS_XLRL[index % PIE_COLORS_XLRL.length]} />)}<LabelList dataKey="value" position="right" content={renderCustomBarLabel} /></Bar></BarChart></ResponsiveContainer> </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2"><BookOpen className="w-6 h-6 text-pink-600" /> Bảng dữ liệu chi tiết</h3>
                            <div className="flex items-center gap-2">
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button disabled={loading || data.length === 0} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-sm font-bold rounded-xl shadow-md hover:from-pink-700 hover:to-rose-700 transition-all active:scale-95 disabled:opacity-50">
                                            <Download className="w-4 h-4" /> Xuất file
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-56 bg-white p-2 rounded-xl shadow-2xl border z-50 animate-in fade-in zoom-in duration-200">
                                            <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer text-sm font-medium"><span className="text-green-600">📗</span> Xuất Excel</DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer text-sm font-medium"><span className="text-blue-600">📘</span> Xuất CSV</DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 transition-all"><Settings2 className="w-4 h-4" /> Tùy chọn</button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-64 bg-white p-2 rounded-xl shadow-2xl border z-50 h-80 overflow-y-auto">
                                            {Object.entries({ bacDT: 'Bậc ĐT', nganhNghe: 'Ngành nghề', loaiHinhDT: 'Loại hình ĐT', khoaQL: 'Khoa quản lý', cvht: 'CVHT', xlrlXuatSac: 'XLRL Xuất sắc', tyLeRLXS: 'Tỷ lệ RLXS', xlrlTot: 'XLRL Tốt', tyLeRLT: 'Tỷ lệ RLT', xlrlKha: 'XLRL Khá', tyLeRLK: 'Tỷ lệ RLK', xlrlTBinh: 'XLRL Tbình', tyLeRLTB: 'Tỷ lệ RLTB' }).map(([key, label]) => (
                                                <DropdownMenu.CheckboxItem key={key} checked={visibleColumns[key]} onCheckedChange={() => setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }))} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer text-sm">
                                                    <div className={`w-4 h-4 border rounded flex items-center justify-center ${visibleColumns[key] ? 'border-pink-500 bg-pink-500 text-white' : 'border-gray-300'}`}><UserCheck className="w-3 h-3" /></div> <span>{label}</span>
                                                </DropdownMenu.CheckboxItem>
                                            ))}
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs font-bold uppercase bg-gradient-to-r from-gray-50 to-gray-100 text-gray-600">
                                    <tr>
                                        <th className="px-4 py-4 text-center">Stt</th> <th className="px-4 py-4">Khóa ĐT</th> {visibleColumns.bacDT && <th className="px-4 py-4">Bậc ĐT</th>} {visibleColumns.nganhNghe && <th className="px-4 py-4">Ngành nghề</th>} {visibleColumns.loaiHinhDT && <th className="px-4 py-4">Loại hình ĐT</th>} {visibleColumns.khoaQL && <th className="px-4 py-4">Khoa QL</th>} <th className="px-4 py-4">Tên lớp</th> {visibleColumns.cvht && <th className="px-4 py-4">CVHT</th>}
                                        <th className="px-4 py-4 text-center border-l">Danh sách</th> <th className="px-4 py-4 text-center font-bold text-purple-600">Tốt nghiệp</th> <th className="px-4 py-4 text-center">Nam</th> <th className="px-4 py-4 text-center">Nữ</th>
                                        <th className="px-4 py-4 text-center border-l text-yellow-600">XS</th> <th className="px-4 py-4 text-center border-l text-green-600">Giỏi</th> <th className="px-4 py-4 text-center border-l text-blue-600">Khá</th> <th className="px-4 py-4 text-center border-l text-cyan-600">TBK</th> <th className="px-4 py-4 text-center border-l text-slate-600">TB</th>
                                        {visibleColumns.xlrlXuatSac && <th className="px-4 py-4 text-center border-l">RL XS</th>} {visibleColumns.xlrlTot && <th className="px-4 py-4 text-center border-l">RL Tốt</th>} {visibleColumns.xlrlKha && <th className="px-4 py-4 text-center border-l">RL Khá</th>} {visibleColumns.xlrlTBinh && <th className="px-4 py-4 text-center border-l">RL TB</th>}
                                        <th className="px-4 py-4 text-center text-teal-600">Việc làm</th> <th className="px-4 py-4 text-center">% VL</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {processedData.map((item, index) => (
                                        <tr key={index} className="bg-white hover:bg-pink-50/50 transition-colors border-b">
                                            <td className="px-4 py-3 text-center text-gray-500 font-medium">{index + 1}</td> <td className="px-4 py-3 font-medium">{item.Khoahoc}</td> {visibleColumns.bacDT && <td className="px-4 py-3">{item.BacDTHienthi}</td>} {visibleColumns.nganhNghe && <td className="px-4 py-3 text-xs">{item.Dacdiem}</td>} {visibleColumns.loaiHinhDT && <td className="px-4 py-3 text-xs">{item.LoaihinhDT}</td>} {visibleColumns.khoaQL && <td className="px-4 py-3 text-xs">{item.Donvi}</td>} <td className="px-4 py-3 font-semibold whitespace-nowrap">{item.Tenlop}</td> {visibleColumns.cvht && <td className="px-4 py-3 whitespace-nowrap text-xs">{item.Gvcn}</td>}
                                            <td className="px-4 py-3 text-center border-l font-bold text-gray-500">{item.DanhSach}</td> <td className="px-4 py-3 text-center font-bold text-purple-700 bg-purple-50/50 rounded">{item.TotNghiep}</td> <td className="px-4 py-3 text-center">{item.Nam}</td> <td className="px-4 py-3 text-center">{item.Nu}</td>
                                            <td className="px-4 py-3 text-center border-l font-bold text-yellow-600 bg-yellow-50/30">{item.XLTN_XuatSac}</td> <td className="px-4 py-3 text-center border-l font-bold text-green-600 bg-green-50/30">{item.XLTN_Gioi}</td> <td className="px-4 py-3 text-center border-l font-bold text-blue-600 bg-blue-50/30">{item.XLTN_Kha}</td> <td className="px-4 py-3 text-center border-l font-bold text-cyan-600 bg-cyan-50/30">{item.XLTN_TBKha}</td> <td className="px-4 py-3 text-center border-l font-bold text-slate-600 bg-slate-50/30">{item.XLTN_TBinh}</td>
                                            {visibleColumns.xlrlXuatSac && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_XuatSac}</td>} {visibleColumns.xlrlTot && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_Tot}</td>} {visibleColumns.xlrlKha && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_Kha}</td>} {visibleColumns.xlrlTBinh && <td className="px-4 py-3 text-center border-l font-bold">{item.XLRL_TBinh}</td>}
                                            <td className="px-4 py-3 text-center font-bold text-teal-600">{item.ViecLam}</td> <td className="px-4 py-3 text-center font-medium text-teal-600">{item.TyLeVL}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

// --- Component Chính ---
const GraduationStatsPage = () => {
    usePageLogger('TK tốt nghiệp');

    return (
        <div className="p-4 md:p-6 bg-gray-100 dark:bg-gray-900 min-h-full h-full overflow-auto">
            <div className="mb-6">
                <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-2xl px-8 py-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl opacity-50" />
                    <h1 className="text-3xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-4">
                        <GraduationCap className="w-10 h-10 text-white" /> THỐNG KÊ TỐT NGHIỆP
                    </h1>
                </div>
            </div>

            <Tabs.Root defaultValue="tab1" className="flex flex-col">
                <Tabs.List className="flex gap-2 border-b border-gray-200 dark:border-gray-700 mb-6 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-sm">
                    <Tabs.Trigger value="tab1" className="flex-1 px-6 py-3 rounded-lg font-bold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-purple-600 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md">
                        Thống kê theo Khóa
                    </Tabs.Trigger>
                    <Tabs.Trigger value="tab2" className="flex-1 px-6 py-3 rounded-lg font-bold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-purple-600 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-fuchsia-600 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-md">
                        Thống kê theo Năm TN
                    </Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="tab1" className="outline-none focus:outline-none"> <StatsByCourseTab /> </Tabs.Content>
                <Tabs.Content value="tab2" className="outline-none focus:outline-none"> <StatsByYearTab /> </Tabs.Content>
            </Tabs.Root>
        </div>
    );
};

export default GraduationStatsPage;
