/*
 * Đường dẫn file: D:\QLDT-app\server\routes\class-management.js
 * Cập nhật: 18/03/2026
 * Tóm tắt những nội dung cập nhật:
 * - Bổ sung API /update-details - dùng cho form Thông tin chi tiết
 * - Bổ sung gửi email khi reset mật khẩu sinh viên
 * - Bổ sung API: graduation, learning-process, rewards (CRUD), disciplines (CRUD)
 * - Bổ sung Lop.Lock vào /classes và /class-data
 * - Bổ sung ChucvuSV vào /lookups
 * - Fix FK constraint khi POST rewards/disciplines (MaHK, MaHTKT/MaHTKL không bắt buộc)
 * - Bổ sung API: leave-study (Xử lý thôi học)
 */
const express = require('express');
const sql = require('mssql');
const moment = require('moment-timezone');
const nodemailer = require('nodemailer');

module.exports = function (poolPromise, writeLog) {
    const router = express.Router();


    // API để lấy dữ liệu cho Giấy xác nhận Vay Vốn
    router.get('/student-loan-data/:maSV', async (req, res) => {
        const { maSV } = req.params;
        if (!maSV) {
            return res.status(400).json({ message: "Thiếu Mã sinh viên (maSV)." });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaSV', sql.NVarChar, maSV);

            const query = `
                SELECT
                    sv.Holot, sv.Ten, sv.Ngaysinh, sv.Gioitinh, sv.SoCMND, sv.NgaycapCMND, sv.NoicapCMND, sv.Maso,
                    l.Tenlop, l.Khoahoc,
                    n.Dacdiem, n.BacDTHienthi,
                    (SELECT MIN(hk_inner.Ngaybatdau) FROM Hocky hk_inner JOIN CTDTLop ctdt_inner ON hk_inner.MaHK = ctdt_inner.MaHK WHERE ctdt_inner.MaL = sv.MaL) as NgayNhapHoc,
                    (SELECT MAX(hk_inner.Ngayketthuc) FROM Hocky hk_inner JOIN CTDTLop ctdt_inner ON hk_inner.MaHK = ctdt_inner.MaHK WHERE ctdt_inner.MaL = sv.MaL) as NgayRaTruong,
                    hp.AvgHocphiThang
                FROM Sinhvien sv
                LEFT JOIN Lop l ON sv.MaL = l.MaL
                LEFT JOIN Nganhhoc n ON l.MaNG = n.MaNG
                OUTER APPLY (
                    SELECT CAST(AVG(CAST(hplh.HocphiThang AS FLOAT)) AS INT) as AvgHocphiThang
                    FROM db_HocphiLopHocky hplh
                    WHERE hplh.MaL = sv.MaL
                ) as hp
                WHERE sv.MaSV = @MaSV;
            `;

            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ message: "Không tìm thấy sinh viên." });
            }

            res.json(result.recordset[0]);

        } catch (err) {
            console.error("Get Student Loan Data Error:", err);
            res.status(500).json({ message: "Lỗi server khi lấy dữ liệu vay vốn." });
        }
    });

    // API để lấy dữ liệu cho Giấy xác nhận sinh viên
    router.get('/student-confirmation-data/:maSV', async (req, res) => {
        const { maSV } = req.params;
        if (!maSV) {
            return res.status(400).json({ message: "Thiếu Mã sinh viên (maSV)." });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaSV', sql.NVarChar, maSV);

            const query = `
                SELECT
                    sv.MaSV, sv.Holot, sv.Ten, sv.Gioitinh, sv.Ngaysinh, sv.Noisinh, sv.Diachi, sv.Maso, sv.MaL,
                    l.Tenlop, l.Khoahoc,
                    n.Dacdiem, n.BacDTHienthi,
                    (
                        SELECT DATEADD(day, 30, MAX(hk.Ngayketthuc))
                        FROM CTDTLop ctdt
                        JOIN Hocky hk ON ctdt.MaHK = hk.MaHK
                        WHERE ctdt.MaL = sv.MaL
                    ) as NgayTotNghiepDuKien
                FROM Sinhvien sv
                LEFT JOIN Lop l ON sv.MaL = l.MaL
                LEFT JOIN Nganhhoc n ON l.MaNG = n.MaNG
                WHERE sv.MaSV = @MaSV;
            `;

            const result = await request.query(query);

            if (result.recordset.length === 0) {
                return res.status(404).json({ message: "Không tìm thấy sinh viên." });
            }

            res.json(result.recordset[0]);

        } catch (err) {
            console.error("Get Student Confirmation Data Error:", err);
            res.status(500).json({ message: "Lỗi server khi lấy dữ liệu giấy xác nhận." });
        }
    });


    // API Lấy danh sách Khóa học
    router.get('/courses', async (req, res) => {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT DISTINCT SUBSTRING(MaL, 2, 2) as CourseYear 
                FROM Lop 
                WHERE MaL LIKE 'C[0-9][0-9]%'
                ORDER BY CourseYear DESC
            `);
            const courses = result.recordset.map(item => ({
                value: item.CourseYear,
                label: `Khóa 20${item.CourseYear}`
            }));
            res.json(courses);
        } catch (err) {
            console.error("Get Courses Error:", err);
            res.status(500).json({ message: "Lỗi server khi lấy danh sách khóa học." });
        }
    });

    // API: Lấy danh sách Lớp SH theo Khóa
    router.get('/classes', async (req, res) => {
        const { courseYear } = req.query;
        if (!courseYear) {
            return res.status(400).json({ message: "Thiếu thông tin năm của khóa học." });
        }
        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('Pattern', sql.NVarChar, `C${courseYear}%`);
            const result = await request.query(`
                SELECT MaL, Tenlop, ISNULL([Lock], 0) AS Lock 
                FROM Lop 
                WHERE MaL LIKE @Pattern 
                ORDER BY Tenlop ASC
            `);
            res.json(result.recordset);
        } catch (err) {
            console.error("Get Classes Error:", err);
            res.status(500).json({ message: "Lỗi server khi lấy danh sách lớp." });
        }
    });

    // API: Lấy danh sách sinh viên và thông tin chi tiết của lớp
    router.get('/class-data', async (req, res) => {
        const { maL } = req.query;
        if (!maL) {
            return res.status(400).json({ message: "Thiếu Mã lớp (maL)." });
        }
        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaL', sql.NVarChar, maL);

            const studentQuery = `
                SELECT 
                    sv.MaSV, sv.Maso, sv.Holot, sv.Ten, sv.Gioitinh, sv.Ngaysinh, sv.Noisinh,
                    dt.Dantoc, dtcs.DTCS, sv.Dienthoai, sv.TrinhdoVH, sv.Diachi, sv.Hokhau,
                    kv.Khuvuc, tg.Tongiao, sv.SoCMND, sv.NgaycapCMND, sv.NoicapCMND,
                    sv.Miengiam,
                    sv.MaCVSV, cvsv.ChucvuSV,
                    sv.HotenBo, sv.NghenghiepBo, sv.GhichuBo, sv.HotenMe, sv.NghenghiepMe, sv.GhichuMe,
                    sv.Hinhthuctamtru, sv.Diachitamtru, sv.Chunhatamtru, sv.Dienthoaitamtru,
                    sv.Noilamviec, sv.Ghichu, sv.Tinhtrang,
                    sv.MaDT, sv.MaDTCS, sv.MaKV, sv.MaTG,
                    sv.Matkhau, sv.Email,
                    -- BỔ SUNG: Các cột từ view web_SinhvienTinhtrang
                    stt.Quyetdinh, stt.Ngaybatdau, stt.Ngayketthuc, stt.Quyetdinhhoctiep, stt.Lydo
                FROM Sinhvien sv
                LEFT JOIN Dantoc dt ON sv.MaDT = dt.MaDT
                LEFT JOIN DTCS dtcs ON sv.MaDTCS = dtcs.MaDTCS
                LEFT JOIN Khuvuc kv ON sv.MaKV = kv.MaKV
                LEFT JOIN Tongiao tg ON sv.MaTG = tg.MaTG
                LEFT JOIN ChucvuSV cvsv ON sv.MaCVSV = cvsv.MaCVSV
                LEFT JOIN web_SinhvienTinhtrang stt ON sv.MaSV = stt.MaSV -- BỔ SUNG: Join với view
                WHERE sv.MaL = @MaL
                ORDER BY sv.Tinhtrang, sv.Ten, sv.Holot, sv.Ngaysinh;
            `;

            const classDetailsQuery = `
                SELECT 
                    n.Dacdiem, n.BacDTHienThi, n.SoHK, l.Khoahoc,
                    gv.Holot + ' ' + gv.Ten as CVHT,
                    ISNULL(l.[Lock], 0) AS Lock
                FROM Lop l
                LEFT JOIN Nganhhoc n ON l.MaNG = n.MaNG
                LEFT JOIN Giaovien gv ON l.MaGV = gv.MaGV
                WHERE l.MaL = @MaL;
            `;

            const statsQuery = `
                SELECT Tinhtrang, COUNT(*) as SoLuong
                FROM Sinhvien
                WHERE MaL = @MaL
                GROUP BY Tinhtrang;
            `;

            const [studentsResult, classDetailsResult, statsResult] = await Promise.all([
                request.query(studentQuery),
                request.query(classDetailsQuery),
                request.query(statsQuery)
            ]);

            res.json({
                students: studentsResult.recordset,
                details: classDetailsResult.recordset[0] || {},
                stats: statsResult.recordset
            });

        } catch (err) {
            console.error("Get Class Data Error:", err);
            res.status(500).json({ message: "Lỗi server khi lấy dữ liệu lớp." });
        }
    });


    // API Reset mật khẩu sinh viên
    router.put('/students/:maSV/reset-password', async (req, res) => {
        const { maSV } = req.params;
        const { isAdmin, isHssv } = req.user;

        if (!isAdmin && !isHssv) {
            return res.status(403).json({ message: 'Không có quyền thực hiện chức năng này.' });
        }

        if (!maSV) {
            return res.status(400).json({ message: "Thiếu Mã sinh viên." });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaSV', sql.NVarChar, maSV);

            const studentResult = await request.query('SELECT Ngaysinh, Maso, Email, Holot, Ten FROM Sinhvien WHERE MaSV = @MaSV');
            if (studentResult.recordset.length === 0) {
                return res.status(404).json({ message: "Không tìm thấy sinh viên." });
            }
            const student = studentResult.recordset[0];
            const newPassword = moment(student.Ngaysinh).format('DDMMYYYY');

            const updateRequest = new sql.Request(pool);
            updateRequest.input('MaSV', sql.NVarChar, maSV);
            updateRequest.input('NewPassword', sql.NVarChar, newPassword);
            await updateRequest.query('UPDATE Sinhvien SET Matkhau = @NewPassword WHERE MaSV = @MaSV');

            // Gửi email thông báo nếu sinh viên có email hợp lệ
            let emailSent = false;
            const studentEmail = (student.Email || '').trim();
            if (studentEmail && studentEmail.includes('@')) {
                try {
                    // SMTP qua Google Workspace / Gmail (App Password)
                    const smtpEmail = process.env.SMTP_EMAIL || '';
                    const transporter = nodemailer.createTransport({
                        host: 'smtp.gmail.com',
                        port: 587,
                        secure: false,
                        auth: { user: smtpEmail, pass: process.env.SMTP_PASSWORD },
                        tls: { rejectUnauthorized: false }
                    });

                    await transporter.sendMail({
                        from: `"Hệ thống QLĐT" <${smtpEmail}>`,
                        to: studentEmail,
                        subject: `Reset mật khẩu - Mật khẩu đã được reset thành: ${newPassword}`,
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                                <h2 style="color: #1a73e8;">Reset mật khẩu</h2>
                                <p>Mật khẩu của sinh viên: <b>${student.Maso}</b> đã được reset thành: <b>${newPassword}</b></p>
                                <p>Sinh viên cần đăng nhập vào hệ thống và thay đổi mật khẩu mới để bảo mật tài khoản.</p>
                                <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 15px 0;">
                                <p style="font-size: 13px; color: #555;"><b>Phòng công tác Học sinh - sinh viên</b>, ĐT: (02903) 592.102</p>
                            </div>
                        `
                    });
                    emailSent = true;
                } catch (mailErr) {
                    console.error('Lỗi gửi email reset MK SV:', mailErr);
                    // Vẫn tiếp tục, không ảnh hưởng đến reset
                }
            }

            const emailNote = emailSent ? ` (Đã gửi email đến ${studentEmail})` : '';
            res.json({ message: `Mật khẩu đã được reset thành ${newPassword}!${emailNote}` });

        } catch (err) {
            console.error("Reset Password API Error:", err);
            res.status(500).json({ message: "Lỗi server khi reset mật khẩu." });
        }
    });

    // API mới để lấy dữ liệu cho các combobox/dropdown
    router.get('/lookups', async (req, res) => {
        try {
            const pool = await poolPromise;
            const [
                danTocRes,
                dtcsRes,
                khuVucRes,
                tonGiaoRes,
                hinhThucTTRes,
                tinhThanhRes,
                noiCapCCCDRes,
                trinhDoVHRes,
                hocKyRes,
                hinhThucKTRes,
                hinhThucKLRes,
                chucVuSVRes,
            ] = await Promise.all([
                pool.request().query('SELECT MaDT, Dantoc FROM Dantoc ORDER BY TT'),
                pool.request().query('SELECT MaDTCS, DTCS FROM DTCS ORDER BY TT'),
                pool.request().query('SELECT MaKV, Khuvuc FROM Khuvuc ORDER BY TT'),
                pool.request().query('SELECT MaTG, Tongiao FROM Tongiao ORDER BY TT'),
                pool.request().query('SELECT HinhthucTT FROM HinhthucTT ORDER BY HinhthucTT'),
                pool.request().query('SELECT Tinhthanh FROM Tinhthanh ORDER BY Tinhthanh'),
                pool.request().query('SELECT NoicapCMND FROM db_NoicapCMND ORDER BY NoicapCMND'),
                pool.request().query('SELECT TrinhdoVH FROM db_TrinhdoVanhoa ORDER BY TrinhdoVH'),
                pool.request().query('SELECT MaHK, Hocky FROM Hocky ORDER BY MaHK'),
                pool.request().query('SELECT MaHTKT, HinhthucKT FROM HinhthucKT ORDER BY TT'),
                pool.request().query('SELECT MaHTKL, HinhthucKL FROM HinhthucKL ORDER BY TT'),
                pool.request().query('SELECT MaCVSV, ChucvuSV FROM ChucvuSV ORDER BY TT'),
            ]);

            res.json({
                danToc: danTocRes.recordset,
                doiTuongChinhSach: dtcsRes.recordset,
                khuVuc: khuVucRes.recordset,
                tonGiao: tonGiaoRes.recordset,
                hinhThucTamTru: hinhThucTTRes.recordset.map(item => item.HinhthucTT),
                tinhThanh: tinhThanhRes.recordset.map(item => item.Tinhthanh),
                noiCapCCCD: noiCapCCCDRes.recordset.map(item => item.NoicapCMND),
                trinhDoVanHoa: trinhDoVHRes.recordset.map(item => item.TrinhdoVH),
                hocKy: hocKyRes.recordset,
                hinhThucKhenThuong: hinhThucKTRes.recordset,
                hinhThucKyLuat: hinhThucKLRes.recordset,
                chucVuSV: chucVuSVRes.recordset,
            });
        } catch (err) {
            console.error('SQL error', err);
            res.status(500).send({ message: 'Lỗi khi truy vấn dữ liệu', error: err.message });
        }
    });

    // ===== API: Thông tin tốt nghiệp (View web_SinhvienTN + QuyetdinhTN) =====
    router.get('/student-details/:maSV/graduation', async (req, res) => {
        const { maSV } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query(`
                    SELECT tn.XeploaiTN, tn.XeploaiRL, tn.Sovaoso, tn.Sohieu,
                           qd.So AS QuyetdinhSo, qd.Ngayky AS QuyetdinhNgayky
                    FROM Sinhvien sv
                    LEFT JOIN web_SinhvienTN tn ON sv.MaSV = tn.MaSV
                    LEFT JOIN QuyetdinhTN qd ON sv.MaQDTN = qd.MaQDTN
                    WHERE sv.MaSV = @MaSV AND sv.Tinhtrang = 3
                `);
            if (result.recordset.length === 0) {
                return res.json(null);
            }
            res.json(result.recordset[0]);
        } catch (err) {
            console.error("Graduation API Error:", err);
            res.status(500).json({ message: 'Lỗi server khi lấy thông tin tốt nghiệp.' });
        }
    });

    // ===== API: Quá trình học tập (QTHoctap) - Chỉ đọc =====
    router.get('/student-details/:maSV/learning-process', async (req, res) => {
        const { maSV } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query(`
                    SELECT Thoigian, Noidung, Ghichu
                    FROM QTHoctap
                    WHERE MaSV = @MaSV
                    ORDER BY Thoigian ASC
                `);
            res.json(result.recordset);
        } catch (err) {
            console.error("Learning Process API Error:", err);
            res.status(500).json({ message: 'Lỗi server khi lấy quá trình học tập.' });
        }
    });

    // ===== API: Khen thưởng (QTKhenthuong) - CRUD =====
    // GET: Lấy danh sách khen thưởng
    router.get('/student-details/:maSV/rewards', async (req, res) => {
        const { maSV } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query(`
                    SELECT kt.ID, kt.MaHK, kt.MaHTKT, kt.Lydo, kt.Quyetdinh, kt.Ngay, kt.Ghichu, kt.TT,
                           hk.Hocky, htkt.HinhthucKT
                    FROM QTKhenthuong kt
                    LEFT JOIN Hocky hk ON kt.MaHK = hk.MaHK
                    LEFT JOIN HinhthucKT htkt ON kt.MaHTKT = htkt.MaHTKT
                    WHERE kt.MaSV = @MaSV
                    ORDER BY kt.TT ASC
                `);
            res.json(result.recordset);
        } catch (err) {
            console.error("Rewards GET Error:", err);
            res.status(500).json({ message: 'Lỗi server khi lấy khen thưởng.' });
        }
    });

    // POST: Thêm mới khen thưởng
    router.post('/student-details/:maSV/rewards', async (req, res) => {
        const { maSV } = req.params;
        const { MaHK, MaHTKT, Lydo, Quyetdinh, Ngay, Ghichu } = req.body;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            // Lấy TT max hiện tại
            const maxTTRes = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query('SELECT ISNULL(MAX(TT), 0) AS MaxTT FROM QTKhenthuong WHERE MaSV = @MaSV');
            const newTT = maxTTRes.recordset[0].MaxTT + 1;

            // Lấy MaHK đầu tiên nếu chưa truyền (tránh FK violation)
            let safeHK = MaHK || null;
            let safeHTKT = MaHTKT || null;
            if (!safeHK) {
                const defaultHK = await pool.request().query('SELECT TOP 1 MaHK FROM Hocky ORDER BY MaHK DESC');
                safeHK = defaultHK.recordset[0]?.MaHK || null;
            }

            await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .input('MaHK', sql.NVarChar, safeHK)
                .input('MaHTKT', sql.NVarChar, safeHTKT)
                .input('Lydo', sql.NVarChar, Lydo || null)
                .input('Quyetdinh', sql.NVarChar, Quyetdinh || null)
                .input('Ngay', sql.DateTime, Ngay ? new Date(Ngay) : null)
                .input('Ghichu', sql.NVarChar, Ghichu || null)
                .input('TT', sql.Int, newTT)
                .query(`
                    INSERT INTO QTKhenthuong (MaSV, MaHK, MaHTKT, Lydo, Quyetdinh, Ngay, Ghichu, TT)
                    VALUES (@MaSV, @MaHK, @MaHTKT, @Lydo, @Quyetdinh, @Ngay, @Ghichu, @TT)
                `);

            // Ghi log
            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV', 'Cập nhật khen thưởng',
                        `Thêm mới KT cho SV ${maSV}: HK=${MaHK}, HT=${MaHTKT}, Lydo=${Lydo || ''}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Thêm khen thưởng thành công.' });
        } catch (err) {
            console.error("Rewards POST Error:", err);
            res.status(500).json({ message: 'Lỗi server khi thêm khen thưởng.' });
        }
    });

    // PUT: Cập nhật khen thưởng
    router.put('/student-details/:maSV/rewards/:id', async (req, res) => {
        const { maSV, id } = req.params;
        const { MaHK, MaHTKT, Lydo, Quyetdinh, Ngay, Ghichu } = req.body;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('ID', sql.Int, parseInt(id))
                .input('MaSV', sql.NVarChar, maSV)
                .input('MaHK', sql.NVarChar, MaHK || '')
                .input('MaHTKT', sql.NVarChar, MaHTKT || '')
                .input('Lydo', sql.NVarChar, Lydo || null)
                .input('Quyetdinh', sql.NVarChar, Quyetdinh || null)
                .input('Ngay', sql.DateTime, Ngay ? new Date(Ngay) : null)
                .input('Ghichu', sql.NVarChar, Ghichu || null)
                .query(`
                    UPDATE QTKhenthuong 
                    SET MaHK = @MaHK, MaHTKT = @MaHTKT, Lydo = @Lydo, 
                        Quyetdinh = @Quyetdinh, Ngay = @Ngay, Ghichu = @Ghichu
                    WHERE ID = @ID AND MaSV = @MaSV
                `);

            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV', 'Cập nhật khen thưởng',
                        `Sửa KT ID=${id} cho SV ${maSV}: HK=${MaHK}, HT=${MaHTKT}, Lydo=${Lydo || ''}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Cập nhật khen thưởng thành công.' });
        } catch (err) {
            console.error("Rewards PUT Error:", err);
            res.status(500).json({ message: 'Lỗi server khi cập nhật khen thưởng.' });
        }
    });

    // DELETE: Xóa khen thưởng
    router.delete('/student-details/:maSV/rewards/:id', async (req, res) => {
        const { maSV, id } = req.params;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('ID', sql.Int, parseInt(id))
                .input('MaSV', sql.NVarChar, maSV)
                .query('DELETE FROM QTKhenthuong WHERE ID = @ID AND MaSV = @MaSV');

            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV',
                        `Xóa khen thưởng ${maSV}`, `Xóa KT ID=${id}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Xóa khen thưởng thành công.' });
        } catch (err) {
            console.error("Rewards DELETE Error:", err);
            res.status(500).json({ message: 'Lỗi server khi xóa khen thưởng.' });
        }
    });

    // ===== API: Kỷ luật (QTKyluat) - CRUD =====
    // GET: Lấy danh sách kỷ luật
    router.get('/student-details/:maSV/disciplines', async (req, res) => {
        const { maSV } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query(`
                    SELECT kl.ID, kl.MaHK, kl.MaHTKL, kl.Lydo, kl.Quyetdinh, kl.Tungay, kl.Denngay, kl.Ghichu, kl.TT,
                           hk.Hocky, htkl.HinhthucKL
                    FROM QTKyluat kl
                    LEFT JOIN Hocky hk ON kl.MaHK = hk.MaHK
                    LEFT JOIN HinhthucKL htkl ON kl.MaHTKL = htkl.MaHTKL
                    WHERE kl.MaSV = @MaSV
                    ORDER BY kl.TT ASC
                `);
            res.json(result.recordset);
        } catch (err) {
            console.error("Disciplines GET Error:", err);
            res.status(500).json({ message: 'Lỗi server khi lấy kỷ luật.' });
        }
    });

    // POST: Thêm mới kỷ luật
    router.post('/student-details/:maSV/disciplines', async (req, res) => {
        const { maSV } = req.params;
        const { MaHK, MaHTKL, Lydo, Quyetdinh, Tungay, Denngay, Ghichu } = req.body;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            const maxTTRes = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query('SELECT ISNULL(MAX(TT), 0) AS MaxTT FROM QTKyluat WHERE MaSV = @MaSV');
            const newTT = maxTTRes.recordset[0].MaxTT + 1;

            await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .input('MaHK', sql.NVarChar, MaHK || '')
                .input('MaHTKL', sql.NVarChar, MaHTKL || null)
                .input('Lydo', sql.NVarChar, Lydo || null)
                .input('Quyetdinh', sql.NVarChar, Quyetdinh || null)
                .input('Tungay', sql.DateTime, Tungay ? new Date(Tungay) : null)
                .input('Denngay', sql.DateTime, Denngay ? new Date(Denngay) : null)
                .input('Ghichu', sql.NVarChar, Ghichu || null)
                .input('TT', sql.Int, newTT)
                .query(`
                    INSERT INTO QTKyluat (MaSV, MaHK, MaHTKL, Lydo, Quyetdinh, Tungay, Denngay, Ghichu, TT)
                    VALUES (@MaSV, @MaHK, @MaHTKL, @Lydo, @Quyetdinh, @Tungay, @Denngay, @Ghichu, @TT)
                `);

            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV', 'Cập nhật kỷ luật',
                        `Thêm mới KL cho SV ${maSV}: HK=${MaHK}, HT=${MaHTKL}, Lydo=${Lydo || ''}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Thêm kỷ luật thành công.' });
        } catch (err) {
            console.error("Disciplines POST Error:", err);
            res.status(500).json({ message: 'Lỗi server khi thêm kỷ luật.' });
        }
    });

    // PUT: Cập nhật kỷ luật
    router.put('/student-details/:maSV/disciplines/:id', async (req, res) => {
        const { maSV, id } = req.params;
        const { MaHK, MaHTKL, Lydo, Quyetdinh, Tungay, Denngay, Ghichu } = req.body;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('ID', sql.Int, parseInt(id))
                .input('MaSV', sql.NVarChar, maSV)
                .input('MaHK', sql.NVarChar, MaHK || '')
                .input('MaHTKL', sql.NVarChar, MaHTKL || null)
                .input('Lydo', sql.NVarChar, Lydo || null)
                .input('Quyetdinh', sql.NVarChar, Quyetdinh || null)
                .input('Tungay', sql.DateTime, Tungay ? new Date(Tungay) : null)
                .input('Denngay', sql.DateTime, Denngay ? new Date(Denngay) : null)
                .input('Ghichu', sql.NVarChar, Ghichu || null)
                .query(`
                    UPDATE QTKyluat 
                    SET MaHK = @MaHK, MaHTKL = @MaHTKL, Lydo = @Lydo, 
                        Quyetdinh = @Quyetdinh, Tungay = @Tungay, Denngay = @Denngay, Ghichu = @Ghichu
                    WHERE ID = @ID AND MaSV = @MaSV
                `);

            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV', 'Cập nhật kỷ luật',
                        `Sửa KL ID=${id} cho SV ${maSV}: HK=${MaHK}, HT=${MaHTKL}, Lydo=${Lydo || ''}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Cập nhật kỷ luật thành công.' });
        } catch (err) {
            console.error("Disciplines PUT Error:", err);
            res.status(500).json({ message: 'Lỗi server khi cập nhật kỷ luật.' });
        }
    });

    // DELETE: Xóa kỷ luật
    router.delete('/student-details/:maSV/disciplines/:id', async (req, res) => {
        const { maSV, id } = req.params;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('ID', sql.Int, parseInt(id))
                .input('MaSV', sql.NVarChar, maSV)
                .query('DELETE FROM QTKyluat WHERE ID = @ID AND MaSV = @MaSV');

            if (writeLog) {
                try {
                    await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV',
                        `Xóa kỷ luật ${maSV}`, `Xóa KL ID=${id}`);
                } catch (logErr) { console.error("Log error:", logErr); }
            }

            res.json({ message: 'Xóa kỷ luật thành công.' });
        } catch (err) {
            console.error("Disciplines DELETE Error:", err);
            res.status(500).json({ message: 'Lỗi server khi xóa kỷ luật.' });
        }
    });

    // API cập nhật một trường dữ liệu của sinh viên (Inline Edit)
    router.patch('/students/:maSV/update-field', async (req, res) => {
        const { maSV } = req.params;
        const { field, value } = req.body;
        const { isAdmin, isHssv } = req.user;

        if (!isAdmin && !isHssv) {
            return res.status(403).json({ message: 'Không có quyền thực hiện chức năng này.' });
        }

        // Logic phân quyền - Chỉ isAdmin mới được sửa cột 'Maso'
        if (field === 'Maso' && !isAdmin) {
            return res.status(403).json({ message: 'Bạn không có quyền sửa mã số sinh viên.' });
        }

        // BỔ SUNG: Mở rộng danh sách các cột được phép chỉnh sửa trực tiếp
        const editableFields = [
            'Maso', 'Holot', 'Ten', 'Gioitinh', 'Ngaysinh', 'Noisinh', 'Dienthoai', 'TrinhdoVH',
            'Diachi', 'Hokhau', 'SoCMND', 'NgaycapCMND', 'NoicapCMND', 'Ghichu',
            'MaDT', 'MaDTCS', 'MaKV', 'MaTG', // Các cột khóa ngoại
            'Miengiam', // BỔ SUNG: Cột miễn giảm
            'HotenBo', 'NghenghiepBo', 'GhichuBo',
            'HotenMe', 'NghenghiepMe', 'GhichuMe',
            'Hinhthuctamtru', 'Diachitamtru', 'Chunhatamtru', 'Dienthoaitamtru',
            'Noilamviec', 'Email'
        ];


        if (!editableFields.includes(field)) {
            return res.status(400).json({ message: `Trường '${field}' không được phép chỉnh sửa.` });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaSV', sql.NVarChar, maSV);

            let finalValue = value;
            if (value === null || value === '' || value === 'null') {
                finalValue = null;
            }

            // Xử lý các kiểu dữ liệu khác nhau
            if (field === 'Gioitinh') {
                request.input('Value', sql.Bit, finalValue);
            } else if (field === 'NgaycapCMND' || field === 'Ngaysinh') {
                if (finalValue === null) {
                    request.input('Value', sql.DateTime, null);
                } else {
                    const date = moment(finalValue, 'YYYY-MM-DD');
                    if (!date.isValid()) {
                        return res.status(400).json({ message: 'Định dạng ngày không hợp lệ.' });
                    }
                    request.input('Value', sql.DateTime, date.toDate());
                }
            } else if (field === 'Miengiam') { // BỔ SUNG: Xử lý kiểu số cho Miengiam
                request.input('Value', sql.Float, finalValue);
            } else {
                request.input('Value', sql.NVarChar, finalValue);
            }

            const query = `UPDATE Sinhvien SET [${field}] = @Value WHERE MaSV = @MaSV`;
            await request.query(query);

            res.status(200).json({ message: 'Cập nhật thành công' });
        } catch (err) {
            console.error("Inline Update API Error:", err);
            res.status(500).json({ message: 'Lỗi server khi cập nhật dữ liệu.' });
        }
    });

    // API Batch Update: Cập nhật nhiều trường thông tin sinh viên cùng lúc
    router.put('/students/:maSV/update-details', async (req, res) => {
        const { maSV } = req.params;
        const { changes } = req.body; // { field1: value1, field2: value2, ... }
        const { isAdmin, isHssv } = req.user;

        if (!isAdmin && !isHssv) {
            return res.status(403).json({ message: 'Không có quyền thực hiện chức năng này.' });
        }

        if (!maSV || !changes || typeof changes !== 'object' || Object.keys(changes).length === 0) {
            return res.status(400).json({ message: 'Thiếu dữ liệu cập nhật.' });
        }

        const editableFields = [
            'Maso', 'Holot', 'Ten', 'Gioitinh', 'Ngaysinh', 'Noisinh', 'Dienthoai', 'TrinhdoVH',
            'Diachi', 'Hokhau', 'SoCMND', 'NgaycapCMND', 'NoicapCMND', 'Ghichu',
            'MaDT', 'MaDTCS', 'MaKV', 'MaTG',
            'Miengiam',
            'HotenBo', 'NghenghiepBo', 'GhichuBo',
            'HotenMe', 'NghenghiepMe', 'GhichuMe',
            'Hinhthuctamtru', 'Diachitamtru', 'Chunhatamtru', 'Dienthoaitamtru',
            'Noilamviec', 'Email', 'MaCVSV'
        ];

        // Lọc chỉ cho phép các field hợp lệ
        const validChanges = {};
        for (const [field, value] of Object.entries(changes)) {
            if (field === 'Maso' && !isAdmin) continue; // Chỉ Admin mới được sửa Maso
            if (editableFields.includes(field)) {
                validChanges[field] = value;
            }
        }

        if (Object.keys(validChanges).length === 0) {
            return res.status(400).json({ message: 'Không có trường hợp lệ nào để cập nhật.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaSV', sql.NVarChar, maSV);

            const setClauses = [];
            let paramIndex = 0;

            for (const [field, rawValue] of Object.entries(validChanges)) {
                const paramName = `P${paramIndex++}`;
                let finalValue = rawValue;
                if (finalValue === null || finalValue === '' || finalValue === 'null') {
                    finalValue = null;
                }

                if (field === 'Gioitinh') {
                    request.input(paramName, sql.Bit, finalValue);
                } else if (['NgaycapCMND', 'Ngaysinh'].includes(field)) {
                    if (finalValue === null) {
                        request.input(paramName, sql.DateTime, null);
                    } else {
                        const date = moment(finalValue, 'YYYY-MM-DD');
                        if (!date.isValid()) {
                            continue; // Bỏ qua ngày không hợp lệ
                        }
                        request.input(paramName, sql.DateTime, date.toDate());
                    }
                } else if (field === 'Miengiam') {
                    request.input(paramName, sql.Float, finalValue);
                } else {
                    request.input(paramName, sql.NVarChar, finalValue);
                }

                setClauses.push(`[${field}] = @${paramName}`);
            }

            if (setClauses.length === 0) {
                return res.status(400).json({ message: 'Không có dữ liệu hợp lệ để cập nhật.' });
            }

            const query = `UPDATE Sinhvien SET ${setClauses.join(', ')} WHERE MaSV = @MaSV`;
            await request.query(query);

            res.status(200).json({ message: `Đã cập nhật ${setClauses.length} trường thông tin thành công.` });

        } catch (err) {
            console.error("Batch Update API Error:", err);
            res.status(500).json({ message: 'Lỗi server khi cập nhật dữ liệu.' });
        }
    });

    // ===== API: Xử lý sinh viên thôi học =====
    router.post('/students/:maSV/leave-study', async (req, res) => {
        const { maSV } = req.params;
        const { MaHKbatdau, Ngaybatdau, Quyetdinh, Lydo, Ghithem } = req.body;
        const { isAdmin, isHssv } = req.user;
        if (!isAdmin && !isHssv) return res.status(403).json({ message: 'Không có quyền.' });

        // Validate bắt buộc
        if (!MaHKbatdau || !Ngaybatdau || !Quyetdinh || !Lydo) {
            return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin bắt buộc.' });
        }

        try {
            const pool = await poolPromise;

            // Kiểm tra sinh viên đang học (Tinhtrang = 0)
            const svCheck = await pool.request()
                .input('MaSV', sql.NVarChar, maSV)
                .query('SELECT Maso, Holot, Ten, MaL, Tinhtrang FROM Sinhvien WHERE MaSV = @MaSV');
            if (svCheck.recordset.length === 0) {
                return res.status(404).json({ message: 'Không tìm thấy sinh viên.' });
            }
            const sv = svCheck.recordset[0];
            if (sv.Tinhtrang !== 0) {
                return res.status(400).json({ message: 'Sinh viên không ở trạng thái đang học.' });
            }

            // Lấy tên lớp
            const lopRes = await pool.request()
                .input('MaL', sql.NVarChar, sv.MaL)
                .query('SELECT Tenlop FROM Lop WHERE MaL = @MaL');
            const tenLop = lopRes.recordset[0]?.Tenlop || '';

            // Lấy tên Học kỳ để ghép Ghichu
            const hkRes = await pool.request()
                .input('MaHK', sql.NVarChar, MaHKbatdau)
                .query('SELECT Hocky FROM Hocky WHERE MaHK = @MaHK');
            const tenHK = hkRes.recordset[0]?.Hocky || MaHKbatdau;

            // Ghép Ghichu theo yêu cầu: "Quyetdinh - Ngaybatdau - Lydo (Hocky)"
            const ngayBDFormatted = moment(Ngaybatdau).format('DD/MM/YYYY');
            const ghiChu = `${Quyetdinh} - ${ngayBDFormatted} - ${Lydo} (${tenHK})`;

            // Transaction: Cập nhật Tinhtrang + Insert QTHoctap
            const transaction = new sql.Transaction(pool);
            await transaction.begin();
            try {
                // 1. Cập nhật Sinhvien.Tinhtrang = 2
                await new sql.Request(transaction)
                    .input('MaSV', sql.NVarChar, maSV)
                    .query('UPDATE Sinhvien SET Tinhtrang = 2 WHERE MaSV = @MaSV');

                // 2. Insert QTHoctap
                await new sql.Request(transaction)
                    .input('MaSV', sql.NVarChar, maSV)
                    .input('Noidung', sql.NVarChar, 'Thôi học')
                    .input('Lop', sql.NVarChar, tenLop)
                    .input('Quyetdinh', sql.NVarChar, Quyetdinh)
                    .input('Ngaybatdau', sql.DateTime, new Date(Ngaybatdau))
                    .input('MaHKbatdau', sql.NVarChar, MaHKbatdau)
                    .input('Lydo', sql.NVarChar, Lydo)
                    .input('Ghichu', sql.NVarChar, ghiChu)
                    .input('Ghithem', sql.NVarChar, Ghithem || null)
                    .query(`
                        INSERT INTO QTHoctap (MaSV, Thoigian, Noidung, Lop, Quyetdinh, Ngaybatdau, MaHKbatdau, Lydo, Ghichu, Ghithem)
                        VALUES (@MaSV, GETDATE(), @Noidung, @Lop, @Quyetdinh, @Ngaybatdau, @MaHKbatdau, @Lydo, @Ghichu, @Ghithem)
                    `);

                await transaction.commit();

                // 3. Ghi log
                if (writeLog) {
                    try {
                        await writeLog(pool, req.user.maso, 'Thông tin chi tiết SV', `Xóa tên sinh viên: ${sv.Maso}`, ghiChu);
                    } catch (logErr) { console.error('Log error:', logErr); }
                }

                res.json({ message: 'Đã xử lý thôi học thành công.' });
            } catch (txErr) {
                await transaction.rollback();
                throw txErr;
            }
        } catch (err) {
            console.error('Leave Study Error:', err);
            res.status(500).json({ message: 'Lỗi server khi xử lý thôi học.' });
        }
    });

    return router;
};

