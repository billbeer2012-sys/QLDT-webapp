/*
 * Đường dẫn file: client/src/features/credit-class-management/AttendanceReportGenerator.js
 * Ngày tạo: 03/03/2026
 * Tóm tắt:
 * - Generator PDF "Tổng hợp Điểm danh sinh viên"
 * - Kế thừa layout từ BĐ2 (Landscape A4)
 * - Cột ngày vắng ĐỘNG dựa trên dữ liệu Diemdanh
 * - Buoi: 0=Sáng, 1=Chiều, 2=Tối | Phep: 0=K, 1=P
 * - Page footer: Tên HP (trái), Trang/Tổng (phải nếu >= 2 trang)
 */

import { jsPDF } from "jspdf";
import moment from "moment-timezone";
import { timesNewRomanNormal } from '../../assets/fonts/TimesNewRoman-Normal';
import { timesNewRomanBold } from '../../assets/fonts/TimesNewRoman-Bold';
import { timesNewRomanItalic } from '../../assets/fonts/TimesNewRoman-Italic';
import { logoData } from '../../assets/logo';
import { toast } from "react-hot-toast";

/**
 * Tạo PDF Tổng hợp Điểm danh
 * @param {Object} options
 * @param {Array}  options.dates      - Danh sách ngày vắng DISTINCT (YYYY-MM-DD)
 * @param {Array}  options.students   - Danh sách SV kèm absences, TongCoPhep, TongKhongPhep
 * @param {Object} options.classInfo  - Thông tin lớp HP
 * @param {Object} options.config     - Dữ liệu db_Baocao (print config)
 */
