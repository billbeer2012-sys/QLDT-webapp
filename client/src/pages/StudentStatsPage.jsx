/*
* D:/QLDT-app/client/src/pages/StudentStatsPage.jsx
* Cập nhật: 11/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Gradient page header (Blue/Sky -> Student theme)
* - Premium filters and control panel with multi-select buttons
* - Upgraded StatCards with glassmorphism effect
* - Enhanced Charts container
* - Premium data table with sticky header and zebra-striping
*/
import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts';
import { Users, UserCheck, UserX, Archive, GraduationCap, Briefcase, Loader2, ServerCrash, Download, Settings2, Library, User, Filter, BookOpen } from 'lucide-react';
import { exportToExcel } from '../lib/excelExporter';
import useMediaQuery from '../hooks/useMediaQuery';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { usePageLogger } from '../hooks/usePageLogger';

const StatCard = ({ title, value, icon, color, extraValue, extraLabel, gradientFrom, gradientTo }) => (
    <div className="relative overflow-hidden bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group">
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />
        <div className="flex items-start justify-between relative z-10">
            <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString('vi-VN')}</h3>
                    {extraValue && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border" style={{ color: color, borderColor: `${color}30` }}>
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
        return (
            <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-2xl">
                <p className="font-bold text-base mb-3 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">{label}</p>
                <div className="space-y-1.5">
                    {payload.map((p, index) => (
                        <div key={index} className="flex items-center justify-between gap-4 text-sm font-medium" style={{ color: p.color }}>
                            <span>{p.name}:</span>
                            <span>{p.value.toLocaleString('vi-VN')}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

const StudentStatsPage = () => {
    const isMobile = useMediaQuery('(max-width: 768px)');
    usePageLogger('TK người học');

    const [semesters, setSemesters] = useState([]);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [courses, setCourses] = useState([]);
    const [selectedCourses, setSelectedCourses] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [availableBacDT, setAvailableBacDT] = useState([]);
    const [selectedBacDT, setSelectedBacDT] = useState([]);

    const [visibleColumns, setVisibleColumns] = useState({
        danToc: false, tonGiao: false, viecLam: false, tyLeVL: false,
        cvht: false, bacDT: false, nganhNghe: false,
    });

    useEffect(() => {
        const fetchSemesters = async () => {
            try {
                const response = await axiosInstance.get('/statistics/student-semesters');
                const semesterData = response.data;
                setSemesters(semesterData.semesters);
                if (semesterData.defaultSemester) {
                    setSelectedSemester(semesterData.defaultSemester);
                } else if (semesterData.semesters.length > 0) {
                    setSelectedSemester(semesterData.semesters[0].MaHK);
                }
            } catch (err) {
                toast.error("Không thể tải danh sách học kỳ.");
            }
        };
        fetchSemesters();
    }, []);

    useEffect(() => {
        if (!selectedSemester) return;
        setCourses([]); setSelectedCourses([]);
        const fetchCourses = async () => {
            try {
                const { data } = await axiosInstance.get(`/statistics/student-courses?maHK=${selectedSemester}`);
                setCourses(data);
                setSelectedCourses(data.map(c => c.MaKH));
            } catch (err) { toast.error("Không thể tải danh sách khóa học."); }
        };
        fetchCourses();
    }, [selectedSemester]);

    useEffect(() => {
        if (!selectedSemester || selectedCourses.length === 0) {
            setData([]);
            return;
        };
        const fetchData = async () => {
            setLoading(true); setError(null);
            try {
                const params = new URLSearchParams({ maHK: selectedSemester, maKHs: selectedCourses.join(',') });
                const { data } = await axiosInstance.get(`/statistics/student-data?${params.toString()}`);
                setData(data);
            } catch (err) {
                setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại.');
                toast.error('Lỗi khi tải dữ liệu thống kê.');
            } finally { setLoading(false); }
        };
        fetchData();
    }, [selectedSemester, selectedCourses]);

    useEffect(() => {
        if (data.length > 0) {
            const bacDTs = [...new Set(data.map(item => item.BacDT))].sort();
            setAvailableBacDT(bacDTs);
            setSelectedBacDT(bacDTs);
        } else {
            setAvailableBacDT([]);
            setSelectedBacDT([]);
        }
    }, [data]);

    const processedData = useMemo(() => {
        return data
            .filter(item => selectedBacDT.includes(item.BacDT))
            .map(item => ({
                ...item,
                TyLeDH: item.DauVao > 0 ? ((item.DangHoc / item.DauVao) * 100).toFixed(1) : "0.0",
                TyLeBL: item.DauVao > 0 ? ((item.BaoLuu / item.DauVao) * 100).toFixed(1) : "0.0",
                TyLeTH: item.DauVao > 0 ? ((item.ThoiHoc / item.DauVao) * 100).toFixed(1) : "0.0",
                TyLeCK: item.DauVao > 0 ? ((item.CuoiKhoa / item.DauVao) * 100).toFixed(1) : "0.0",
                TyLeTN: item.CuoiKhoa > 0 ? ((item.TotNghiep / item.CuoiKhoa) * 100).toFixed(1) : "0.0",
                TyLeVL: item.TotNghiep > 0 ? ((item.ViecLam / item.TotNghiep) * 100).toFixed(1) : "0.0",
            }));
    }, [data, selectedBacDT]);

    const summary = useMemo(() => {
        const initial = { totalLop: 0, dauVao: 0, danhSach: 0, dangHoc: 0, baoLuu: 0, thoiHoc: 0, totNghiep: 0, cuoiKhoa: 0, nuCuoiKhoa: 0 };
        const summaryData = processedData.reduce((acc, curr) => {
            acc.dauVao += curr.DauVao;
            acc.danhSach += curr.DanhSach;
            acc.dangHoc += curr.DangHoc;
            acc.baoLuu += curr.BaoLuu;
            acc.thoiHoc += curr.ThoiHoc;
            acc.totNghiep += curr.TotNghiep;
            acc.cuoiKhoa += curr.CuoiKhoa;
            acc.nuCuoiKhoa += curr.Nu_CuoiKhoa;
            return acc;
        }, initial);
        summaryData.totalLop = processedData.length;
        summaryData.tyLeDangHoc = summaryData.dauVao > 0 ? ((summaryData.dangHoc / summaryData.dauVao) * 100).toFixed(1) : 0;
        summaryData.tyLeBaoLuu = summaryData.dauVao > 0 ? ((summaryData.baoLuu / summaryData.dauVao) * 100).toFixed(1) : 0;
        summaryData.tyLeThoiHoc = summaryData.dauVao > 0 ? ((summaryData.thoiHoc / summaryData.dauVao) * 100).toFixed(1) : 0;
        summaryData.tyLeCuoiKhoa = summaryData.dauVao > 0 ? ((summaryData.cuoiKhoa / summaryData.dauVao) * 100).toFixed(1) : 0;
        summaryData.tyLeNuCuoiKhoa = summaryData.cuoiKhoa > 0 ? ((summaryData.nuCuoiKhoa / summaryData.cuoiKhoa) * 100).toFixed(1) : 0;
        summaryData.tyLeTotNghiep = summaryData.cuoiKhoa > 0 ? ((summaryData.totNghiep / summaryData.cuoiKhoa) * 100).toFixed(1) : 0;
        return summaryData;
    }, [processedData]);

    const groupedChartData = useMemo(() => {
        return processedData.reduce((acc, item) => {
            const key = item.Khoa;
            if (!acc[key]) acc[key] = [];
            acc[key].push(item);
            return acc;
        }, {});
    }, [processedData]);

    const handleCourseChange = (maKH) => {
        setSelectedCourses(prev => prev.includes(maKH) ? prev.filter(k => k !== maKH) : [...prev, maKH]);
    };

    const handleBacDTChange = (bacDT) => {
        setSelectedBacDT(prev => prev.includes(bacDT) ? prev.filter(b => b !== bacDT) : [...prev, bacDT]);
    };

    const handleExport = (format) => {
        if (processedData.length === 0) {
            toast.error("Không có dữ liệu để xuất."); return;
        }
        const visibleHeaders = {
            'Stt': (item, index) => index + 1, 'Khóa': 'Khoa', 'Bậc ĐT': 'BacDT', 'Tên lớp': 'Tenlop', 'CVHT': 'CoVanHocTap',
            'Đầu vào': 'DauVao', 'Danh sách': 'DanhSach', 'Đang học': 'DangHoc', 'Tỷ lệ ĐH (%)': 'TyLeDH',
            'Nam (ĐH)': 'Nam_DH', 'Nữ (ĐH)': 'Nu_DH',
            ...(visibleColumns.danToc && { 'D.tộc (ĐH)': 'DanToc_DH' }),
            ...(visibleColumns.tonGiao && { 'T.giáo (ĐH)': 'TonGiao_DH' }),
            'Bảo lưu': 'BaoLuu', 'Tỷ lệ BL (%)': 'TyLeBL', 'Thôi học': 'ThoiHoc', 'Tỷ lệ TH (%)': 'TyLeTH',
            'Cuối khóa': 'CuoiKhoa', 'Tỷ lệ CK (%)': 'TyLeCK', 'Tốt nghiệp': 'TotNghiep', 'Tỷ lệ TN (%)': 'TyLeTN',
            ...(visibleColumns.viecLam && { 'Việc làm': 'ViecLam' }),
            ...(visibleColumns.tyLeVL && { 'Tỷ lệ VL (%)': 'TyLeVL' }),
            ...(visibleColumns.nganhNghe && { 'Ngành nghề': 'NganhNghe' }),
        };

        const dataToExport = processedData.map((item, index) => {
            const row = {};
            for (const header in visibleHeaders) {
                const keyOrFunc = visibleHeaders[header];
                row[header] = typeof keyOrFunc === 'function' ? keyOrFunc(item, index) : item[keyOrFunc];
            }
            return row;
        });

        const filename = `ThongKeNguoiHoc_${selectedSemester}`;
        const selectedSemesterInfo = semesters.find(s => s.MaHK === selectedSemester)?.Display || '';
        const selectedCoursesInfo = selectedCourses.length === courses.length ? "Tất cả" : selectedCourses.map(sc => courses.find(c => c.MaKH === sc)?.KhoaDaoTao).join(', ');
        const subTitle = `Học kỳ: ${selectedSemesterInfo} | Khóa: ${selectedCoursesInfo}`;

        if (format === 'excel') {
            exportToExcel({
                data: dataToExport, filename, mainTitle: "THỐNG KÊ HỌC SINH, SINH VIÊN", subTitle: subTitle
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
                <div className="bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 rounded-2xl px-8 py-6 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl opacity-50" />

                    <h1 className="text-3xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-4">
                        <Users className="w-10 h-10 text-white" />
                        THỐNG KÊ HỌC SINH, SINH VIÊN
                    </h1>
                </div>
            </div>

            {/* Filter Panel */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8 transition-all hover:shadow-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-3">
                        <label htmlFor="semester-select" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-blue-500" /> Học kỳ
                        </label>
                        <div className="relative">
                            <select
                                id="semester-select"
                                value={selectedSemester}
                                onChange={(e) => setSelectedSemester(e.target.value)}
                                className="w-full pl-4 pr-10 py-2.5 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 appearance-none font-semibold text-gray-800 dark:text-white"
                            >
                                {semesters.map(s => <option key={s.MaHK} value={s.MaHK}>{s.Display}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Filter className="w-4 h-4 text-indigo-500" /> Khóa đào tạo (chọn nhiều)
                            </label>
                            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                                {courses.map(c => (
                                    <button
                                        key={c.MaKH}
                                        onClick={() => handleCourseChange(c.MaKH)}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border transform active:scale-95 ${selectedCourses.includes(c.MaKH) ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                    >
                                        {c.KhoaDaoTao}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Filter className="w-4 h-4 text-sky-500" /> Bậc đào tạo (chọn nhiều)
                            </label>
                            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 border-2 border-gray-200 dark:border-gray-600 rounded-xl min-h-[50px]">
                                {availableBacDT.map(bdt => (
                                    <button
                                        key={bdt}
                                        onClick={() => handleBacDTChange(bdt)}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border transform active:scale-95 ${selectedBacDT.includes(bdt) ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-transparent shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                    >
                                        {bdt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {loading && <div className="flex flex-col items-center justify-center p-20"><Loader2 className="w-16 h-16 animate-spin text-blue-600" /><p className="mt-4 text-xl font-medium text-gray-500">Đang tải dữ liệu phân tích...</p></div>}
            {error && !loading && (
                <div className="flex flex-col items-center justify-center p-20 bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-red-100">
                    <ServerCrash className="w-16 h-16 text-red-500 mb-4" />
                    <p className="text-xl text-red-600 dark:text-red-400 font-bold">{error}</p>
                </div>
            )}

            {!loading && !error && (
                <>
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Tổng số lớp" value={summary.totalLop} icon={<Library className="w-8 h-8" />} color="#0284c7" gradientFrom="from-sky-400" gradientTo="to-blue-500" />
                        <StatCard title="SLg Đầu vào" value={summary.dauVao} icon={<Users className="w-8 h-8" />} color="#4b5563" gradientFrom="from-gray-400" gradientTo="to-gray-600" />
                        <StatCard title="SLg Đang học" value={summary.dangHoc} icon={<UserCheck className="w-8 h-8" />} color="#16a34a" extraValue={summary.tyLeDangHoc} extraLabel="đầu vào" gradientFrom="from-green-400" gradientTo="to-green-600" />
                        <StatCard title="SLg Bảo lưu" value={summary.baoLuu} icon={<Archive className="w-8 h-8" />} color="#f97316" extraValue={summary.tyLeBaoLuu} extraLabel="đầu vào" gradientFrom="from-orange-400" gradientTo="to-orange-600" />
                        <StatCard title="SLg Thôi học" value={summary.thoiHoc} icon={<UserX className="w-8 h-8" />} color="#dc2626" extraValue={summary.tyLeThoiHoc} extraLabel="đầu vào" gradientFrom="from-red-400" gradientTo="to-red-600" />
                        <StatCard title="SLg Cuối khóa" value={summary.cuoiKhoa} icon={<Briefcase className="w-8 h-8" />} color="#0d9488" extraValue={summary.tyLeCuoiKhoa} extraLabel="đầu vào" gradientFrom="from-teal-400" gradientTo="to-teal-600" />
                        <StatCard title="Nữ cuối khóa" value={summary.nuCuoiKhoa} icon={<User className="w-8 h-8" />} color="#db2777" extraValue={summary.tyLeNuCuoiKhoa} extraLabel="cuối khóa" gradientFrom="from-pink-400" gradientTo="to-pink-600" />
                        <StatCard title="SLg Tốt nghiệp" value={summary.totNghiep} icon={<GraduationCap className="w-8 h-8" />} color="#8b5cf6" extraValue={summary.tyLeTotNghiep} extraLabel="cuối khóa" gradientFrom="from-purple-400" gradientTo="to-purple-600" />
                    </div>

                    {/* Charts */}
                    <div className="flex flex-col gap-8 mb-8">
                        {Object.entries(groupedChartData).map(([khoa, chartData]) => (
                            <div key={khoa} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                        <Users className="w-6 h-6 text-indigo-500" />
                                        Biểu đồ tình hình người học - <span className="text-blue-600">{khoa}</span>
                                    </h3>
                                </div>
                                <div style={{ width: '100%', height: isMobile ? 600 : 500 }}>
                                    <ResponsiveContainer>
                                        <ComposedChart data={chartData} layout={isMobile ? 'vertical' : 'horizontal'} margin={isMobile ? { top: 5, right: 20, left: 20, bottom: 5 } : { top: 20, right: 20, left: -10, bottom: 120 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            {isMobile ? (
                                                <>
                                                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                                                    <YAxis type="category" dataKey="Tenlop" width={100} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} axisLine={false} tickLine={false} />
                                                </>
                                            ) : (
                                                <>
                                                    <XAxis dataKey="Tenlop" angle={-45} textAnchor="end" interval={0} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={20} />
                                                    <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                                </>
                                            )}
                                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
                                            <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 500 }} iconType="circle" />
                                            <Bar dataKey="DangHoc" name="Đang học" fill="#16a34a" stackId="a" radius={[0, 0, 0, 0]} maxBarSize={40} />
                                            <Bar dataKey="BaoLuu" name="Bảo lưu" fill="#f97316" stackId="a" radius={[0, 0, 0, 0]} maxBarSize={40} />
                                            <Bar dataKey="ThoiHoc" name="Thôi học" fill="#dc2626" stackId="a" radius={[0, 0, 0, 0]} maxBarSize={40} />
                                            <Bar dataKey="TotNghiep" name="Tốt nghiệp" fill="#8b5cf6" stackId="a" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                            <Line type="monotone" dataKey="DauVao" name="Đầu vào" stroke="#0ea5e9" strokeWidth={3} dot={{ stroke: '#0ea5e9', strokeWidth: 2, r: 4, fill: '#fff' }} activeDot={{ r: 6 }}>
                                                <LabelList dataKey="DauVao" position={isMobile ? "right" : "top"} fill="#0ea5e9" fontSize={12} fontWeight="bold" offset={10} />
                                            </Line>
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Data Table */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <BookOpen className="w-6 h-6 text-green-600" />
                                Bảng dữ liệu chi tiết
                            </h3>
                            <div className="flex items-center gap-2">
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button disabled={loading || data.length === 0} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-bold rounded-xl shadow-md hover:from-green-700 hover:to-emerald-700 transition-all duration-200 transform active:scale-95 data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed">
                                            <Download className="w-4 h-4" /> Xuất file
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-56 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-in fade-in zoom-in duration-200">
                                            <DropdownMenu.Item onSelect={() => handleExport('excel')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors">
                                                <span className="text-green-600">📗</span> Xuất Excel (.xlsx)
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item onSelect={() => handleExport('csv')} className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer outline-none text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors">
                                                <span className="text-blue-600">📘</span> Xuất CSV (.csv)
                                            </DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200">
                                            <Settings2 className="w-4 h-4" /> Tùy chọn
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content align="end" className="w-64 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-in fade-in zoom-in duration-200">
                                            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Hiển thị cột</div>
                                            {Object.entries({
                                                bacDT: 'Bậc ĐT', cvht: 'Cố vấn học tập', danToc: 'D.tộc (Đang học)', tonGiao: 'T.giáo (Đang học)', viecLam: 'Việc làm', tyLeVL: 'Tỷ lệ VL',
                                                nganhNghe: 'Ngành nghề'
                                            }).map(([key, label]) => (
                                                <DropdownMenu.CheckboxItem key={key} checked={visibleColumns[key]} onCheckedChange={() => setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }))}
                                                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer outline-none select-none transition-colors">
                                                    <div className={`w-5 h-5 border-2 rounded-md flex items-center justify-center transition-colors ${visibleColumns[key] ? 'border-blue-500 bg-blue-500 text-white' : 'border-gray-300 dark:border-gray-500 text-transparent'}`}>
                                                        <UserCheck className="w-3.5 h-3.5" />
                                                    </div>
                                                    <span className="flex-1 text-sm font-medium text-gray-700 dark:text-gray-200">{label}</span>
                                                </DropdownMenu.CheckboxItem>
                                            ))}
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs font-bold uppercase bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 text-gray-600 dark:text-gray-300">
                                    <tr>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">Stt</th>
                                        <th className="px-4 py-4 border-b border-gray-200 dark:border-gray-600">Khóa</th>
                                        {visibleColumns.bacDT && <th className="px-4 py-4 border-b border-gray-200 dark:border-gray-600">Bậc ĐT</th>}
                                        <th className="px-4 py-4 border-b border-gray-200 dark:border-gray-600">Tên lớp</th>
                                        {visibleColumns.cvht && <th className="px-4 py-4 border-b border-gray-200 dark:border-gray-600">CVHT</th>}
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-blue-600">Đầu vào</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-gray-600">Danh sách</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-green-600">Đang học</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-green-600">% ĐH</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">Nam</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">Nữ</th>
                                        {visibleColumns.danToc && <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">D.tộc</th>}
                                        {visibleColumns.tonGiao && <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">T.giáo</th>}
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-orange-600">Bảo lưu</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-orange-600">% BL</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-red-600">Thôi học</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-red-600">% TH</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-teal-600">Cuối khóa</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-teal-600">% CK</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-purple-600">Tốt nghiệp</th>
                                        <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600 text-purple-600">% TN</th>
                                        {visibleColumns.viecLam && <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">Việc làm</th>}
                                        {visibleColumns.tyLeVL && <th className="px-4 py-4 text-center border-b border-gray-200 dark:border-gray-600">% VL</th>}
                                        {visibleColumns.nganhNghe && <th className="px-4 py-4 border-b border-gray-200 dark:border-gray-600">Ngành nghề</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {processedData.map((item, index) => (
                                        <tr key={index} className="bg-white dark:bg-gray-800 hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="px-4 py-3 text-center font-medium text-gray-500">{index + 1}</td>
                                            <td className="px-4 py-3 font-medium">{item.Khoa}</td>
                                            {visibleColumns.bacDT && <td className="px-4 py-3">{item.BacDT}</td>}
                                            <td className="px-4 py-3 font-semibold text-gray-800 dark:text-white whitespace-nowrap">{item.Tenlop}</td>
                                            {visibleColumns.cvht && <td className="px-4 py-3 whitespace-nowrap">{item.CoVanHocTap}</td>}
                                            <td className="px-4 py-3 text-center font-bold text-gray-700 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-700/50">{item.DauVao}</td>
                                            <td className="px-4 py-3 text-center font-bold text-gray-600 dark:text-gray-400">{item.DanhSach}</td>
                                            <td className="px-4 py-3 text-center font-bold text-green-600 dark:text-green-400 bg-green-50/30">{item.DangHoc}</td>
                                            <td className="px-4 py-3 text-center font-medium text-green-600/70 dark:text-green-400/70">{item.TyLeDH}%</td>
                                            <td className="px-4 py-3 text-center font-bold text-gray-600">{item.Nam_DH}</td>
                                            <td className="px-4 py-3 text-center font-bold text-gray-600">{item.Nu_DH}</td>
                                            {visibleColumns.danToc && <td className="px-4 py-3 text-center font-bold">{item.DanToc_DH}</td>}
                                            {visibleColumns.tonGiao && <td className="px-4 py-3 text-center font-bold">{item.TonGiao_DH}</td>}
                                            <td className="px-4 py-3 text-center font-bold text-orange-600 dark:text-orange-400 bg-orange-50/30">{item.BaoLuu}</td>
                                            <td className="px-4 py-3 text-center font-medium text-orange-600/70 dark:text-orange-400/70">{item.TyLeBL}%</td>
                                            <td className="px-4 py-3 text-center font-bold text-red-600 dark:text-red-400 bg-red-50/30">{item.ThoiHoc}</td>
                                            <td className="px-4 py-3 text-center font-medium text-red-600/70 dark:text-red-400/70">{item.TyLeTH}%</td>
                                            <td className="px-4 py-3 text-center font-bold text-teal-600 dark:text-teal-400 bg-teal-50/30">{item.CuoiKhoa}</td>
                                            <td className="px-4 py-3 text-center font-medium text-teal-600/70 dark:text-teal-400/70">{item.TyLeCK}%</td>
                                            <td className="px-4 py-3 text-center font-bold text-purple-600 dark:text-purple-400 bg-purple-50/30">{item.TotNghiep}</td>
                                            <td className="px-4 py-3 text-center font-medium text-purple-600/70 dark:text-purple-400/70">{item.TyLeTN}%</td>
                                            {visibleColumns.viecLam && <td className="px-4 py-3 text-center font-bold">{item.ViecLam}</td>}
                                            {visibleColumns.tyLeVL && <td className="px-4 py-3 text-center font-medium">{item.TyLeVL}%</td>}
                                            {visibleColumns.nganhNghe && <td className="px-4 py-3 whitespace-nowrap text-xs">{item.NganhNghe}</td>}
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

export default StudentStatsPage;
