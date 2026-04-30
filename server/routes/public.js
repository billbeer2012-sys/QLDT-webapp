/*
* Đường dẫn file: D:\QLDT-app\server\routes\public.js
* Thời gian cập nhật: 14/04/2026
* Tóm tắt những nội dung cập nhật:
* - Bổ sung API đăng ký xét tuyển trực tuyến
* - GET /admission-lookups: Load danh mục cho form đăng ký
* - POST /register-admission: Tiếp nhận đăng ký + upload hồ sơ Google Drive
* - POST /send-receipt: Gửi email xác nhận đính kèm PDF
*/
const express = require('express');
const sql = require('mssql');
const moment = require('moment-timezone');
const multer = require('multer');
const nodemailer = require('nodemailer');
const { uploadApplicantFiles } = require('../utils/googleDrive');

// Cấu hình multer: lưu file trong bộ nhớ, giới hạn 5MB/file, tối đa 10 files
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Chỉ cho phép file ảnh (JPG, PNG, GIF, WebP) hoặc PDF.'), false);
        }
    }
});

// --- BỔ SUNG: Hàm tiện ích để loại bỏ dấu tiếng Việt ---
function removeDiacritics(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

// --- Hàm hỗ trợ cho TKB ---
function calculateWeeks(startDate, endDate) {
    const weeks = [];
    let current = moment(startDate).tz('Asia/Ho_Chi_Minh').startOf('isoWeek');
    let weekNumber = 1;

    while (current.isBefore(moment(endDate).tz('Asia/Ho_Chi_Minh'))) {
        const weekStart = current.clone();
        const weekEnd = current.clone().endOf('isoWeek');
        weeks.push({
            week: weekNumber,
            label: `Tuần ${weekNumber}: ${weekStart.format('DD/MM/YYYY')} - ${weekEnd.format('DD/MM/YYYY')}`,
            value: `${weekStart.format('YYYY-MM-DD')}_${weekEnd.format('YYYY-MM-DD')}`
        });
        current.add(1, 'week');
        weekNumber++;
    }
    return weeks;
}


module.exports = function (poolPromise) {
    const router = express.Router();

    // --- BỔ SUNG API MỚI: Tra cứu học phí sinh viên ---
    router.get('/search-tuition', async (req, res) => {
        const searchTerm = req.query.searchTerm || '';
        if (!searchTerm) {
            return res.status(400).json({ error: 'Vui lòng nhập Mã số sinh viên hoặc Số CCCD.' });
        }

        try {
            const pool = await poolPromise;

            // Lấy học kỳ mới nhất có thông báo học phí
            const latestHkResult = await pool.request().query('SELECT TOP 1 MaHK FROM db_ThongbaoHocphiHK ORDER BY MaHK DESC');
            if (latestHkResult.recordset.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy thông tin học phí cho học kỳ hiện tại.' });
            }
            const latestMaHK = latestHkResult.recordset[0].MaHK;

            const request = new sql.Request(pool);
            request.input('searchTerm', sql.NVarChar, searchTerm);
            request.input('latestMaHK', sql.NVarChar, latestMaHK);

            const query = `
                SELECT
                    sv.Maso, sv.Holot, sv.Ten, sv.Ngaysinh, sv.Noisinh, sv.SoCMND,
                    '20' + SUBSTRING(l.MaL, 2, 2) AS KhoaHoc,
                    ng.Dacdiem AS NganhHoc, ng.BacDTHienthi AS BacDaoTao, l.Tenlop,
                    hp.HocphiQD, hp.Miengiam, hp.Phainop,
                    ISNULL(dn.DaNop, 0) AS DaNop,
                    tb.Ngayketthuc AS HanNop,
                    tb.SoTB, tb.NgayTB,
                    hk.Hocky,
                    ba.BankID, ba.AccountNo, ba.AccountName, ba.BankName
                FROM Sinhvien sv
                JOIN Lop l ON sv.MaL = l.MaL
                JOIN Nganhhoc ng ON l.MaNG = ng.MaNG
                JOIN db_SinhvienHocphiHK hp ON sv.MaSV = hp.MaSV
                JOIN db_ThongbaoHocphiHK tb ON hp.MaHK = tb.MaHK
                JOIN Hocky hk ON tb.MaHK = hk.MaHK
                LEFT JOIN db_BankAccountNo ba ON tb.BankID = ba.BankID
                LEFT JOIN (
                    SELECT MaSV, MaHK, SUM(Sotienthu) as DaNop
                    FROM Hocphi
                    WHERE MaKT = '555'
                    GROUP BY MaSV, MaHK
                ) dn ON sv.MaSV = dn.MaSV AND hp.MaHK = dn.MaHK
                WHERE
                    (sv.Maso = @searchTerm OR sv.SoCMND = @searchTerm)
                    AND hp.MaKT = '555'
                    AND hp.MaHK = @latestMaHK;
            `;

            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy thông tin học phí của sinh viên này cho học kỳ hiện tại.' });
            }

            const data = result.recordset[0];
            const conLai = data.Phainop - data.DaNop;
            const hoTenKhongDau = removeDiacritics(`${data.Holot} ${data.Ten}`);
            const hocKyKhongDau = removeDiacritics(data.Hocky);

            const responseData = {
                // Personal Info
                maso: data.Maso,
                hoTen: `${data.Holot} ${data.Ten}`,
                noiSinh: data.Noisinh,
                khoaHoc: data.KhoaHoc,
                nganhHoc: data.NganhHoc,
                bacDaoTao: data.BacDaoTao,
                tenLop: data.Tenlop,
                imageUrl: `https://camauvkc.edu.vn/Images/HinhSV/${data.Maso}.jpg`,
                // Fee Info
                hocKy: data.Hocky,
                soThongBao: data.SoTB,
                ngayThongBao: data.NgayTB ? moment(data.NgayTB).format('DD/MM/YYYY') : 'N/A',
                hanNop: data.HanNop ? moment(data.HanNop).format('DD/MM/YYYY') : 'N/A',
                hocPhiQD: data.HocphiQD || 0,
                mienGiam: data.Miengiam || 0,
                phaiNop: data.Phainop || 0,
                daNop: data.DaNop || 0,
                conLai: conLai,
                // Payment Info
                isOverdue: data.HanNop ? moment(data.HanNop).isBefore(moment().startOf('day')) : false,
                bankInfo: {
                    bankId: data.BankID,
                    accountNo: data.AccountNo,
                    accountName: data.AccountName,
                    bankName: data.BankName,
                    qrAccountName: data.AccountName ? data.AccountName.replace(/ /g, '%20') : '',
                    qrContent: `${data.Maso}%20${hoTenKhongDau.replace(/ /g, '%20')}%20Hp%20${hocKyKhongDau.replace(/ /g, '%20')}`
                },
                // Raw content for display
                noiDungChuyenKhoan: `${data.Maso}-${hoTenKhongDau}-Hp ${data.Hocky}`
            };

            res.json(responseData);

        } catch (err) {
            console.error('Lỗi truy vấn tra cứu học phí:', err);
            res.status(500).json({ error: 'Lỗi server khi truy vấn dữ liệu.' });
        }
    });


    // --- API: Tra cứu thông tin thí sinh xét tuyển (giữ nguyên) ---
    router.get('/search', async (req, res) => {
        const searchTerm = req.query.searchTerm || '';

        if (!searchTerm) {
            return res.status(400).json({ error: 'Vui lòng nhập thông tin tìm kiếm (Mã thí sinh hoặc họ tên hoặc CCCD).' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);

            let query = `
                SELECT 
                    ts.MaTSXT, ts.Maso, ts.Holot, ts.Ten, 
                    ts.Ngaysinh, ts.Noisinh, ts.Gioitinh, ts.SoCMND,
                    dtcs.DTCS, 
                    kv.Khuvuc, 
                    ts.DiemUT, ts.TongDXT, ts.Trungtuyen, 
                    dxt.DotXT, dxt.NgayXetTuyen, 
                    ng.Dacdiem AS NganhNghe, ng.BacDTHienthi AS TrinhDo,
                    (SELECT DiemUT FROM DTCS WHERE MaDTCS = ts.MaDTCS) as UTDT,
                    (SELECT DiemUT FROM Khuvuc WHERE MaKV = ts.MaKV) as UTKV
                FROM ThisinhXT ts
                LEFT JOIN DotXT dxt ON ts.MaDXT = dxt.MaDXT
                LEFT JOIN Nganhhoc ng ON ts.MaNG = ng.MaNG
                LEFT JOIN DTCS dtcs ON ts.MaDTCS = dtcs.MaDTCS
                LEFT JOIN Khuvuc kv ON ts.MaKV = kv.MaKV        
                WHERE (
                    ts.Maso = @SearchTermAsMaSo OR ts.SoCMND = @SearchTermAsCMND OR
                    LOWER(CONCAT(ts.Holot, N' ', ts.Ten)) LIKE LOWER(@SearchTermAsHoTen)
                )
            `;

            request.input('SearchTermAsMaSo', sql.NVarChar, searchTerm);
            request.input('SearchTermAsCMND', sql.NVarChar, searchTerm);
            request.input('SearchTermAsHoTen', sql.NVarChar, `%${searchTerm.trim()}%`);

            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy thông tin phù hợp. Hãy kiểm tra dữ liệu cần tìm!' });
            }

            const maTSXT = result.recordset[0].MaTSXT;

            const nguyenVongQuery = `
                SELECT 
                    nv.MaNVXT, nv.MaNG,
                    nv.TongDXT, nv.Trungtuyen,
                    ng.Dacdiem AS NganhNghe, ng.BacDTHienthi AS TrinhDo
                FROM ThisinhXTNguyenvongXT nv
                INNER JOIN Nganhhoc ng ON nv.MaNG = ng.MaNG
                WHERE nv.MaTSXT = @MaTSXT
                ORDER BY nv.MaNVXT
            `;
            const nguyenVongResult = await new sql.Request(pool).input('MaTSXT', sql.NVarChar, maTSXT).query(nguyenVongQuery);

            const monXetTuyenQuery = `
                SELECT 
                    mxt.MonXT, ts_mxt.Diem
                FROM ThisinhXTMonXT ts_mxt
                INNER JOIN MonXT mxt ON ts_mxt.MaMXT = mxt.MaMXT
                WHERE ts_mxt.MaTSXT = @MaTSXT
            `;
            const monXetTuyenResult = await new sql.Request(pool).input('MaTSXT', sql.NVarChar, maTSXT).query(monXetTuyenQuery);

            const formattedData = result.recordset.map(item => ({
                MaSo: item.Maso,
                HoTen: `${item.Holot} ${item.Ten}`,
                GioiTinh: item.Gioitinh ? 'Nữ' : 'Nam',
                NgaySinh: moment(item.Ngaysinh).format('DD/MM/YYYY'),
                NoiSinh: item.Noisinh,
                DTCS: `${item.DTCS} (Đ.ƯT: ${item.UTDT || 0})`,
                MaKV: `${item.Khuvuc} (Đ.ƯT: ${item.UTKV || 0})`,
                TongDUT: parseFloat((item.UTDT || 0) + (item.UTKV || 0)).toFixed(2),
                DiemUT: parseFloat(item.DiemUT || 0).toFixed(2),
                TongDXT: parseFloat(item.TongDXT || 0).toFixed(2),
                DotXT: item.DotXT,
                NgayXetTuyen: moment(item.NgayXetTuyen).format('DD/MM/YYYY'),
                TrungTuyen: item.Trungtuyen,
                NganhNghe: item.NganhNghe,
                TrinhDo: item.TrinhDo,
                NguyenVong: nguyenVongResult.recordset.map(nv => ({
                    MaNVXT: nv.MaNVXT,
                    NganhNghe: nv.NganhNghe,
                    TrinhDo: nv.TrinhDo,
                    DiemXT: parseFloat(nv.TongDXT || 0).toFixed(2),
                    Trungtuyen: nv.Trungtuyen
                })),
                MonXetTuyen: monXetTuyenResult.recordset.map(mxt => ({
                    MonXT: mxt.MonXT,
                    Diem: parseFloat(mxt.Diem || 0).toFixed(1)
                }))
            }));

            res.json(formattedData);

        } catch (err) {
            console.error('Lỗi truy vấn tra cứu thí sinh:', err);
            res.status(500).json({ error: 'Lỗi khi truy vấn cơ sở dữ liệu.' });
        }
    });

    // --- API: Tra cứu thông tin sinh viên (giữ nguyên) ---
    router.get('/search-student', async (req, res) => {
        const searchTerm = req.query.searchTerm || '';
        if (!searchTerm) {
            return res.status(400).json({ error: 'Vui lòng nhập thông tin tìm kiếm.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);

            const query = `
                WITH MaxEndDate AS (
                    SELECT 
                        MaL, 
                        MAX(Ngayketthuc) AS MaxNgayKetThuc
                    FROM web_HockyTN
                    GROUP BY MaL
                )
                SELECT 
                    sv.Maso, sv.Holot, sv.Ten, sv.Ngaysinh, sv.Noisinh, sv.Tinhtrang, sv.SoCMND,
                    lop.Khoahoc, lop.Dacdiem, lop.BacDTHienthi, lop.Tenlop, lop.LoaihinhDT,
                    med.MaxNgayKetThuc
                FROM web_SinhvienTN sv
                JOIN web_LopTN lop ON sv.MaL = lop.MaL
                LEFT JOIN MaxEndDate med ON sv.MaL = med.MaL
                WHERE (
                    sv.Maso = @SearchTerm OR sv.SoCMND = @SearchTermCMND OR
                    LOWER(CONCAT(sv.Holot, N' ', sv.Ten)) LIKE LOWER(@SearchTermLike)
                )
                ORDER BY sv.Ten, sv.Holot;
            `;

            request.input('SearchTerm', sql.NVarChar, searchTerm);
            request.input('SearchTermCMND', sql.NVarChar, searchTerm);
            request.input('SearchTermLike', sql.NVarChar, `%${searchTerm.trim()}%`);

            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });
            }

            const students = result.recordset.map(student => {
                const today = moment();
                const endDate = student.MaxNgayKetThuc ? moment(student.MaxNgayKetThuc) : null;

                let ketThucKhoa = '-';
                if (endDate) {
                    ketThucKhoa = moment(endDate).format('DD/MM/YYYY');
                    if (moment(endDate).add(30, 'days').isAfter(today)) {
                        ketThucKhoa += " (dự kiến)";
                    }
                }

                let tinhTrangSV = { text: 'Không xác định', colorClass: 'text-gray-500 bg-gray-100' };
                const tinhtrangCode = student.Tinhtrang;

                if (tinhtrangCode === 0) {
                    if (endDate && moment(endDate).add(30, 'days').isAfter(today)) {
                        tinhTrangSV = { text: 'ĐANG HỌC', colorClass: 'text-blue-800 bg-blue-100' };
                    } else {
                        tinhTrangSV = { text: 'CHƯA TỐT NGHIỆP', colorClass: 'text-yellow-800 bg-yellow-100' };
                    }
                } else if (tinhtrangCode === 1) {
                    tinhTrangSV = { text: 'BẢO LƯU', colorClass: 'text-purple-800 bg-purple-100' };
                } else if (tinhtrangCode === 2) {
                    tinhTrangSV = { text: 'THÔI HỌC', colorClass: 'text-red-800 bg-red-100' };
                } else if (tinhtrangCode === 3) {
                    tinhTrangSV = { text: 'TỐT NGHIỆP', colorClass: 'text-green-800 bg-green-100' };
                }

                return {
                    maso: student.Maso,
                    hoTen: `${student.Holot} ${student.Ten}`.toUpperCase(),
                    ngaySinh: student.Ngaysinh ? moment(student.Ngaysinh).format('DD/MM/YYYY') : 'N/A',
                    noiSinh: student.Noisinh,
                    khoaHoc: student.Khoahoc,
                    nganhHoc: student.Dacdiem,
                    bacDaoTao: student.BacDTHienthi,
                    tenLop: student.Tenlop,
                    loaiHinhDT: student.LoaihinhDT,
                    ketThucKhoa: ketThucKhoa,
                    tinhTrang: tinhTrangSV,
                    imageUrl: `https://camauvkc.edu.vn/Images/HinhSV/${student.Maso}.jpg`
                };
            });

            res.json(students);

        } catch (err) {
            console.error('Lỗi truy vấn tra cứu sinh viên:', err);
            res.status(500).json({ error: 'Lỗi khi truy vấn cơ sở dữ liệu.' });
        }
    });

    // --- BỔ SUNG API MỚI: Tra cứu sinh viên tốt nghiệp ---
    router.get('/search-graduates', async (req, res) => {
        const searchTerm = req.query.searchTerm || '';
        if (!searchTerm) {
            return res.status(400).json({ error: 'Vui lòng nhập thông tin tìm kiếm.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            const searchTermLike = `%${searchTerm.trim()}%`;

            const query = `
                SELECT 
                    sv.Maso, sv.Holot, sv.Ten, sv.Gioitinh, sv.Ngaysinh, sv.Noisinh, sv.SoCMND, sv.Sohieu, sv.Sovaoso, 
                    sv.Ngayky AS NgayKyBang, sv.XeploaiRL, sv.XeploaiTN,
                    lop.Khoahoc, lop.Dacdiem, lop.BacDTHienthi, lop.Tenlop, lop.LoaihinhDT,
                    qd.So AS SoQuyetDinh, qd.Ngayky AS NgayKyQuyetDinh
                FROM web_SinhvienTN sv
                JOIN web_LopTN lop ON sv.MaL = lop.MaL
                LEFT JOIN web_QuyetdinhTN qd ON sv.MaQDTN = qd.MaQDTN
                WHERE 
                    sv.Tinhtrang = 3 AND (
                        sv.Maso LIKE @searchTermLike OR
						sv.SoCMND LIKE @searchTermLike OR
                        LOWER(CONCAT(sv.Holot, N' ', sv.Ten)) LIKE LOWER(@searchTermLike) OR
                        sv.Sohieu LIKE @searchTermLike OR
                        sv.Sovaoso LIKE @searchTermLike OR
                        qd.So LIKE @searchTermLike
                    )
                ORDER BY sv.Ten, sv.Holot;
            `;

            request.input('searchTermLike', sql.NVarChar, searchTermLike);
            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy dữ liệu phù hợp.' });
            }

            const graduates = result.recordset.map(sv => ({
                maso: sv.Maso,
                hoTen: `${sv.Holot} ${sv.Ten}`,
                gioitinh: sv.Gioitinh,
                ngaySinh: sv.Ngaysinh ? moment(sv.Ngaysinh).format('DD/MM/YYYY') : 'N/A',
                noiSinh: sv.Noisinh,
                soHieu: sv.Sohieu,
                soVaoSo: sv.Sovaoso,
                ngayKyBang: sv.NgayKyBang ? moment(sv.NgayKyBang).format('DD/MM/YYYY') : 'N/A',
                xepLoaiRL: sv.XeploaiRL, // Cập nhật: Lấy Xếp loại RL
                xepLoaiTN: sv.XeploaiTN, // Giữ nguyên Xếp loại TN
                khoaHoc: sv.Khoahoc,
                nganhHoc: sv.Dacdiem,
                bacDaoTao: sv.BacDTHienthi,
                tenLop: sv.Tenlop,
                loaiHinhDT: sv.LoaihinhDT,
                soQuyetDinh: sv.SoQuyetDinh,
                ngayKyQuyetDinh: sv.NgayKyQuyetDinh ? moment(sv.NgayKyQuyetDinh).format('DD/MM/YYYY') : 'N/A',
                imageUrl: `https://camauvkc.edu.vn/Images/HinhSV/${sv.Maso}.jpg`
            }));

            res.json(graduates);

        } catch (err) {
            console.error('Lỗi truy vấn tra cứu sinh viên tốt nghiệp:', err);
            res.status(500).json({ error: 'Lỗi server khi truy vấn dữ liệu.' });
        }
    });

    // --- API Lấy danh sách học kỳ cho TKB ---
    router.get('/hocky', async (req, res) => {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .query(`SELECT MaHK, Hocky, Ngaybatdau, Ngayketthuc FROM Hocky WHERE Sotuan>0 ORDER BY MaHK DESC`);

            const semesters = result.recordset;
            let defaultSemesterId = null;

            if (semesters.length > 0) {
                const now = moment().tz('Asia/Ho_Chi_Minh');
                const currentSemester = semesters.find(s =>
                    s.Ngaybatdau && s.Ngayketthuc && now.isBetween(moment(s.Ngaybatdau), moment(s.Ngayketthuc), null, '[]')
                );

                if (currentSemester) {
                    defaultSemesterId = currentSemester.MaHK;
                } else {
                    const futureSemesters = semesters
                        .map(s => ({ ...s, diff: Math.abs(moment(s.Ngaybatdau).diff(now)) }))
                        .sort((a, b) => a.diff - b.diff);
                    if (futureSemesters.length > 0) {
                        defaultSemesterId = futureSemesters[0].MaHK;
                    }
                }
            }
            if (!defaultSemesterId && semesters.length > 0) {
                defaultSemesterId = semesters[0].MaHK;
            }

            res.json({
                semesters: semesters.map(s => ({ MaHK: s.MaHK, Hocky: s.Hocky })),
                defaultSemester: defaultSemesterId
            });

        } catch (err) {
            console.error(err);
            res.status(500).send('Server error');
        }
    });

    // --- API: Lấy danh sách tuần theo học kỳ cho TKB (giữ nguyên) ---
    router.get('/tuan', async (req, res) => {
        const { mahk } = req.query;
        if (!mahk) {
            return res.status(400).json({ msg: 'Vui lòng cung cấp Mã học kỳ (mahk).' });
        }
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('mahk', sql.NVarChar, mahk)
                .query(`
                    SELECT MIN(TKB.Ngay) as StartDate, MAX(TKB.Ngay) as EndDate 
                    FROM TKB 
                    INNER JOIN LopHP ON TKB.MaLHP = LopHP.MaLHP 
                    WHERE LopHP.MaHK = @mahk AND TKB.Hieuluc = 1
                `);
            const { StartDate, EndDate } = result.recordset[0];
            if (!StartDate || !EndDate) {
                return res.json([]);
            }
            res.json(calculateWeeks(StartDate, EndDate));
        } catch (err) {
            console.error(err);
            res.status(500).send('Server error');
        }
    });

    /*/ --- API: Lấy dữ liệu Thời khóa biểu (theo kiểu group Đơn vị) ---
    router.get('/tkb', async (req, res) => {
        const { startDate, endDate, groupBy = 'lop' } = req.query; 

        if (!startDate || !endDate) {
            return res.status(400).json({ msg: 'Vui lòng cung cấp ngày bắt đầu và kết thúc.' });
        }

        try {
            const pool = await poolPromise;
            
            let orderByClause = '';
            switch (groupBy) {
                case 'gv': orderByClause = 'ORDER BY Donvi.Donvi, Giaovien.Ten, Giaovien.Holot, TKB_CTE.Ngay, TKB_CTE.Tiet'; break;
                case 'hp': orderByClause = 'ORDER BY Donvi.Donvi, Hocphan.Hocphan, TKB_CTE.Ngay, TKB_CTE.Tiet'; break;
                case 'phong': orderByClause = 'ORDER BY Donvi.Donvi, Phonghoc.Tenphong, TKB_CTE.Ngay, TKB_CTE.Tiet'; break;
                default: orderByClause = 'ORDER BY Donvi.Donvi, LopHP.Tenlop, TKB_CTE.Ngay, TKB_CTE.Tiet'; break;
            }

            const tkbQuery = `
                WITH TKB_CTE AS (
                    SELECT *, SUM(TKB.Sotiet) OVER (PARTITION BY TKB.MaLHP ORDER BY TKB.Ngay, TKB.Tiet) as SoTietTichLuy
                    FROM TKB WHERE TKB.Hieuluc = 1
                )
                SELECT 
                    Hocky.MaHK, Hocky.Hocky, Donvi.Donvi, LopHP.Tenlop, LopHP.MaLHP, 
                    Hocphan.Viettat AS TenHP, Hocphan.Hocphan, Phonghoc.Tenphong, 
                    (Giaovien.Holot + ' ' + Giaovien.Ten) AS HoTenGV, 
                    TKB_CTE.Ngay, TKB_CTE.Tiet, TKB_CTE.Sotiet, TKB_CTE.Ghichu, TKB_CTE.Hieuluc,
                    LopHP.Tongsotiet, TKB_CTE.SoTietTichLuy
                FROM Hocphan 
                INNER JOIN (Giaovien INNER JOIN ((LopHP INNER JOIN Hocky ON LopHP.MaHK = Hocky.MaHK) 
                INNER JOIN TKB_CTE ON LopHP.MaLHP = TKB_CTE.MaLHP) ON Giaovien.MaGV = TKB_CTE.MaGV) ON Hocphan.MaHP = LopHP.MaHP
                INNER JOIN Donvi ON LopHP.MaDV = Donvi.MaDV
                INNER JOIN Phonghoc ON TKB_CTE.MaPH = Phonghoc.MaPH
                WHERE (TKB_CTE.Ngay BETWEEN @startDate AND @endDate)
                ${orderByClause};
            `;

            const result = await pool.request()
                .input('startDate', sql.Date, startDate)
                .input('endDate', sql.Date, endDate)
                .query(tkbQuery);

            const groupedData = result.recordset.reduce((acc, item) => {
                let donviGroup = acc.find(d => d.donvi === item.Donvi);
                if (!donviGroup) {
                    donviGroup = { donvi: item.Donvi, subGroups: [] };
                    acc.push(donviGroup);
                }

                let groupKey;
                switch(groupBy) {
                    case 'gv': groupKey = item.HoTenGV; break;
                    case 'hp': groupKey = item.Hocphan; break;
                    case 'phong': groupKey = item.Tenphong; break;
                    default: groupKey = item.Tenlop; break;
                }
                
                let subGroup = donviGroup.subGroups.find(g => g.name === groupKey);
                if (!subGroup) {
                    subGroup = { name: groupKey, schedule: [] };
                    donviGroup.subGroups.push(subGroup);
                }
                subGroup.schedule.push(item);
                return acc;
            }, []);

            res.json(groupedData);

        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    });
*/

    // --- CẬP NHẬT: API Lấy dữ liệu Thời khóa biểu ---
    router.get('/tkb', async (req, res) => {
        // CẬP NHẬT: Thêm searchTerm, bỏ groupBy
        const { startDate, endDate, searchTerm } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({ msg: 'Vui lòng cung cấp ngày bắt đầu và kết thúc.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('startDate', sql.Date, startDate);
            request.input('endDate', sql.Date, endDate);

            // CẬP NHẬT: Thêm điều kiện tìm kiếm
            let searchCondition = '';
            if (searchTerm) {
                request.input('searchTerm', sql.NVarChar, `%${searchTerm}%`);
                searchCondition = `
                    AND (
                        (Giaovien.Holot + N' ' + Giaovien.Ten) LIKE @searchTerm OR
                        Hocphan.Hocphan LIKE @searchTerm OR
                        Hocphan.Viettat LIKE @searchTerm OR
                        Phonghoc.Tenphong LIKE @searchTerm
                    )
                `;
            }

            // CẬP NHẬT: Sắp xếp cố định theo Tên lớp HP
            const orderByClause = 'ORDER BY LopHP.Tenlop, TKB_CTE.Ngay, TKB_CTE.Tiet';

            const tkbQuery = `
                WITH TKB_CTE AS (
                    SELECT *, SUM(TKB.Sotiet) OVER (PARTITION BY TKB.MaLHP ORDER BY TKB.Ngay, TKB.Tiet) as SoTietTichLuy
                    FROM TKB WHERE TKB.Hieuluc = 1
                )
                SELECT 
                    Hocky.MaHK, Hocky.Hocky, Donvi.Donvi, LopHP.Tenlop, LopHP.MaLHP, 
                    Hocphan.Viettat AS TenHP, Hocphan.Hocphan, 
                    Phonghoc.Tenphong,
                    Nhomphong.Nhomphong,
                    Phonghoc.MaLP,
                    ISNULL(Hocvi.Viettat + N' ', N'') + Giaovien.Holot + N' ' + Giaovien.Ten AS HoTenGV, 
                    TKB_CTE.Ngay, TKB_CTE.Tiet, TKB_CTE.Sotiet, TKB_CTE.Ghichu, TKB_CTE.Hieuluc,
                    LopHP.Tongsotiet, TKB_CTE.SoTietTichLuy
                FROM Hocphan 
                INNER JOIN (Giaovien INNER JOIN ((LopHP INNER JOIN Hocky ON LopHP.MaHK = Hocky.MaHK) 
                INNER JOIN TKB_CTE ON LopHP.MaLHP = TKB_CTE.MaLHP) ON Giaovien.MaGV = TKB_CTE.MaGV) ON Hocphan.MaHP = LopHP.MaHP
                INNER JOIN Donvi ON LopHP.MaDV = Donvi.MaDV
                INNER JOIN Phonghoc ON TKB_CTE.MaPH = Phonghoc.MaPH
                LEFT JOIN Hocvi ON Giaovien.MaHV = Hocvi.MaHV
                LEFT JOIN Nhomphong ON Phonghoc.MaNP = Nhomphong.MaNP
                WHERE (TKB_CTE.Ngay BETWEEN @startDate AND @endDate)
                ${searchCondition}
                ${orderByClause};
            `;

            const result = await request.query(tkbQuery);

            // CẬP NHẬT: Gom nhóm lại theo Tên lớp HP
            const groupedData = result.recordset.reduce((acc, item) => {
                let group = acc.find(g => g.name === item.Tenlop);
                if (!group) {
                    group = { name: item.Tenlop, schedule: [] };
                    acc.push(group);
                }
                group.schedule.push(item);
                return acc;
            }, []);

            res.json(groupedData);

        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    });


    // ===================================================================
    // === ĐĂNG KÝ XÉT TUYỂN TRỰC TUYẾN ===
    // ===================================================================

    // --- API: Load danh mục phục vụ form đăng ký ---
    router.get('/admission-lookups', async (req, res) => {
        try {
            const pool = await poolPromise;

            const [
                periodsRes, noiSinhRes, danTocRes, tonGiaoRes, dtcsRes,
                trinhDoRes, truongPTRes, noiCapRes, khuvucRes
            ] = await Promise.all([
                pool.request().query(`
                    SELECT MaDXT, DotXT, Ma_DXT, Ghichu, Ngayketthuc, NgayXetTuyen, NgayNhapHoc
                    FROM DotXT 
                    WHERE ISNULL(Hidden, 0) != 1 
                      AND Ngayketthuc >= CAST(GETDATE() AS DATE)
                    ORDER BY MaDXT DESC
                `),
                pool.request().query("SELECT DISTINCT Tinhthanh as TenTinh FROM Tinhthanh ORDER BY Tinhthanh"),
                pool.request().query("SELECT MaDT, Dantoc FROM Dantoc ORDER BY TT, MaDT"),
                pool.request().query("SELECT MaTG, Tongiao FROM Tongiao ORDER BY TT, MaTG"),
                pool.request().query("SELECT MaDTCS, DTCS, DiemUT FROM DTCS ORDER BY TT, MaDTCS"),
                pool.request().query("SELECT TrinhdoVH FROM db_TrinhdoVanhoa ORDER BY TrinhdoVH"),
                pool.request().query("SELECT MaTHPT, TruongTHPT, MaKV FROM TruongTHPT ORDER BY TruongTHPT"),
                pool.request().query("SELECT NoicapCMND FROM db_NoicapCMND ORDER BY NoicapCMND"),
                pool.request().query("SELECT MaKV, DiemUT FROM Khuvuc")
            ]);

            // Load ngành học và tổ hợp cho từng đợt xét tuyển
            const periodMaDXTs = periodsRes.recordset.map(p => p.MaDXT);
            let nganhHocList = [];
            let nganhToHopMapping = [];
            let toHopMonMapping = [];

            if (periodMaDXTs.length > 0) {
                const maDXTList = periodMaDXTs.map(m => `'${m}'`).join(',');
                const [nganhRes, mappingRes, toHopMonRes] = await Promise.all([
                    pool.request().query(`
                        SELECT DISTINCT n.MaNG, n.Tennganh, n.Dacdiem, n.BacDTHienthi, n.Manganh, dnt.MaDXT
                        FROM Nganhhoc n 
                        JOIN DotXTNganhhocTohopXT dnt ON n.MaNG = dnt.MaNG 
                        WHERE dnt.MaDXT IN (${maDXTList}) ORDER BY n.Tennganh
                    `),
                    pool.request().query(`
                        SELECT MaNG, MaTHXT, MaDXT FROM DotXTNganhhocTohopXT WHERE MaDXT IN (${maDXTList})
                    `),
                    pool.request().query(`
                        SELECT ttm.MaTHXT, m.MaMXT, m.MonXT 
                        FROM TohopXTMonXT ttm 
                        JOIN MonXT m ON ttm.MaMXT = m.MaMXT 
                        ORDER BY ttm.MaTHXT, ttm.TT
                    `)
                ]);
                nganhHocList = nganhRes.recordset;
                nganhToHopMapping = mappingRes.recordset;
                toHopMonMapping = toHopMonRes.recordset;
            }

            res.json({
                periods: periodsRes.recordset,
                noiSinhList: noiSinhRes.recordset.map(r => r.TenTinh),
                danTocList: danTocRes.recordset,
                tonGiaoList: tonGiaoRes.recordset,
                dtcsList: dtcsRes.recordset,
                trinhDoList: trinhDoRes.recordset.map(r => r.TrinhdoVH),
                truongPTList: truongPTRes.recordset,
                noiCapList: noiCapRes.recordset.map(r => r.NoicapCMND),
                khuvucList: khuvucRes.recordset,
                nganhHocList,
                nganhToHopMapping,
                toHopMonMapping
            });

        } catch (err) {
            console.error('Admission Lookups Error:', err);
            res.status(500).json({ error: 'Lỗi server khi tải danh mục.' });
        }
    });


    // --- API: Đăng ký xét tuyển trực tuyến ---
    router.post('/register-admission', (req, res, next) => {
        upload.any()(req, res, (err) => {
            if (err) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({ error: `Dung lượng file vượt quá giới hạn cho phép (tối đa 5MB/file). File "${err.field || ''}" quá lớn.` });
                }
                if (err.code === 'LIMIT_FILE_COUNT') {
                    return res.status(400).json({ error: 'Số lượng file vượt quá giới hạn cho phép (tối đa 10 file).' });
                }
                if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                    return res.status(400).json({ error: 'File không hợp lệ hoặc tên trường không đúng.' });
                }
                return res.status(400).json({ error: `Lỗi tải file: ${err.message}` });
            }
            next();
        });
    }, async (req, res) => {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);

        try {
            // Parse JSON data từ FormData
            const applicantData = JSON.parse(req.body.applicantData);
            const aspirations = JSON.parse(req.body.aspirations || '[]');
            const files = req.files || [];

            // Validation cơ bản
            if (!applicantData.Holot || !applicantData.Ten || !applicantData.Ngaysinh || !applicantData.SoCMND || !applicantData.Email) {
                return res.status(400).json({ error: 'Thiếu thông tin bắt buộc (Họ tên, Ngày sinh, CCCD, Email).' });
            }
            if (!applicantData.MaDXT) {
                return res.status(400).json({ error: 'Chưa chọn Đợt xét tuyển.' });
            }
            if (!aspirations.length || !aspirations[0].MaNG) {
                return res.status(400).json({ error: 'Chưa chọn Nguyện vọng xét tuyển.' });
            }

            // Kiểm tra trùng CCCD
            const checkCCCD = await pool.request()
                .input('SoCMND', sql.NVarChar, applicantData.SoCMND)
                .input('MaDXT', sql.NVarChar, applicantData.MaDXT)
                .query('SELECT COUNT(*) as cnt FROM ThisinhXT WHERE SoCMND = @SoCMND AND MaDXT = @MaDXT');
            if (checkCCCD.recordset[0].cnt > 0) {
                return res.status(409).json({ error: 'Số CCCD này đã đăng ký trong đợt xét tuyển này. Vui lòng liên hệ Ban thư ký tuyển sinh.' });
            }

            await transaction.begin();

            // --- 1. Sinh mã MaTSXT và Maso (tái sử dụng logic từ admissions.js) ---
            const checkCounterReq = new sql.Request(transaction);
            checkCounterReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
            const counterRes = await checkCounterReq.query("SELECT COUNT(*) as count FROM DB_DotXTCounters WHERE MaDXT = @MaDXT");
            if (counterRes.recordset[0].count === 0) {
                const initCounterReq = new sql.Request(transaction);
                initCounterReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
                await initCounterReq.query("INSERT INTO DB_DotXTCounters (MaDXT, SoCuoi) VALUES (@MaDXT, 0)");
            }

            const syncCounterReq = new sql.Request(transaction);
            syncCounterReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
            const maxSoCuoiRes = await syncCounterReq.query(`
                SELECT MAX(CAST(RIGHT(MaTSXT, 4) AS INT)) as maxSo 
                FROM ThisinhXT 
                WHERE MaDXT = @MaDXT
            `);
            const maxSoThucTe = maxSoCuoiRes.recordset[0].maxSo || 0;
            if (maxSoThucTe > 0) {
                const updateCounterReq = new sql.Request(transaction);
                updateCounterReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
                updateCounterReq.input('maxSoThucTe', sql.Int, maxSoThucTe);
                await updateCounterReq.query(`
                    UPDATE DB_DotXTCounters 
                    SET SoCuoi = @maxSoThucTe 
                    WHERE MaDXT = @MaDXT AND SoCuoi < @maxSoThucTe
                `);
            }

            const getNextNumReq = new sql.Request(transaction);
            getNextNumReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
            const nextNumRes = await getNextNumReq.query(`UPDATE DB_DotXTCounters SET SoCuoi = SoCuoi + 1 OUTPUT inserted.SoCuoi WHERE MaDXT = @MaDXT;`);
            const soMoi = nextNumRes.recordset[0].SoCuoi;

            const soMoiDaDinhDang = String(soMoi).padStart(4, '0');
            const soMoiDaDinhDangMaso = String(soMoi).padStart(3, '0');

            const getPrefixReq = new sql.Request(transaction);
            getPrefixReq.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
            const prefixRes = await getPrefixReq.query("SELECT Ma_DXT FROM DotXT WHERE MaDXT = @MaDXT");
            if (prefixRes.recordset.length === 0) throw new Error("Không tìm thấy Mã_DXT cho Đợt tuyển sinh này.");
            const maPrefix = prefixRes.recordset[0].Ma_DXT;
            const newMaTSXT = applicantData.MaDXT + soMoiDaDinhDang;
            const newMaso = maPrefix + soMoiDaDinhDangMaso;

            // --- 2. INSERT ThisinhXT ---
            const requestTS = new sql.Request(transaction);
            requestTS.input('MaTSXT', sql.NVarChar, newMaTSXT);
            requestTS.input('Maso', sql.NVarChar, newMaso);
            requestTS.input('MaDXT', sql.NVarChar, applicantData.MaDXT);
            requestTS.input('Holot', sql.NVarChar, applicantData.Holot);
            requestTS.input('Ten', sql.NVarChar, applicantData.Ten);
            requestTS.input('Gioitinh', sql.Bit, applicantData.Gioitinh);
            requestTS.input('Ngaysinh', sql.Date, applicantData.Ngaysinh || null);
            requestTS.input('Noisinh', sql.NVarChar, applicantData.Noisinh);
            requestTS.input('MaDT', sql.NVarChar, applicantData.MaDT);
            requestTS.input('MaTG', sql.NVarChar, applicantData.MaTG);
            requestTS.input('MaDTCS', sql.NVarChar, applicantData.MaDTCS);
            requestTS.input('Dienthoai', sql.NVarChar, applicantData.Dienthoai);
            requestTS.input('Email', sql.NVarChar, applicantData.Email);
            requestTS.input('Diachi', sql.NVarChar, applicantData.Diachi);
            requestTS.input('Hokhau', sql.NVarChar, applicantData.Hokhau);
            requestTS.input('Fld01', sql.NVarChar, applicantData.Fld01);
            requestTS.input('NamTN', sql.Int, applicantData.NamTN || null);
            requestTS.input('MaTHPT', sql.NVarChar, applicantData.MaTHPT);
            requestTS.input('MaKV', sql.NVarChar, applicantData.MaKV);
            requestTS.input('SoCMND', sql.NVarChar, applicantData.SoCMND);
            requestTS.input('NgaycapCMND', sql.Date, applicantData.NgaycapCMND || null);
            requestTS.input('NoicapCMND', sql.NVarChar, applicantData.NoicapCMND || null);
            requestTS.input('Ghichu', sql.NVarChar, applicantData.Ghichu);

            await requestTS.query(`
                INSERT INTO ThisinhXT (MaTSXT, Maso, MaDXT, Holot, Ten, Gioitinh, Ngaysinh, Noisinh, MaDT, MaTG, MaDTCS, Dienthoai, Email, Diachi, Hokhau, Fld01, NamTN, MaTHPT, MaKV, SoCMND, NgaycapCMND, NoicapCMND, Ghichu) 
                VALUES (@MaTSXT, @Maso, @MaDXT, @Holot, @Ten, @Gioitinh, @Ngaysinh, @Noisinh, @MaDT, @MaTG, @MaDTCS, @Dienthoai, @Email, @Diachi, @Hokhau, @Fld01, @NamTN, @MaTHPT, @MaKV, @SoCMND, @NgaycapCMND, @NoicapCMND, @Ghichu)
            `);

            // --- 3. INSERT db_ThisinhXTnopHoso (NopOnline = 1) ---
            const requestHS = new sql.Request(transaction);
            requestHS.input('MaTSXT', sql.NVarChar, newMaTSXT);
            requestHS.input('hs1', sql.Bit, applicantData.hs1 ?? true);
            requestHS.input('hs2', sql.Bit, applicantData.hs2 ?? false);
            requestHS.input('hs3', sql.Bit, false); // hs3 loại bỏ khỏi form online
            requestHS.input('hs4', sql.Bit, applicantData.hs4 ?? false);
            requestHS.input('hs5', sql.Bit, applicantData.hs5 ?? false);
            requestHS.input('hs6', sql.Bit, applicantData.hs6 ?? false);
            requestHS.input('hs7', sql.Bit, applicantData.hs7 ?? false);
            requestHS.input('hs8', sql.Bit, applicantData.hs8 ?? false);
            requestHS.input('hs9', sql.Bit, applicantData.hs9 ?? false);
            requestHS.input('hs11', sql.Bit, applicantData.hs11 ?? false);
            requestHS.input('hs12', sql.Bit, applicantData.hs12 ?? false);
            requestHS.input('hs13', sql.NVarChar, applicantData.hs13 || null);
            requestHS.input('hs14', sql.Bit, applicantData.hs14 ?? false);
            requestHS.input('hs15', sql.Bit, applicantData.hs15 ?? false);
            requestHS.input('hs16', sql.Bit, applicantData.hs16 ?? false);
            requestHS.input('NopOnline', sql.Bit, true);
            requestHS.input('SoDT', sql.NVarChar, applicantData.SoDT || null);
            requestHS.input('NguoiNhan', sql.NVarChar, 'Nộp Online');
            requestHS.input('NgayNhan', sql.DateTime, moment().tz('Asia/Ho_Chi_Minh').toDate());

            await requestHS.query(`
                INSERT INTO db_ThisinhXTnopHoso (MaTSXT, hs1, hs2, hs3, hs4, hs5, hs6, hs7, hs8, hs9, hs11, hs12, hs13, hs14, hs15, hs16, NopOnline, SoDT, NguoiNhan, NgayNhan)
                VALUES (@MaTSXT, @hs1, @hs2, @hs3, @hs4, @hs5, @hs6, @hs7, @hs8, @hs9, @hs11, @hs12, @hs13, @hs14, @hs15, @hs16, @NopOnline, @SoDT, @NguoiNhan, @NgayNhan)
            `);

            // --- 4. INSERT Nguyện vọng ---
            if (aspirations && aspirations.length > 0) {
                for (const aspiration of aspirations) {
                    if (!aspiration.MaNG) continue;
                    const insertAspReq = new sql.Request(transaction);
                    insertAspReq.input('MaTSXT', sql.NVarChar, newMaTSXT);
                    insertAspReq.input('MaNVXT', sql.Int, aspiration.MaNVXT);
                    insertAspReq.input('MaNG', sql.NVarChar, aspiration.MaNG);
                    insertAspReq.input('MaTHXT', sql.NVarChar, aspiration.MaTHXT || '003');
                    insertAspReq.input('MaTCXT', sql.NVarChar, aspiration.MaTCXT || null);
                    insertAspReq.input('TongDXT', sql.Real, 0);
                    insertAspReq.input('DTBXT', sql.Real, 0);
                    await insertAspReq.query(`
                        INSERT INTO ThisinhXTNguyenvongXT (MaTSXT, MaNVXT, MaNG, MaTHXT, MaTCXT, TongDXT, DTBXT) 
                        VALUES (@MaTSXT, @MaNVXT, @MaNG, @MaTHXT, @MaTCXT, @TongDXT, @DTBXT)
                    `);
                }
            }

            await transaction.commit();

            // --- 5. Google Drive (sau commit, ngoài transaction) ---
            // Lấy thông tin đợt XT để build tên folder cha
            const dotXTInfoRes = await pool.request()
                .input('MaDXT_folder', sql.NVarChar, applicantData.MaDXT)
                .query('SELECT Ma_DXT, DotXT FROM DotXT WHERE MaDXT = @MaDXT_folder');
            const dotXTInfo = dotXTInfoRes.recordset[0] || {};
            const parentFolderName = `${dotXTInfo.Ma_DXT || ''}-${dotXTInfo.DotXT || ''}`;

            let linkHoso = null;
            if (files.length > 0) {
                try {
                    linkHoso = await uploadApplicantFiles(files, newMaso, parentFolderName);
                    if (linkHoso) {
                        await pool.request()
                            .input('MaTSXT', sql.NVarChar, newMaTSXT)
                            .input('LinkHoso', sql.NVarChar, linkHoso)
                            .query('UPDATE db_ThisinhXTnopHoso SET LinkHoso = @LinkHoso WHERE MaTSXT = @MaTSXT');
                    }
                } catch (driveErr) {
                    console.error('[Register] Google Drive upload failed (non-critical):', driveErr.message);
                }
            }

            // --- 6. Load thông tin đợt XT để trả về cho FE vẽ PDF ---
            const periodInfoRes = await pool.request()
                .input('MaDXT', sql.NVarChar, applicantData.MaDXT)
                .query('SELECT DotXT, Ghichu, NgayXetTuyen, NgayNhapHoc FROM DotXT WHERE MaDXT = @MaDXT');

            res.status(201).json({
                message: 'Đăng ký xét tuyển thành công!',
                Maso: newMaso,
                MaTSXT: newMaTSXT,
                LinkHoso: linkHoso,
                applicantInfo: {
                    ...applicantData,
                    MaTSXT: newMaTSXT,
                    Maso: newMaso
                },
                periodInfo: periodInfoRes.recordset[0] || {}
            });

        } catch (err) {
            if (transaction._aborted === false) {
                try { await transaction.rollback(); } catch (rbErr) { /* ignore */ }
            }
            console.error('Register Admission Error:', err);
            const statusCode = err.message?.includes('CCCD') ? 409 : 500;
            res.status(statusCode).json({ error: err.message || 'Lỗi server khi đăng ký.' });
        }
    });


    // --- API: Gửi email xác nhận (kèm PDF) ---
    router.post('/send-receipt', async (req, res) => {
        try {
            const { email, pdfBase64, maso, namXetTuyen, applicantInfo } = req.body;

            if (!email || !pdfBase64) {
                return res.status(400).json({ error: 'Thiếu email hoặc file PDF.' });
            }

            const smtpEmail = process.env.SMTP_EMAIL || '';
            const smtpPassword = process.env.SMTP_PASSWORD || '';

            if (!smtpEmail || !smtpPassword) {
                return res.status(500).json({ error: 'Chưa cấu hình SMTP server.' });
            }

            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 587,
                secure: false,
                auth: { user: smtpEmail, pass: smtpPassword },
                tls: { rejectUnauthorized: false }
            });

            // Tách phần header base64 nếu có (data:application/pdf;base64,....)
            const base64Data = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;

            // Build thông tin thí sinh cho email body
            const info = applicantInfo || {};
            const hoTen = `${info.Holot || ''} ${info.Ten || ''}`.trim();
            const addInfoParam = encodeURIComponent(`${maso}-${hoTen}-LPXT`);
            const qrLink = `https://api.vietqr.io/image/970436-1023082986-UDfMaKR.jpg?accountName=TRUONG%20CD%20NGHE%20VIET%20NAM%20HAN%20QUOC%20CA%20MAU&amount=30000&addInfo=${addInfoParam}`;
            const trackLink = `https://camauvkc.edu.vn/thisinh?maso=${maso}`;
            const tsLink = `https://camauvkc.edu.vn/tuyensinh`;

            // Build nguyện vọng HTML
            let nguyenVongHtml = '';
            if (info.NganhHoc && info.NganhHoc.length > 0) {
                nguyenVongHtml = info.NganhHoc.map(nv =>
                    `<tr><td style="padding:4px 8px;border:1px solid #ddd;text-align:center;">NV${nv.NV}</td><td style="padding:4px 8px;border:1px solid #ddd;">${nv.Tennganh}</td><td style="padding:4px 8px;border:1px solid #ddd;">${nv.BacDT}</td></tr>`
                ).join('');
            }

            const mailOptions = {
                from: `"QLĐT-App (no-reply)" <${smtpEmail}>`,
                to: email,
                cc: 'tuyensinh@camauvkc.edu.vn',
                subject: `Đăng ký xét tuyển năm ${namXetTuyen || new Date().getFullYear()} - Mã số: ${maso}`,
                html: `
                    <div style="font-family: 'Times New Roman', serif; max-width: 700px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; line-height: 1.6;">
                        <p><strong>Ban thư ký tuyển sinh Trường Cao đẳng nghề Việt Nam - Hàn Quốc Cà Mau</strong>, tiếp nhận hồ sơ:</p>

                        <p><strong>1. Thông tin thí sinh:</strong></p>
                        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:14px;">
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;width:35%;background:#f8f8f8;"><strong>Mã số</strong></td><td style="padding:4px 8px;border:1px solid #ddd;color:#2563eb;font-weight:bold;">${maso}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Đợt xét tuyển</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.DotXT || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Họ và tên</strong></td><td style="padding:4px 8px;border:1px solid #ddd;font-weight:bold;">${hoTen}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Giới tính</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Gioitinh || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Ngày sinh</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Ngaysinh || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Số CCCD</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.SoCMND || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Điện thoại</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Dienthoai || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Email</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Email || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Địa chỉ</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Diachi || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Hộ khẩu</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.Hokhau || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Trường PT</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.TruongPT || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Năm TN</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.NamTN || ''}</td></tr>
                            <tr><td style="padding:4px 8px;border:1px solid #ddd;background:#f8f8f8;"><strong>Hồ sơ đính kèm</strong></td><td style="padding:4px 8px;border:1px solid #ddd;">${info.HoSo ? info.HoSo + ' file' : 'Không có'}</td></tr>
                        </table>

                        ${nguyenVongHtml ? `
                        <p><strong>Nguyện vọng đăng ký:</strong></p>
                        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
                            <tr><th style="padding:4px 8px;border:1px solid #ddd;background:#e8e8e8;">NV</th><th style="padding:4px 8px;border:1px solid #ddd;background:#e8e8e8;">Ngành học</th><th style="padding:4px 8px;border:1px solid #ddd;background:#e8e8e8;">Trình độ</th></tr>
                            ${nguyenVongHtml}
                        </table>` : ''}

                        <hr style="border:none;border-top:1px solid #ccc;margin:16px 0;">

                        <p><strong>2. Thí sinh nộp tiền lệ phí xét tuyển:</strong></p>
                        <p style="margin-left:16px;"><a href="${qrLink}" style="color:#2563eb;text-decoration:underline;" target="_blank">👉 Nhấn vào đây để xem mã QR thanh toán</a></p>

                        <p><strong>3. Theo dõi thông tin xét tuyển:</strong></p>
                        <p style="margin-left:16px;"><a href="${trackLink}" style="color:#2563eb;text-decoration:underline;" target="_blank">👉 ${trackLink}</a></p>

                        <p><strong>4. Thông báo và quy chế tuyển sinh:</strong></p>
                        <p style="margin-left:16px;"><a href="${tsLink}" style="color:#2563eb;text-decoration:underline;" target="_blank">👉 ${tsLink}</a></p>

                        <hr style="border:none;border-top:1px solid #ccc;margin:16px 0;">
                        <p><strong>Chú ý:</strong></p>
                        <ul style="font-size:13px;color:#555;">
                            <li>Thí sinh cần chỉnh sửa thông tin, thay đổi nguyện vọng hoặc bổ sung hồ sơ… đề nghị liên hệ Ban thư ký tuyển sinh, Điện thoại: (02903) 592.101 - 592.102 (trong giờ hành chính).</li>
                            <li>Thí sinh tuyệt đối không tiếp tục đăng ký trực tuyến thêm lần nữa (vì sẽ trùng thông tin trên hệ thống).</li>
                        </ul>
                        <hr style="border:none;border-top:1px solid #ccccccff;margin:15px 0;">
                        <p style="font-style:italic;color:#00ff;">Ban thư ký tuyển sinh ${namXetTuyen || new Date().getFullYear()}</p>
                    </div>
                `,
                attachments: [
                    {
                        filename: `PhieuDangKyDuTuyen_${maso || 'Unknown'}.pdf`,
                        content: Buffer.from(base64Data, 'base64'),
                        contentType: 'application/pdf'
                    }
                ]
            };

            await transporter.sendMail(mailOptions);

            // --- Upload PDF (hs1) lên Google Drive ---
            try {
                const pdfBuffer = Buffer.from(base64Data, 'base64');
                const pdfFileName = `PhieuDangKyDuTuyen_${maso || 'Unknown'}.pdf`;

                // Lấy thông tin đợt XT từ MaTSXT để build tên folder cha
                const pool = await poolPromise;
                const dotXTForPdfRes = await pool.request()
                    .input('Maso_pdf', sql.NVarChar, maso)
                    .query(`SELECT dxt.Ma_DXT, dxt.DotXT FROM ThisinhXT ts JOIN DotXT dxt ON ts.MaDXT = dxt.MaDXT WHERE ts.Maso = @Maso_pdf`);
                const dotXTForPdf = dotXTForPdfRes.recordset[0] || {};
                const pdfParentFolderName = `${dotXTForPdf.Ma_DXT || ''}-${dotXTForPdf.DotXT || ''}`;

                const pdfFile = {
                    fieldname: 'hs1',
                    originalname: pdfFileName,
                    buffer: pdfBuffer,
                    mimetype: 'application/pdf'
                };
                await uploadApplicantFiles([pdfFile], maso, pdfParentFolderName);
                console.log(`[SendReceipt] PDF "${pdfFileName}" uploaded to Drive.`);
            } catch (driveErr) {
                console.warn('[SendReceipt] PDF upload to Drive failed (non-critical):', driveErr.message);
            }

            res.json({ message: 'Email đã được gửi thành công!' });

        } catch (err) {
            console.error('Send Receipt Email Error:', err);
            res.status(500).json({ error: 'Lỗi khi gửi email: ' + err.message });
        }
    });


    return router;
};
