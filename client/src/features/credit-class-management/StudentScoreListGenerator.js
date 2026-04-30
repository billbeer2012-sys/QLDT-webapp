/*
 * Đường dẫn file: client/src/features/credit-class-management/StudentScoreListGenerator.js
 * Ngày tạo: 02/03/2026
 * Tóm tắt:
 * - Generator PDF "BĐ1: Bảng điểm rút gọn"
 * - Kế thừa cấu trúc từ ExamRoomListGenerator.js
 * - Định dạng A4, font Times New Roman, watermark
 * - Header tuỳ biến theo TruongBC, Footer tuỳ biến theo Người ký
 */

import { jsPDF } from "jspdf";
import moment from "moment-timezone";
import { timesNewRomanNormal } from '../../assets/fonts/TimesNewRoman-Normal';
import { timesNewRomanBold } from '../../assets/fonts/TimesNewRoman-Bold';
import { timesNewRomanItalic } from '../../assets/fonts/TimesNewRoman-Italic';
import { logoData } from '../../assets/logo';
import { toast } from "react-hot-toast";

/**
 * Tạo PDF Bảng điểm rút gọn
 * @param {Object} options
 * @param {Array}  options.students  - Danh sách sinh viên (từ StudentList data)
 * @param {Object} options.classInfo - { TenLopHP, TenHP, TenHK, Namhoc, TenGV }
 * @param {Object} options.config    - Dữ liệu db_Baocao (print config)
 * @returns {Promise<Blob>} - PDF blob
 */
