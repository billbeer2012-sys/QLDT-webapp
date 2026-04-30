/*
 * Đường dẫn file: D:\QLDT-app\client\src\pages\LichGiangDayPage.jsx
 * Thời gian cập nhật: 26/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * -Định dạng màu nền theo Loại phòng học thống nhất với Lịch Cá nhân
 */

import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import moment from 'moment-timezone';
import { useDebounce } from 'use-debounce';
import { toast } from 'react-hot-toast';
import {
  Search,
  FileDown,
  Loader2,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Settings2,
  X,
  CalendarDays,
  Calendar
} from 'lucide-react';
import { exportToExcel } from '../lib/excelExporter';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
} from '../components/ui/dropdown-menu';
import { usePageLogger } from '../hooks/usePageLogger';

const SortableHeader = ({
  children,
  columnKey,
  sorting,
  onSort,
  className = '',
}) => {
  const isSorted = sorting.sortBy === columnKey;
  const Icon = isSorted
    ? sorting.sortDirection === 'ASC'
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;

  return (
    <th
      className={`px-4 py-3.5 cursor-pointer hover:bg-white/10 hover:text-white transition-colors border-r border-gray-600 last:border-0 ${className} ${isSorted ? 'bg-white/20 text-white' : ''}`}
      onClick={() => onSort(columnKey)}
    >
      <div className="flex items-center justify-between gap-2">
        <span>{children}</span>
        <Icon className={`w-3.5 h-3.5 ${isSorted ? 'text-white' : 'text-gray-400'}`} />
      </div>
    </th>
  );
};

// Cập nhật: Đổi tên các cột
const columnConfig = [
  { key: 'NgayDay', label: 'Ngày' },
  { key: 'Buoi', label: 'Buổi' },
  { key: 'GiangVien', label: 'Giảng viên' },
  { key: 'TenLopHP', label: 'Lớp HP/Phòng thi' },
  { key: 'TenHocPhan', label: 'Tên học phần' },
  { key: 'SoGio', label: 'Số giờ' },
  { key: 'PhongHoc', label: 'Địa điểm' },
  { key: 'GhiChu', label: 'Ghi chú' },
  { key: 'DaDay', label: 'Đang dạy' },
  { key: 'DonVi', label: 'Đơn vị' },
];