export const generateAttendanceReportPDF = async (options) => {
    const { dates, students, classInfo, config } = options;
    const toastId = toast.loading('Đang tạo bảng tổng hợp điểm danh...');

    try {
        // --- 1. KHỞI TẠO PDF (Landscape) ---
        const doc = new jsPDF({ orientation: 'l', unit: 'pt', format: 'a4' });

        doc.addFileToVFS('Times-New-Roman-Normal.ttf', timesNewRomanNormal);
        doc.addFileToVFS('Times-New-Roman-Bold.ttf', timesNewRomanBold);
        doc.addFileToVFS('Times-New-Roman-Italic.ttf', timesNewRomanItalic);
        doc.addFont('Times-New-Roman-Normal.ttf', 'Times-New-Roman', 'normal');
        doc.addFont('Times-New-Roman-Bold.ttf', 'Times-New-Roman', 'bold');
        doc.addFont('Times-New-Roman-Italic.ttf', 'Times-New-Roman', 'italic');
        doc.setFont('Times-New-Roman', 'normal');
        doc.setLineHeightFactor(1.15);

        const marginTop = 56.7;
        const marginBottom = 28.35;
        const marginLeft = 28.35;
        const marginRight = 14.17;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const contentWidth = pageWidth - marginLeft - marginRight;

        const headerHeight = config?.ChieucaoTieudeBang || 36;
        const rowHeight = config?.ChieucaoDongBang || 18;
        const pageFooterHeight = 20;

        // --- 2. XÂY DỰNG CỘT LINH ĐỘNG ---
        const numDates = dates.length;
        const dateColWidth = 25; // Mỗi cột ngày 38pt
        const totalCols = 2 + numDates + 2 + (numDates < 11 ? 1 : 0);
        const showMaso = totalCols < 13;

        // Cố định width cột "Họ và tên" = 140pt (giống BĐ2)
        const sttWidth = 25;
        const masoWidth = showMaso ? 75 : 0;
        const hoTenWidth = 120;
        const coPhepWidth = 35;
        const khongPhepWidth = 35;

        // Quyết định format ngày header (DD/MM/YYYY nếu ít, DD/MM nếu nhiều)
        const useLongDate = numDates <= 10;

        // Build columns array
        const columns = [];
        columns.push({ header: 'Stt', width: sttWidth, align: 'center' });
        if (showMaso) {
            columns.push({ header: 'Mã số', width: masoWidth, align: 'left' });
        }
        columns.push({ header: 'Họ  và tên', width: hoTenWidth, align: 'left' });

        // Index markers
        const dateStartIdx = columns.length;

        dates.forEach(dateStr => {
            const m = moment(dateStr);
            const headerText = useLongDate
                ? `${m.format('DD/MM')}\n${m.format('YYYY')}`
                : m.format('DD/MM');
            columns.push({ header: headerText, width: dateColWidth, align: 'center', dateKey: dateStr });
        });

        const dateEndIdx = columns.length;
        columns.push({ header: 'Nghỉ\ncó phép', width: coPhepWidth, align: 'center' });
        columns.push({ header: 'Không\nphép', width: khongPhepWidth, align: 'center' });

        // Cột Ghi chú (linh động, lấp đầy phần còn lại)
        const fixedTotal = columns.reduce((sum, col) => sum + col.width, 0);
        const ghiChuWidth = Math.max(contentWidth - fixedTotal, 30);
        columns.push({ header: 'Ghi chú', width: ghiChuWidth, align: 'left' });

        const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);

        // --- 3. WATERMARK ---
        const addWatermark = () => {
            if (logoData && logoData.startsWith('data:image')) {
                doc.saveGraphicsState();
                doc.setGState(new doc.GState({ opacity: 0.1 }));
                doc.addImage(logoData, 'PNG', pageWidth / 2 - 100, pageHeight / 2 - 100, 200, 200);
                doc.restoreGraphicsState();
            }
        };
        addWatermark();

        // --- 4. HEADER ---
        let currentY = marginTop;
        doc.setFontSize(11);

        const leftCenter = marginLeft + 120;
        const rightCenter = pageWidth - marginRight - 160;

        if (config?.TruongBC) {
            doc.setFont('Times-New-Roman', 'normal');
            doc.text('UBND TỈNH CÀ MAU', leftCenter, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', rightCenter, currentY, { align: 'center' });

            currentY += 14;
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('TRƯỜNG CĐN VIỆT NAM-HÀN QUỐC', leftCenter, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('Độc lập - Tự do - Hạnh phúc', rightCenter, currentY, { align: 'center' });
        } else {
            doc.setFont('Times-New-Roman', 'normal');
            doc.text('TRƯỜNG CĐN VIỆT NAM-HÀN QUỐC', leftCenter, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', rightCenter, currentY, { align: 'center' });

            currentY += 14;
            doc.setFont('Times-New-Roman', 'bold');
            doc.text(config?.DvtructhuocBC || '', leftCenter, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('Độc lập - Tự do - Hạnh phúc', rightCenter, currentY, { align: 'center' });
        }

        currentY += 8;
        doc.setLineWidth(0.5);
        doc.line(leftCenter - 60, currentY, leftCenter + 60, currentY);
        doc.line(rightCenter - 70, currentY, rightCenter + 70, currentY);

        // --- 5. TIÊU ĐỀ NỘI DUNG ---
        currentY += 30;
        doc.setFontSize(14);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('BẢNG TỔNG HỢP ĐIỂM DANH SINH VIÊN', pageWidth / 2, currentY, { align: 'center' });

        // Thông tin lớp học phần
        const infoStartX = marginLeft + 230;
        currentY += 24;
        doc.setFontSize(11);

        // Tên lớp HP
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Tên lớp HP:    ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        const lopHPDisplay = (() => {
            const parts = [];
            if (classInfo?.Tongsotiet != null) parts.push(`Số giờ: ${classInfo.Tongsotiet}`);
            if (classInfo?.SoTC != null) parts.push(`Tín chỉ: ${classInfo.SoTC}`);
            const suffix = parts.length > 0 ? ` (${parts.join(', ')})` : '';
            return (classInfo?.TenLopHP || '') + suffix;
        })();
        doc.text(lopHPDisplay, infoStartX + 65, currentY);

        // Học phần
        currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Học phần:    ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenHP || '', infoStartX + 65, currentY);

        // Học kỳ + Giảng viên cùng dòng
        currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Học kỳ:        ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenHK || '', infoStartX + 65, currentY);

        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Giảng viên:    ', infoStartX + 180, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenGV || '', infoStartX + 240, currentY);

        // Thời gian đào tạo
        currentY += 20;
        doc.setFont('Times-New-Roman', 'normal');
        const nbd = classInfo?.NgayBatDau;
        const nkt = classInfo?.NgayKetThuc;
        let thoiGianGD = '';
        if (nbd && nkt) {
            const bdStr = moment(nbd).format('DD/MM/YYYY');
            const ktStr = moment(nkt).format('DD/MM/YYYY');
            thoiGianGD = `* Thời gian đào tạo: từ ngày ${bdStr} - đến ngày ${ktStr}`;
        } else {
            thoiGianGD = '* Thời gian đào tạo: Không có Thời khóa biểu';
        }
        doc.text(thoiGianGD, pageWidth / 2, currentY, { align: 'center' });

        // --- 6. BẢNG DANH SÁCH ---
        currentY += 10;

        // Hàm vẽ header bảng
        const drawTableHeader = () => {
            doc.setFontSize(9);
            doc.setFont('Times-New-Roman', 'bold');
            doc.rect(marginLeft, currentY, tableWidth, headerHeight);
            let hColX = marginLeft;
            columns.forEach((col, i) => {
                if (i > 0) {
                    doc.line(hColX, currentY, hColX, currentY + headerHeight);
                }
                const textX = hColX + col.width / 2;
                const lines = col.header.split('\n');
                const lineHeight = 10;
                const startYH = currentY + (headerHeight - lines.length * lineHeight) / 2 + 8;
                lines.forEach((line, lineIdx) => {
                    doc.text(line, textX, startYH + lineIdx * lineHeight, { align: 'center' });
                });
                hColX += col.width;
            });
            currentY += headerHeight;
            doc.setFont('Times-New-Roman', 'normal');
            doc.setFontSize(9);
        };

        drawTableHeader();

        // --- Vẽ dòng dữ liệu ---
        doc.setFont('Times-New-Roman', 'normal');
        doc.setFontSize(9);

        // Buổi mapping
        const buoiMap = { 0: 'S', 1: 'C', 2: 'T' };
        const phepMap = { 0: 'K', 1: 'P' };

        students.forEach((student, idx) => {
            // Tính nội dung cell phức tạp nhất → row height linh hoạt
            let maxLines = 1;
            dates.forEach(dateKey => {
                const entries = student.absences?.[dateKey];
                if (entries && entries.length > 1) {
                    maxLines = Math.max(maxLines, entries.length);
                }
            });
            const lineH = 10;
            const actualRowHeight = Math.max(rowHeight, maxLines * lineH + 4);

            // Kiểm tra sang trang mới
            if (currentY + actualRowHeight > pageHeight - marginBottom - pageFooterHeight) {
                doc.addPage();
                addWatermark();
                currentY = marginTop;
                drawTableHeader();
            }

            // Vẽ viền dòng
            doc.rect(marginLeft, currentY, tableWidth, actualRowHeight);

            let colX = marginLeft;
            const textY = currentY + actualRowHeight / 2 + 3;
            let ci = 0;

            // Stt
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            doc.text(String(idx + 1), colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Mã số (nếu có)
            if (showMaso) {
                doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
                doc.text(student.Maso || '', colX + 3, textY);
                colX += columns[ci].width;
                ci++;
            }

            // Họ và tên
            const hoVaTen = `${student.Holot || ''} ${student.Ten || ''}`.trim();
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            doc.text(hoVaTen, colX + 3, textY);
            colX += columns[ci].width;
            ci++;

            // Các cột ngày vắng
            dates.forEach((dateKey) => {
                doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
                const entries = student.absences?.[dateKey];
                if (entries && entries.length > 0) {
                    // Build text lines: mỗi entry 1 dòng "B: NP"
                    const cellLines = entries.map(e => {
                        const b = buoiMap[e.Buoi] ?? '?';
                        const p = phepMap[e.Phep] ?? 'K';
                        return `${b}:${e.Sotietvang}${p}`;
                    });
                    const cellStartY = currentY + lineH;
                    cellLines.forEach((line, li) => {
                        doc.text(line, colX + columns[ci].width / 2, cellStartY + li * lineH, { align: 'center' });
                    });
                }
                colX += columns[ci].width;
                ci++;
            });

            // Nghỉ có phép
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const cp = student.TongCoPhep > 0 ? String(student.TongCoPhep) : '';
            doc.text(cp, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Không phép
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const kp = student.TongKhongPhep > 0 ? String(student.TongKhongPhep) : '';
            doc.text(kp, colX + columns[ci].width / 2, textY, { align: 'center' });

            currentY += actualRowHeight;
        });

        // --- 7. FOOTER ---
        currentY += 20;
        doc.setFontSize(11);

        // Ngày ký
        doc.setFont('Times-New-Roman', 'italic');
        let ngayKyStr = '';
        if (config?.Ngayky) {
            const d = new Date(config.Ngayky);
            ngayKyStr = `${config.Noiky || ''} ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`;
        } else {
            ngayKyStr = 'Cà Mau, ngày....... tháng...... năm 20.....';
        }
        doc.text(ngayKyStr, pageWidth - marginRight - 50, currentY, { align: 'right' });

        // Phần người ký
        currentY += 20;
        doc.setFontSize(11);
        const sigLeft = marginLeft + 80;
        const sigCenter = pageWidth / 2;
        const sigRight = pageWidth - marginRight - 120;

        doc.setFont('Times-New-Roman', 'bold');
        if (config?.KTleft) doc.text(config.KTleft, sigLeft, currentY, { align: 'center' });
        if (config?.KTcenter) doc.text(config.KTcenter, sigCenter, currentY, { align: 'center' });
        if (config?.KTright) doc.text(config.KTright, sigRight, currentY, { align: 'center' });

        currentY += 15;
        doc.setFont('Times-New-Roman', 'bold');
        if (config?.CVleft) doc.text(config.CVleft, sigLeft, currentY, { align: 'center' });
        if (config?.CVcenter) doc.text(config.CVcenter, sigCenter, currentY, { align: 'center' });
        if (config?.CVright) doc.text(config.CVright, sigRight, currentY, { align: 'center' });

        currentY += 70;
        doc.setFont('Times-New-Roman', 'bold');
        if (config?.NguoikyLeft) doc.text(config.NguoikyLeft, sigLeft, currentY, { align: 'center' });
        if (config?.NguoikyCenter) doc.text(config.NguoikyCenter, sigCenter, currentY, { align: 'center' });
        if (config?.NguoikyRight) doc.text(config.NguoikyRight, sigRight, currentY, { align: 'center' });

        // --- 8. PAGE FOOTER ---
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setFont('Times-New-Roman', 'normal');
            doc.text(classInfo?.TenHP || '', marginLeft, pageHeight - 10);
            if (totalPages >= 2) {
                doc.text(`Trang ${i}/${totalPages}`, pageWidth - marginRight, pageHeight - 10, { align: 'right' });
            }
        }

        // Set properties
        const fileName = `DiemDanh_${classInfo?.TenLopHP || 'LopHP'}.pdf`;
        doc.setProperties({ title: fileName });

        toast.dismiss(toastId);
        toast.success('Đã tạo bảng tổng hợp điểm danh!');

        return doc.output('blob');

    } catch (error) {
        console.error("Lỗi khi tạo PDF điểm danh:", error);
        toast.error("Đã xảy ra lỗi khi tạo file PDF.");
        toast.dismiss(toastId);
        return null;
    }
};