export const generateStudentScoreListPDF = async (options) => {
    const { students, classInfo, config } = options;
    const toastId = toast.loading('Đang tạo bảng điểm rút gọn...');

    try {
        // --- 1. KHỞI TẠO PDF ---
        const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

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

        // Paragraph spacing: before 3pt, after 0pt → lineGap = fontSize + 3
        const paragraphBefore = 3;

        // Config defaults
        const headerHeight = config?.ChieucaoTieudeBang || 36;
        const rowHeight = config?.ChieucaoDongBang || 18;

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

        if (config?.TruongBC) {
            // Cấp Nhà trường
            doc.setFont('Times-New-Roman', 'normal');
            doc.text('UBND TỈNH CÀ MAU', marginLeft + 90, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', pageWidth - marginRight - 130, currentY, { align: 'center' });

            currentY += 14;
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('TRƯỜNG CĐN VIỆT NAM-HÀN QUỐC', marginLeft + 90, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('Độc lập - Tự do - Hạnh phúc', pageWidth - marginRight - 130, currentY, { align: 'center' });
        } else {
            // Cấp Phòng/Khoa
            doc.setFont('Times-New-Roman', 'normal');
            doc.text('TRƯỜNG CĐN VIỆT NAM-HÀN QUỐC', marginLeft + 90, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', pageWidth - marginRight - 130, currentY, { align: 'center' });

            currentY += 14;
            doc.setFont('Times-New-Roman', 'bold');
            doc.text(config?.DvtructhuocBC || '', marginLeft + 90, currentY, { align: 'center' });
            doc.setFont('Times-New-Roman', 'bold');
            doc.text('Độc lập - Tự do - Hạnh phúc', pageWidth - marginRight - 130, currentY, { align: 'center' });
        }

        currentY += 8;
        // Đường kẻ ngang dưới header
        doc.setLineWidth(0.5);
        doc.line(marginLeft + 30, currentY, marginLeft + 150, currentY);
        doc.line(pageWidth - marginRight - 195, currentY, pageWidth - marginRight - 60, currentY);

        // --- 4. TIÊU ĐỀ NỘI DUNG ---
        currentY += 30;
        doc.setFontSize(14);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('BẢNG GHI ĐIỂM', pageWidth / 2, currentY, { align: 'center' });

        // Thông tin lớp học phần
        const infoStartX = marginLeft + 118.2;
        currentY += 24;
        doc.setFontSize(11);

        // Dòng 5: Tên lớp HP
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

        // Dòng 6: Học phần
        currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Học phần:    ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenHP || '', infoStartX + 65, currentY);

        // Dòng 7: Học kỳ
        currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Học kỳ:        ', infoStartX, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        const hocKyText = classInfo?.Namhoc
            // ? `${classInfo?.TenHK || ''} (${classInfo.Namhoc})`
            ? `${classInfo?.TenHK || ''}`
            : (classInfo?.TenHK || '');
        doc.text(hocKyText, infoStartX + 65, currentY);

        // Dòng 7: Giảng viên
        //currentY += 16;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('Giảng viên:    ', infoStartX + 180, currentY);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text(classInfo?.TenGV || '', infoStartX + 240, currentY);

        // Dong 8: Thời gian giảng dạy 
        currentY += 20;
        doc.setFont('Times-New-Roman', 'normal');
        const nbd = classInfo?.NgayBatDau;
        const nkt = classInfo?.NgayKetThuc;
        let thoiGianGD = '';
        if (nbd && nkt) {
            const bdStr = moment(nbd).format('DD/MM/YYYY');
            const ktStr = moment(nkt).format('DD/MM/YYYY');
            thoiGianGD = `* Thời gian đào tạo: từ ${bdStr} - đến ${ktStr} `;
        } else {
            thoiGianGD = '* Thời gian đào tạo: Không có Thời khóa biểu./.';
        }
        doc.text(thoiGianGD, pageWidth / 2, currentY, { align: 'center' });

        // --- 5. BẢNG DANH SÁCH (11 cột) ---
        currentY += 10;

        const columns = [
            { header: 'Stt', width: 25, align: 'center' },
            { header: 'Mã số', width: 75, align: 'left' },
            { header: 'Họ và tên', width: 120, align: 'left' },
            { header: 'Ngày sinh', width: 60, align: 'center' },
            { header: 'ĐTB\nKT', width: 30, align: 'center' },
            { header: 'Thi\nL1', width: 28, align: 'center' },
            { header: 'Thi\nL2', width: 28, align: 'center' },
            { header: 'ĐTK\nhệ 10', width: 32, align: 'center' },
            { header: 'ĐTK\nhệ 4', width: 32, align: 'center' },
            { header: 'Điểm\nChữ', width: 28, align: 'center' },
            { header: 'Ghi chú\nxét thi', width: 65, align: 'left' },
        ];

        const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);

        // Vẽ header bảng
        doc.setFontSize(10);
        doc.setFont('Times-New-Roman', 'bold');

        // Viền header
        doc.rect(marginLeft, currentY, tableWidth, headerHeight);

        // Vẽ các cột header
        let colX = marginLeft;
        columns.forEach((col, i) => {
            if (i > 0) {
                doc.line(colX, currentY, colX, currentY + headerHeight);
            }
            const textX = colX + col.width / 2;
            const lines = col.header.split('\n');
            const lineHeight = 10;
            const startY = currentY + (headerHeight - lines.length * lineHeight) / 2 + 8;
            lines.forEach((line, lineIdx) => {
                doc.text(line, textX, startY + lineIdx * lineHeight, { align: 'center' });
            });
            colX += col.width;
        });

        currentY += headerHeight;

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

        // Hàm vẽ header bảng trên trang mới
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
                const startY = currentY + (headerHeight - lines.length * lineHeight) / 2 + 8;
                lines.forEach((line, lineIdx) => {
                    doc.text(line, textX, startY + lineIdx * lineHeight, { align: 'center' });
                });
                hColX += col.width;
            });
            currentY += headerHeight;
            doc.setFont('Times-New-Roman', 'normal');
            doc.setFontSize(10);
        };

        sortedStudents.forEach((student, idx) => {
            // Tính chiều cao dòng linh hoạt dựa trên cột "Ghi chú xét thi"
            doc.setFontSize(10);
            doc.setFont('Times-New-Roman', 'normal');
            const ghiChu = student.GhichuXetThi || '';
            const ghiChuColWidth = columns[10].width - 6; // trừ padding 2 bên
            const ghiChuLines = ghiChu ? doc.splitTextToSize(ghiChu, ghiChuColWidth) : [''];
            const lineH = 11; // line height cho font 10pt
            const actualRowHeight = Math.max(rowHeight, ghiChuLines.length * lineH + 4);

            // Kiểm tra sang trang mới (chỉ reserve cho page footer)
            if (currentY + actualRowHeight > pageHeight - marginBottom - 20) {
                doc.addPage();
                addWatermark();
                currentY = marginTop;
                drawTableHeader();
            }

            // Vẽ viền dòng
            doc.rect(marginLeft, currentY, tableWidth, actualRowHeight);

            colX = marginLeft;
            const textY = currentY + actualRowHeight / 2 + 3;

            // Stt (cột 1)
            doc.line(colX + columns[0].width, currentY, colX + columns[0].width, currentY + actualRowHeight);
            doc.text(String(idx + 1), colX + columns[0].width / 2, textY, { align: 'center' });
            colX += columns[0].width;

            // Mã số (cột 2)
            doc.line(colX + columns[1].width, currentY, colX + columns[1].width, currentY + actualRowHeight);
            doc.text(student.Maso || '', colX + 3, textY);
            colX += columns[1].width;

            // Họ và tên (cột 3) - ghép Holot + Ten
            const hoVaTen = `${student.Holot || ''} ${student.Ten || ''}`.trim();
            doc.line(colX + columns[2].width, currentY, colX + columns[2].width, currentY + actualRowHeight);
            doc.text(hoVaTen, colX + 3, textY);
            colX += columns[2].width;

            // Ngày sinh (cột 4)
            doc.line(colX + columns[3].width, currentY, colX + columns[3].width, currentY + actualRowHeight);
            const ngaysinh = student.Ngaysinh ? moment(student.Ngaysinh).format('DD/MM/YYYY') : '';
            doc.text(ngaysinh, colX + columns[3].width / 2, textY, { align: 'center' });
            colX += columns[3].width;

            // ĐTB KT (cột 5)
            doc.line(colX + columns[4].width, currentY, colX + columns[4].width, currentY + actualRowHeight);
            const tbkt = typeof student.TBHS === 'number' ? student.TBHS.toFixed(1) : '';
            doc.text(tbkt, colX + columns[4].width / 2, textY, { align: 'center' });
            colX += columns[4].width;

            // Thi L1 (cột 6)
            doc.line(colX + columns[5].width, currentY, colX + columns[5].width, currentY + actualRowHeight);
            const thiL1 = typeof student.CT1 === 'number' ? student.CT1.toFixed(1) : '';
            doc.text(thiL1, colX + columns[5].width / 2, textY, { align: 'center' });
            colX += columns[5].width;

            // Thi L2 (cột 7)
            doc.line(colX + columns[6].width, currentY, colX + columns[6].width, currentY + actualRowHeight);
            const thiL2 = typeof student.CT2 === 'number' ? student.CT2.toFixed(1) : '';
            doc.text(thiL2, colX + columns[6].width / 2, textY, { align: 'center' });
            colX += columns[6].width;

            // ĐTK hệ 10 (cột 8)
            doc.line(colX + columns[7].width, currentY, colX + columns[7].width, currentY + actualRowHeight);
            const dtk10 = typeof student.DHP === 'number' ? student.DHP.toFixed(1) : '';
            doc.text(dtk10, colX + columns[7].width / 2, textY, { align: 'center' });
            colX += columns[7].width;

            // ĐTK hệ 4 (cột 9)
            doc.line(colX + columns[8].width, currentY, colX + columns[8].width, currentY + actualRowHeight);
            const dtk4 = typeof student.DHPBon === 'number' ? student.DHPBon.toFixed(0) : '';
            doc.text(dtk4, colX + columns[8].width / 2, textY, { align: 'center' });
            colX += columns[8].width;

            // Điểm Chữ (cột 10)
            doc.line(colX + columns[9].width, currentY, colX + columns[9].width, currentY + actualRowHeight);
            const chu = student.DHPChu || '';
            doc.text(chu, colX + columns[9].width / 2, textY, { align: 'center' });
            colX += columns[9].width;

            // Ghi chú xét thi (cột 11) - cột cuối, xuống dòng tự động
            const ghiChuStartY = currentY + lineH;
            ghiChuLines.forEach((line, li) => {
                doc.text(line, colX + 3, ghiChuStartY + li * lineH);
            });

            currentY += actualRowHeight;
        });

        // --- 6. FOOTER ---

        currentY += 20;
        doc.setFontSize(11)

        // Ngày ký - căn phải, chữ nghiêng (italic)
        doc.setFont('Times-New-Roman', 'italic');
        let ngayKyStr = '';
        if (config?.Ngayky) {
            const d = new Date(config.Ngayky);
            ngayKyStr = `${config.Noiky || ''} ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`;
        } else {
            ngayKyStr = 'Cà Mau, ngày....... tháng...... năm 20.....';
        }
        doc.text(ngayKyStr, pageWidth - marginRight - 20, currentY, { align: 'right' });


        // Phần người ký (3 khung Left / Center / Right)
        currentY += 20;
        doc.setFontSize(11);

        const sigLeft = marginLeft + 60;
        const sigCenter = pageWidth / 2;
        const sigRight = pageWidth - marginRight - 100;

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
        const fileName = `BangDiem_${classInfo?.TenLopHP || 'LopHP'}.pdf`;
        doc.setProperties({ title: fileName });
        toast.dismiss(toastId);
        toast.success('Đã tạo bảng điểm rút gọn!');

        return doc.output('blob');

    } catch (error) {
        console.error("Lỗi khi tạo PDF bảng điểm rút gọn:", error);
        toast.error("Đã xảy ra lỗi khi tạo file PDF.");
        toast.dismiss(toastId);
        return null;
    }
};