const LichGiangDayPage = () => {
  usePageLogger('Lịch giảng dạy, coi thi');

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Cập nhật: denNgay mặc định = tuNgay + 3 ngày
  const today = moment().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD');
  const [filters, setFilters] = useState({
    tuNgay: today,
    denNgay: moment().tz('Asia/Ho_Chi_Minh').add(3, 'days').format('YYYY-MM-DD'),
    searchTerm: '',
  });
  const [sorting, setSorting] = useState({
    sortBy: 'NgayDay',
    sortDirection: 'ASC',
  });

  const [columnVisibility, setColumnVisibility] = useState({
    NgayDay: true,
    Buoi: true,
    GiangVien: true,
    TenLopHP: true,
    TenHocPhan: true,
    SoGio: true,
    PhongHoc: true,
    GhiChu: true,
    DaDay: true,
    DonVi: false,
  });

  const [debouncedSearchTerm] = useDebounce(filters.searchTerm, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...sorting,
        tuNgay: filters.tuNgay,
        denNgay: filters.denNgay,
        searchTerm: debouncedSearchTerm,
      };
      const response = await axiosInstance.get('/lich-giang-day', {
        params,
      });

      if (Array.isArray(response.data)) {
        setData(response.data);
      } else {
        console.error('API trả về dữ liệu không phải mảng:', response.data);
        throw new Error(
          response.data?.message || 'Định dạng dữ liệu trả về không hợp lệ.'
        );
      }
    } catch (error) {
      console.error('Lỗi khi tải lịch giảng dạy - coi thi:', error);
      toast.error(
        'Không thể tải dữ liệu. ' +
        (error.response?.data?.message || error.message)
      );
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [filters.tuNgay, filters.denNgay, debouncedSearchTerm, sorting]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };
      // Tự động cập nhật denNgay khi thay đổi tuNgay
      if (name === 'tuNgay' && !prev.denNgayManuallySet) {
        newFilters.denNgay = moment(value).add(3, 'days').format('YYYY-MM-DD');
      }
      return newFilters;
    });
  };

  const handleSort = (columnKey) => {
    if (columnKey === 'DaDay') return;

    setSorting((prev) => {
      const isAsc =
        prev.sortBy === columnKey && prev.sortDirection === 'ASC';
      return {
        sortBy: columnKey,
        sortDirection: isAsc ? 'DESC' : 'ASC',
      };
    });
  };

  const handleColumnVisibilityChange = (key) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const visibleColumns =
    1 + Object.values(columnVisibility).filter(Boolean).length;

  const handleExportExcel = () => {
    try {
      const tuNgayFormatted = moment(filters.tuNgay).format('DD/MM/YYYY');
      const denNgayFormatted = moment(filters.denNgay).format('DD/MM/YYYY');
      const mainTitle = 'LỊCH GIẢNG DẠY, COI THI';
      const subTitle = `Từ ngày: ${tuNgayFormatted} Đến ngày: ${denNgayFormatted}`;

      const dataToExport = data.map((item, index) => {
        const row = { Stt: index + 1 };
        if (columnVisibility.NgayDay)
          row['Ngày'] = moment(item.NgayDay).format('DD/MM/YYYY');
        if (columnVisibility.Buoi) row['Buổi'] = item.Buoi;
        if (columnVisibility.GiangVien)
          row['Giảng viên'] = item.GiangVien;
        if (columnVisibility.TenLopHP)
          row['Lớp HP/Phòng thi'] = item.TenLopHP;
        if (columnVisibility.TenHocPhan)
          row['Tên học phần'] = item.TenHocPhan;
        if (columnVisibility.SoGio) row['Số giờ'] = item.SoGio;
        if (columnVisibility.PhongHoc)
          row['Địa điểm'] = item.PhongHoc;
        if (columnVisibility.GhiChu) row['Ghi chú'] = item.GhiChu;
        if (columnVisibility.DaDay)
          row['Đang dạy'] = item.isExam ? '' : `${item.daDayCumulative ?? 0}/${item.TongSoTietHP ?? '?'}`;
        if (columnVisibility.DonVi) row['Đơn vị'] = item.DonVi;
        return row;
      });

      const columnConfigExcel = {
        Stt: { align: 'center' },
        'Số giờ': { align: 'center' },
        'Ngày': { align: 'center' },
        Buổi: { align: 'center' },
        'Đang dạy': { align: 'center' },
      };

      exportToExcel({
        data: dataToExport,
        filename: 'LichGiangDay_CoiThi',
        mainTitle: mainTitle,
        subTitle: subTitle,
        columnConfig: columnConfigExcel,
      });

      toast.success('Xuất Excel thành công!');
    } catch (error) {
      console.error('Lỗi khi xuất Excel:', error);
      toast.error('Có lỗi xảy ra khi xuất file Excel.');
    }
  };

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col bg-gray-100 dark:bg-gray-900">
      {/* Premium Page Header */}
      <div className="mb-4">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-2xl px-6 py-4 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <h1 className="text-2xl font-bold text-white text-center uppercase relative z-10 flex items-center justify-center gap-3">
            <CalendarDays className="w-8 h-8 text-blue-200" />
            LỊCH GIẢNG DẠY, COI THI
          </h1>
        </div>
      </div>

      {/* Control Panel */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4 p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto flex-grow items-end">
          <div className="w-full sm:w-auto">
            <label htmlFor="tuNgay" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-500" /> Từ ngày
            </label>
            <input
              type="date"
              id="tuNgay"
              name="tuNgay"
              value={filters.tuNgay}
              onChange={handleFilterChange}
              className="w-full sm:w-40 p-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
            />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="denNgay" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-500" /> Đến ngày
            </label>
            <input
              type="date"
              id="denNgay"
              name="denNgay"
              value={filters.denNgay}
              onChange={handleFilterChange}
              className="w-full sm:w-40 p-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
            />
          </div>
          <div className="w-full sm:w-auto flex-grow min-w-[250px]">
            <label htmlFor="searchTerm" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-500" /> Tìm kiếm
            </label>
            <div className="relative">
              <input
                type="text"
                id="searchTerm"
                name="searchTerm"
                placeholder="Tìm giảng viên, lớp, học phần..."
                value={filters.searchTerm}
                onChange={handleFilterChange}
                className="w-full pl-10 pr-10 py-2.5 border-2 border-gray-200 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              {filters.searchTerm && (
                <button
                  onClick={() =>
                    handleFilterChange({
                      target: { name: 'searchTerm', value: '' },
                    })
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none transition-colors"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
          <button
            onClick={handleExportExcel}
            disabled={loading || data.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl shadow-md hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:shadow-none transition-all duration-200"
          >
            <FileDown className="h-4 w-4" /> Xuất Excel
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 text-gray-700 dark:text-gray-200 shadow-sm"
              >
                <Settings2 className="h-4 w-4" /> Cột hiển thị
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 z-50">
              <DropdownMenuGroup>
                {columnConfig.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.key}
                    className="capitalize px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
                    checked={columnVisibility[column.key]}
                    onCheckedChange={() =>
                      handleColumnVisibilityChange(column.key)
                    }
                    onSelect={(e) => e.preventDefault()}
                  >
                    {column.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="flex-grow overflow-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 relative">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gradient-to-r from-gray-700 to-gray-800 text-white sticky top-0 z-10 w-full">
            <tr>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase w-12 border-r border-gray-600">
                Stt
              </th>
              {columnVisibility.NgayDay && (<SortableHeader columnKey="NgayDay" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Ngày </SortableHeader>)}
              {columnVisibility.Buoi && (<SortableHeader columnKey="Buoi" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Buổi </SortableHeader>)}
              {columnVisibility.GiangVien && (<SortableHeader columnKey="GiangVien" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Giảng viên </SortableHeader>)}
              {columnVisibility.TenLopHP && (<SortableHeader columnKey="TenLopHP" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Lớp HP/Phòng thi </SortableHeader>)}
              {columnVisibility.TenHocPhan && (<SortableHeader columnKey="TenHocPhan" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Tên học phần </SortableHeader>)}
              {columnVisibility.SoGio && (<SortableHeader columnKey="SoGio" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Số giờ </SortableHeader>)}
              {columnVisibility.PhongHoc && (<SortableHeader columnKey="PhongHoc" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Địa điểm </SortableHeader>)}
              {columnVisibility.GhiChu && (<SortableHeader columnKey="GhiChu" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Ghi chú </SortableHeader>)}
              {columnVisibility.DaDay && (
                <th className="px-4 py-3.5 text-center text-xs font-semibold uppercase border-r border-gray-600 last:border-0 hover:bg-white/10 transition-colors">
                  Đang dạy
                </th>
              )}
              {columnVisibility.DonVi && (<SortableHeader columnKey="DonVi" sorting={sorting} onSort={handleSort} className="text-left text-xs font-semibold uppercase"> Đơn vị </SortableHeader>)}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
            {loading ? (
              <tr> <td colSpan={visibleColumns} className="p-8 text-center"> <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-2" /> <span className="text-sm text-gray-500">Đang tải dữ liệu...</span> </td> </tr>
            ) : data.length === 0 ? (
              <tr> <td colSpan={visibleColumns} className="p-12 text-center text-gray-500">
                <div className="flex flex-col items-center justify-center">
                  <Calendar className="w-12 h-12 text-gray-300 mb-2" />
                  <p className="font-medium text-lg">Không tìm thấy lịch giảng dạy/coi thi.</p>
                </div>
              </td> </tr>
            ) : (
              data.map((item, index) => {
                // Lịch thi: isExam = 1
                const isExamRow = item.isExam === 1;

                // Logic kiểm tra tô nền cho lịch dạy (không áp dụng cho lịch thi)
                const tongSoTietHP = parseInt(item.TongSoTietHP, 10);
                const daDay = parseInt(item.daDayCumulative, 10);
                let highlight = false;

                if (!isExamRow && !isNaN(tongSoTietHP) && !isNaN(daDay)) {
                  const soTietConLai = tongSoTietHP - daDay;
                  if (soTietConLai <= 5 && soTietConLai >= 0) {
                    highlight = true;
                  }
                }

                // Cập nhật: Row class phân biệt màu nền theo loại
                let rowClassName = 'transition-colors duration-150 group ';
                if (isExamRow) {
                  // Coi thi: nền đỏ nhạt, chữ giữ màu tối
                  rowClassName += 'bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-gray-700 dark:text-gray-300';
                } else if (item.MaLP === '002') {
                  // Thực hành: nền xanh dương nhạt
                  rowClassName += 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-gray-700 dark:text-gray-300';
                } else if (item.MaLP === '003') {
                  // Trực tuyến: nền xanh lá nhạt
                  rowClassName += 'bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-gray-700 dark:text-gray-300';
                } else {
                  // Lý thuyết: nền trắng
                  rowClassName += 'bg-white hover:bg-blue-50/50 dark:bg-gray-800 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300';
                }

                return (
                  <tr key={`${item.MaLHP || item.MaPTX}-${index}-${item.NgayDay}-${item.SortTiet}`} className={rowClassName}>
                    <td className={`px-4 py-3 text-sm text-center ${isExamRow ? 'text-gray-500' : 'text-gray-500 dark:text-gray-400 group-hover:bg-transparent bg-gray-50/50'}`}> {index + 1} </td>
                    {columnVisibility.NgayDay && (<td className="px-4 py-3 text-sm whitespace-nowrap font-medium"> {moment(item.NgayDay).format('DD/MM/YYYY')} </td>)}
                    {columnVisibility.Buoi && (<td className="px-4 py-3 text-sm"> {item.Buoi} </td>)}

                    {/* Cột "Giảng viên" */}
                    {columnVisibility.GiangVien && (
                      <td className={`px-4 py-3 text-sm font-bold whitespace-nowrap ${isExamRow ? 'text-red-700 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
                        {item.GiangVien}
                      </td>
                    )}

                    {columnVisibility.TenLopHP && (<td className="px-4 py-3 text-sm"> {item.TenLopHP} </td>)}
                    {columnVisibility.TenHocPhan && (<td className="px-4 py-3 text-sm font-medium"> {item.TenHocPhan} </td>)}

                    {/* Cột "Số giờ" */}
                    {columnVisibility.SoGio && (
                      <td className="px-4 py-3 text-sm font-semibold text-center">
                        {item.SoGio}
                      </td>
                    )}

                    {columnVisibility.PhongHoc && (<td className="px-4 py-3 text-sm font-mono"> {item.PhongHoc} </td>)}
                    {/* Cột "Ghi chú" - Buổi thi: màu đen, Buổi dạy: màu xám nghiêng */}
                    {columnVisibility.GhiChu && (
                      <td className={`px-4 py-3 text-sm ${isExamRow ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-500 dark:text-gray-400 italic'}`}>
                        {item.GhiChu}
                      </td>
                    )}

                    {/* Cột "Đang dạy" - để trống cho lịch thi */}
                    {columnVisibility.DaDay && (
                      <td className={`px-4 py-3 text-sm text-center font-bold ${!isExamRow && highlight ? 'bg-yellow-100 text-yellow-700 rounded-lg m-1' : ''}`}>
                        {isExamRow ? '' : `${item.daDayCumulative ?? 0}/${item.TongSoTietHP ?? '?'}`}
                      </td>
                    )}

                    {columnVisibility.DonVi && (<td className="px-4 py-3 text-sm"> {item.DonVi} </td>)}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LichGiangDayPage;
