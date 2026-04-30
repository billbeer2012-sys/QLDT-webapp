/*
 * Đường dẫn file: client/src/features/credit-class-management/StudentDetailedScoreListGenerator.js
 * Ngày tạo: 03/03/2026
 * Tóm tắt:
 * - Generator PDF "BĐ2: Bảng điểm chi tiết"
 * - Kế thừa cấu trúc từ StudentScoreListGenerator.js (BĐ1)
 * - Định dạng A4 ngang (Landscape), font Times New Roman, watermark
 * - Cột điểm kiểm tra linh động dựa trên LopHP.MaCT2
 * - Cột "Ghi chú xét thi" có chiều rộng linh động (co giãn)
 * - Page footer: Tên HP (trái) + Trang/Tổng trang (phải, nếu >= 2 trang)
 */

import { jsPDF } from "jspdf";
import moment from "moment-timezone";
import { timesNewRomanNormal } from '../../assets/fonts/TimesNewRoman-Normal';
import { timesNewRomanBold } from '../../assets/fonts/TimesNewRoman-Bold';
import { timesNewRomanItalic } from '../../assets/fonts/TimesNewRoman-Italic';
import { logoData } from '../../assets/logo';
import { toast } from "react-hot-toast";

// Ánh xạ MaCT2 → danh sách cột điểm kiểm tra
const SCORE_MAP = {
    "002": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }],
    "003": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }],
    "004": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }],
    "005": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }, { accessor: "C24", header: "KTr 24" }],
    "006": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }, { accessor: "C24", header: "KTr 24" }, { accessor: "C25", header: "KTr 25" }],
};

/**
 * Tạo PDF Bảng điểm chi tiết
 * @param {Object} options
 * @param {Array}  options.students  - Danh sách sinh viên
 * @param {Object} options.classInfo - { TenLopHP, TenHP, TenHK, Namhoc, TenGV, NgayBatDau, NgayKetThuc, Tongsotiet, SoTC, MaCT2 }
 * @param {Object} options.config    - Dữ liệu db_Baocao (print config)
 * @returns {Promise<Blob>} - PDF blob
 */
export const generateDetailedScoreListPDF = async (options) => {
    const { students, classInfo, config } = options;
    const toastId = toast.loading('Đang tạo bảng điểm chi tiết...');

    try {
        // --- 1. KHỞI TẠO PDF (Landscape) ---
        const doc = new jsPDF({ orientation: 'l', unit: 'pt', format: 'a4' });

        // Cài đặt font
        doc.addFileToVFS('Times-New-Roman-Normal.ttf', timesNewRomanNormal);
        doc.addFileToVFS('Times-New-Roman-Bold.ttf', timesNewRomanBold);
        doc.addFileToVFS('Times-New-Roman-Italic.ttf', timesNewRomanItalic);
        doc.addFont('Times-New-Roman-Normal.ttf', 'Times-New-Roman', 'normal');
        doc.addFont('Times-New-Roman-Bold.ttf', 'Times-New-Roman', 'bold');
        doc.addFont('Times-New-Roman-Italic.ttf', 'Times-New-Roman', 'italic');
        doc.setFont('Times-New-Roman', 'normal');
        doc.setLineHeightFactor(1.15);

        // Margins: top: 2cm, bottom: 1cm, left: 1cm, right: 0.5cm
        const marginTop = 56.7;
        const marginBottom = 28.35;
        const marginLeft = 28.35;
        const marginRight = 14.17;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const contentWidth = pageWidth - marginLeft - marginRight;

        // Config defaults
        const headerHeight = config?.ChieucaoTieudeBang || 36;
        const rowHeight = config?.ChieucaoDongBang || 18;
        const pageFooterHeight = 20; // Khoảng cho page footer

        // --- Xây dựng cột linh động ---
        const maCT2 = classInfo?.MaCT2 || '002';
        const ktrColumns = SCORE_MAP[maCT2] || SCORE_MAP['002'];
        const ktrWidth = 28; // Mỗi cột KTr rộng 28pt

        // Cột KTr linh động (khai báo trước để tính showNu)
        const dynamicKtrCols = ktrColumns.map(col => ({
            header: col.header.replace(' ', '\n'), // "KTr 11" → "KTr\n11"
            width: ktrWidth,
            align: 'center',
            accessor: col.accessor,
        }));

        // Cột cố định đầu (linh hoạt: Nữ nếu KTr <= 4, Lớp SH luôn có)
        const showNu = dynamicKtrCols.length <= 4;
        const fixedStartCols = [
            { header: 'Stt', width: 25, align: 'center', key: 'stt' },
            { header: 'Mã số', width: 75, align: 'left', key: 'maso' },
            { header: 'Họ và tên', width: showNu ? 120 : 130, align: 'left', key: 'hoten' },
            ...(showNu ? [{ header: 'Nữ', width: 22, align: 'center', key: 'nu' }] : []),
            { header: 'Ngày sinh', width: 60, align: 'center', key: 'ngaysinh' },
            { header: 'Lớp SH', width: 75, align: 'center', key: 'lopsh' },
        ];

        // Cột cố định cuối
        const fixedEndCols = [
            { header: 'ĐTB\nKT', width: 30, align: 'center' },
            { header: 'Thi\nL1', width: 28, align: 'center' },
            { header: 'Thi\nL2', width: 28, align: 'center' },
            { header: 'ĐHP\nL1', width: 30, align: 'center' },
            { header: 'ĐHP\nL2', width: 30, align: 'center' },
            { header: 'ĐTK\nhệ 10', width: 32, align: 'center' },
            { header: 'ĐTK\nhệ 4', width: 32, align: 'center' },
            { header: 'Điểm\nChữ', width: 28, align: 'center' },
        ];

        // Tính độ rộng Ghi chú xét thi (co giãn)
        const fixedTotal = fixedStartCols.reduce((s, c) => s + c.width, 0)
            + dynamicKtrCols.reduce((s, c) => s + c.width, 0)
            + fixedEndCols.reduce((s, c) => s + c.width, 0);
        const ghiChuWidth = Math.max(contentWidth - fixedTotal, 40); // Tối thiểu 40pt

        const ghiChuCol = { header: 'Ghi chú xét thi', width: ghiChuWidth, align: 'left' };

        // Gộp tất cả cột
        const columns = [...fixedStartCols, ...dynamicKtrCols, ...fixedEndCols, ghiChuCol];
        const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);

        // Index markers
        const ktrStartIdx = fixedStartCols.length;
        const ktrEndIdx = ktrStartIdx + dynamicKtrCols.length;
        const fixedEndStartIdx = ktrEndIdx;
        const ghiChuIdx = columns.length - 1;

        // --- 2. WATERMARK ---
        const addWatermark = () => {
            if (logoData && logoData.startsWith('data:image')) {
                doc.saveGraphicsState();
                doc.setGState(new doc.GState({ opacity: 0.1 }));
                doc.addImage(logoData, 'PNG', pageWidth / 2 - 100, pageHeight / 2 - 100, 200, 200);
                doc.restoreGraphicsState();
            }
        };
        addWatermark();

        // --- 3. HEADER ---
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

        // --- 4. TIÊU ĐỀ NỘI DUNG ---
        currentY += 30;
        doc.setFontSize(14);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('KẾT QUẢ HỌC TẬP', pageWidth / 2, currentY, { align: 'center' });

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

        // Học kỳ
        currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Học kỳ:        ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        const hocKyText = classInfo?.TenHK || '';
        doc.text(hocKyText, infoStartX + 65, currentY);

        // Giảng viên
        //currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Giảng viên:    ', infoStartX + 180, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenGV || '', infoStartX + 240, currentY);

        currentY += 20;
        // Thời gian đào tạo, Ngày thi L1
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
        // Nối thêm Ngày thi L1
        const ntl1 = classInfo?.NgayThiL1;

        if (ntl1) {
            thoiGianGD += `. * Ngày thi L1: ${moment(ntl1).format('DD/MM/YYYY')} `;
        } else {
            thoiGianGD += ' ';
        }
        doc.text(thoiGianGD, pageWidth / 2, currentY, { align: 'center' });

        // --- 5. BẢNG DANH SÁCH ---
        currentY += 10;

        // Hàm vẽ header bảng
        const drawTableHeader = () => {
            doc.setFontSize(10);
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
            doc.setFontSize(10);
        };

        drawTableHeader();

        // Sắp xếp sinh viên: Tình trạng → Tên → Họ lót → Ngày sinh
        const sortedStudents = [...students].sort((a, b) => {
            const ttA = a.Tinhtrang ?? 0;
            const ttB = b.Tinhtrang ?? 0;
            if (ttA !== ttB) return ttA - ttB;
            const tenA = (a.Ten || '').toLowerCase();
            const tenB = (b.Ten || '').toLowerCase();
            if (tenA !== tenB) return tenA.localeCompare(tenB, 'vi');
            const holotA = (a.Holot || '').toLowerCase();
            const holotB = (b.Holot || '').toLowerCase();
            if (holotA !== holotB) return holotA.localeCompare(holotB, 'vi');
            return new Date(a.Ngaysinh) - new Date(b.Ngaysinh);
        });

        // Vẽ dòng dữ liệu
        doc.setFont('Times-New-Roman', 'normal');
        doc.setFontSize(10);

        sortedStudents.forEach((student, idx) => {
            // Tính chiều cao dòng linh hoạt dựa trên cột "Ghi chú xét thi"
            doc.setFontSize(10);
            doc.setFont('Times-New-Roman', 'normal');
            const ghiChu = student.GhichuXetThi || '';
            const ghiChuColW = columns[ghiChuIdx].width - 6; // trừ padding
            const ghiChuLines = ghiChu ? doc.splitTextToSize(ghiChu, ghiChuColW) : [''];
            const lineH = 11;
            const actualRowHeight = Math.max(rowHeight, ghiChuLines.length * lineH + 4);

            // Kiểm tra sang trang mới (chỉ reserve cho page footer)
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

            // Render fixedStartCols
            fixedStartCols.forEach((col) => {
                doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);

                if (col.key === 'nu') {
                    // Vẽ dấu tick bằng line (vì font không hỗ trợ ký tự ✓)
                    if (student.Gioitinh) {
                        const cx = colX + columns[ci].width / 2;
                        const cy = textY - 2;
                        doc.setLineWidth(0.8);
                        doc.line(cx - 3, cy - 1, cx - 1, cy + 2); // nét trái
                        doc.line(cx - 1, cy + 2, cx + 3, cy - 3);  // nét phải
                        doc.setLineWidth(0.5);
                    }
                } else {
                    let cellText = '';
                    switch (col.key) {
                        case 'stt': cellText = String(idx + 1); break;
                        case 'maso': cellText = student.Maso || ''; break;
                        case 'hoten': cellText = `${student.Holot || ''} ${student.Ten || ''}`.trim(); break;
                        case 'ngaysinh': cellText = student.Ngaysinh ? moment(student.Ngaysinh).format('DD/MM/YYYY') : ''; break;
                        case 'lopsh': cellText = student.LopSH || ''; break;
                    }
                    if (col.align === 'center') {
                        doc.text(cellText, colX + columns[ci].width / 2, textY, { align: 'center' });
                    } else {
                        doc.text(cellText, colX + 3, textY);
                    }
                }
                colX += columns[ci].width;
                ci++;
            });

            // Cột KTr linh động
            dynamicKtrCols.forEach((ktrCol) => {
                doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
                const val = student[ktrCol.accessor];
                const display = typeof val === 'number' ? val.toFixed(1) : '';
                doc.text(display, colX + columns[ci].width / 2, textY, { align: 'center' });
                colX += columns[ci].width;
                ci++;
            });

            // ĐTB KT
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const tbkt = typeof student.TBHS === 'number' ? student.TBHS.toFixed(1) : '';
            doc.text(tbkt, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Thi L1
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const thiL1 = typeof student.CT1 === 'number' ? student.CT1.toFixed(1) : '';
            doc.text(thiL1, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Thi L2
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const thiL2 = typeof student.CT2 === 'number' ? student.CT2.toFixed(1) : '';
            doc.text(thiL2, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // ĐHP L1
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const dhp1 = typeof student.DHP1 === 'number' ? student.DHP1.toFixed(1) : '';
            doc.text(dhp1, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // ĐHP L2
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const dhp2 = typeof student.DHP2 === 'number' ? student.DHP2.toFixed(1) : '';
            doc.text(dhp2, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // ĐTK hệ 10 (in đậm)
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            doc.setFont('Times-New-Roman', 'bold');
            const dtk10 = typeof student.DHP === 'number' ? student.DHP.toFixed(1) : '';
            doc.text(dtk10, colX + columns[ci].width / 2, textY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'normal');
            colX += columns[ci].width;
            ci++;

            // ĐTK hệ 4
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const dtk4 = typeof student.DHPBon === 'number' ? student.DHPBon.toFixed(0) : '';
            doc.text(dtk4, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Điểm Chữ
            doc.line(colX + columns[ci].width, currentY, colX + columns[ci].width, currentY + actualRowHeight);
            const chu = student.DHPChu || '';
            doc.text(chu, colX + columns[ci].width / 2, textY, { align: 'center' });
            colX += columns[ci].width;
            ci++;

            // Ghi chú xét thi (cột cuối) - xuống dòng tự động
            const ghiChuStartY = currentY + lineH;
            ghiChuLines.forEach((line, li) => {
                doc.text(line, colX + 3, ghiChuStartY + li * lineH);
            });

            currentY += actualRowHeight;
        });

        // --- 6. FOOTER ---

        currentY += 20;
        doc.setFontSize(11);

        // Ngày ký - căn phải, chữ nghiêng (italic)
        doc.setFont('Times-New-Roman', 'italic');
        let ngayKyStr = '';
        if (config?.Ngayky) {
            const d = new Date(config.Ngayky);
            ngayKyStr = `${config.Noiky || ''} ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`;
        } else {
            ngayKyStr = 'Cà Mau, ngày....... tháng...... năm 20.....';
        }
        doc.text(ngayKyStr, pageWidth - marginRight - 50, currentY, { align: 'right' });

        // Phần người ký (3 khung Left / Center / Right)
        currentY += 20;
        doc.setFontSize(11);

        const sigLeft = marginLeft + 80;
        const sigCenter = pageWidth / 2;
        const sigRight = pageWidth - marginRight - 120;

        // Dòng TL/KT
        doc.setFont('Times-New-Roman', 'bold');
        if (config?.KTleft) doc.text(config.KTleft, sigLeft, currentY, { align: 'center' });
        if (config?.KTcenter) doc.text(config.KTcenter, sigCenter, currentY, { align: 'center' });
        if (config?.KTright) doc.text(config.KTright, sigRight, currentY, { align: 'center' });

        // Dòng CV
        currentY += 15;
        doc.setFont('Times-New-Roman', 'bold');
        if (config?.CVleft) doc.text(config.CVleft, sigLeft, currentY, { align: 'center' });
        if (config?.CVcenter) doc.text(config.CVcenter, sigCenter, currentY, { align: 'center' });
        if (config?.CVright) doc.text(config.CVright, sigRight, currentY, { align: 'center' });

        // Dòng H&T (tên người ký)
        currentY += 70;
        doc.setFont('Times-New-Roman', 'bold');
        if (config?.NguoikyLeft) doc.text(config.NguoikyLeft, sigLeft, currentY, { align: 'center' });
        if (config?.NguoikyCenter) doc.text(config.NguoikyCenter, sigCenter, currentY, { align: 'center' });
        if (config?.NguoikyRight) doc.text(config.NguoikyRight, sigRight, currentY, { align: 'center' });

        // --- 7. PAGE FOOTER (Tên HP trái, Trang/Tổng phải) ---
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setFont('Times-New-Roman', 'normal');

            // Tên HP - lề trái
            doc.text(classInfo?.TenHP || '', marginLeft, pageHeight - 10);

            // Số trang - lề phải (chỉ hiển thị nếu >= 2 trang)
            if (totalPages >= 2) {
                doc.text(`Trang ${i}/${totalPages}`, pageWidth - marginRight, pageHeight - 10, { align: 'right' });
            }
        }

        // Set properties
        const fileName = `KQHT_${classInfo?.TenLopHP || 'LopHP'}.pdf`;
        doc.setProperties({ title: fileName });

        toast.dismiss(toastId);
        toast.success('Đã tạo bảng điểm chi tiết!');

        return doc.output('blob');

    } catch (error) {
        console.error("Lỗi khi tạo PDF bảng điểm chi tiết:", error);
        toast.error("Đã xảy ra lỗi khi tạo file PDF.");
        toast.dismiss(toastId);
        return null;
    }
};
