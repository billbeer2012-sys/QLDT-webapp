/*
 * Đường dẫn file: D:\QLDT-app\server\routes\auth.js
 * CẬP NHẬT 02/03/2026: 
 * Sửa lỗi captcha fail lần đầu do session chưa kịp lưu
 * Đăng nhập qua Google
 */
const express = require('express');
const sql = require('mssql');
const jwt = require('jsonwebtoken');
const useragent = require('useragent');
const crypto = require('crypto');
const passport = require('passport');
const nodemailer = require('nodemailer');

// --- HÀM HỖ TRỢ (Giữ nguyên) ---
const isPrivateIp = (ip) => {
    if (!ip) return false;
    const privateRanges = [
        /^(::f{4}:)?10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/i, /^(::f{4}:)?127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/i,
        /^(::f{4}:)?172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/i, /^(::f{4}:)?192\.168\.\d{1,3}\.\d{1,3}$/i,
        /^fe80:/i, /^::1$/, /^fc00:/i
    ];
    return privateRanges.some(range => range.test(ip));
};
const getBestIp = (req) => {
    const headersToCheck = ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for'];
    let ips = [];
    for (const header of headersToCheck) {
        const value = req.headers[header];
        if (value) { ips = ips.concat(value.split(',').map(ip => ip.trim())); }
    }
    ips.push(req.ip, req.socket.remoteAddress);
    const publicIps = [], privateIps = [];
    for (const ipStr of ips) {
        if (ipStr) {
            const ip = ipStr.split(':')[0];
            if (ip) { isPrivateIp(ip) ? privateIps.push(ip) : publicIps.push(ip); }
        }
    }
    return publicIps[0] || privateIps[0] || 'Unknown';
};
const getCharacteristicIdentifier = (req) => {
    const ip = getBestIp(req);
    if (ip !== 'Unknown' && !isPrivateIp(ip)) return ip;
    const cookieHeader = req.headers['cookie'];
    if (cookieHeader) {
        const gaCookie = cookieHeader.split(';').find(c => c.trim().startsWith('_ga='));
        if (gaCookie) {
            const parts = gaCookie.split('.');
            if (parts.length >= 3) { return `GA:${parts[parts.length - 2]}.${parts[parts.length - 1]}`; }
        }
    }
    const userAgent = req.headers['user-agent'] || '';
    const hash = crypto.createHash('sha256').update(`${ip}-${userAgent}`).digest('hex');
    return `FP:${hash.substring(0, 12)}`;
};

module.exports = function (poolPromise, JWT_SECRET, svgCaptcha, authenticateToken, writeLog, passport) {
    const router = express.Router();
    const CLIENT_BASE_URL = process.env.CLIENT_URL || 'https://localhost:5173';

    // --- GOOGLE OAUTH ROUTES ---
    // Trả về URL xác thực Google dạng JSON (tránh 302 redirect bị proxy rewrite)
    router.get('/google/init', (req, res) => {
        const callbackURL = process.env.GOOGLE_CALLBACK_URL
            || `${req.protocol}://${req.get('host')}/api/qdt/auth/google/callback`;
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: process.env.GOOGLE_CLIENT_ID,
            redirect_uri: callbackURL,
            scope: 'profile email',
            prompt: 'select_account'
        });
        res.json({ authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
    });
    router.get('/google/callback',
        (req, res, next) => {
            passport.authenticate('google', { session: false }, (err, user, info) => {
                if (err) {
                    console.error("Passport authenticate error:", err);
                    return res.redirect(`${CLIENT_BASE_URL}/#google_error=google-auth-failed`);
                }
                if (!user) {
                    const message = info?.message || 'Email Google không tồn tại trong hệ thống.';
                    console.warn("Google Auth Failed:", message);
                    return res.redirect(`${CLIENT_BASE_URL}/#google_error=${encodeURIComponent(message)}`);
                }
                req.user = user;
                next();
            })(req, res, next);
        },
        async (req, res) => {
            // Dùng giá trị số nguyên gốc từ DB (giống hệt data.user của password login)
            const userPayload = {
                maGV: req.user.MaGV, maso: req.user.Maso,
                hoTen: `${req.user.Holot} ${req.user.Ten}`,
                Ten: req.user.Ten,
                hoTenFull: req.user.ViettatHV
                    ? `${req.user.ViettatHV} ${req.user.Holot} ${req.user.Ten}`
                    : `${req.user.Holot} ${req.user.Ten}`,
                chucVu: req.user.Chucvu, donVi: req.user.Donvi, maCV: req.user.MaCV, maDV: req.user.MaDV,
                isAdmin: req.user.isAdmin, isKhaothi: req.user.isKhaothi,
                isXepTKB: req.user.isXepTKB, isKetoan: req.user.isKetoan,
                isHssv: req.user.isHssv, isTuyensinh: req.user.isTuyensinh,
                isVC: req.user.isVC, nhapDiem: req.user.Nhapdiem
            };
            const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '1d' });

            try {
                const pool = await poolPromise;
                const identifier = getCharacteristicIdentifier(req);
                const agent = useragent.parse(req.headers['user-agent']);
                const deviceInfo = `${agent.os.family} - ${agent.family} (${agent.device.family})`;
                const logNote = `Login (Google). Device: ${deviceInfo}. ID: ${identifier}`;
                await writeLog(pool, userPayload.maso, 'Login', 'Đăng nhập Google', logNote);
            } catch (logErr) {
                console.error("Lỗi ghi log khi đăng nhập Google:", logErr);
            }

            // Dùng hash fragment (#) để IIS không can thiệp - chỉ thấy root URL
            const frontendCallbackUrl = `${CLIENT_BASE_URL}/#google_token=${token}`;
            res.redirect(frontendCallbackUrl);
        }
    );

    // --- CAPTCHA & PASSWORD ROUTES ---
    // CẬP NHẬT 22/01/2026: Sửa lỗi captcha fail lần đầu do session chưa kịp lưu
    router.get('/captcha', (req, res) => {
        try {
            if (!req.session) { return res.status(500).send("Lỗi session trên server."); }
            const captcha = svgCaptcha.create({ size: 4, ignoreChars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', noise: 1 });
            req.session.captcha = captcha.text;

            // BỔ SUNG: Đảm bảo session được lưu trước khi trả response
            req.session.save((err) => {
                if (err) {
                    console.error('Session save error:', err);
                    return res.status(500).send("Lỗi lưu session.");
                }
                res.type('svg').status(200).send(captcha.data);
            });
        } catch (error) {
            console.error('Captcha generation error:', error);
            res.status(500).send("Không thể tạo mã xác thực.");
        }
    });

    // BẮT ĐẦU SỬA LỖI: Tái cấu trúc API Đăng nhập
    router.post('/login', async (req, res) => {
        const { username, password, captcha, rememberMe } = req.body;

        if (!req.session || !req.session.captcha || !captcha || captcha.toLowerCase() !== req.session.captcha.toLowerCase()) {
            if (req.session) req.session.captcha = null;
            return res.status(400).json({ message: 'Mã Captcha không chính xác.' });
        }
        req.session.captcha = null;

        if (!username || !password) {
            return res.status(400).json({ message: 'Vui lòng nhập Tên người dùng và Mật khẩu.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('Maso', sql.NVarChar, username);

            const result = await request.query(`
                SELECT
                    Giaovien.MaGV, Giaovien.Maso, Giaovien.Holot, Giaovien.Ten, Giaovien.MaCV,
                    Giaovien.MaDV, Giaovien.Matkhau, Giaovien.isAdmin, Giaovien.isXepTKB,
                    Giaovien.isKhaothi, Giaovien.isHssv, Giaovien.isTuyensinh, Giaovien.isKetoan, Giaovien.Nhapdiem, Giaovien.isVC,
                    Giaovien.Email,
                    Chucvu.Chucvu, Donvi.Donvi, Donvi.Viettat,
                    Hocvi.Viettat AS ViettatHV
                FROM Giaovien
                LEFT JOIN Chucvu ON Giaovien.MaCV = Chucvu.MaCV
                LEFT JOIN Donvi ON Giaovien.MaDV = Donvi.MaDV
                LEFT JOIN Hocvi ON Giaovien.MaHV = Hocvi.MaHV
                WHERE Giaovien.Maso = @Maso
            `);

            if (result.recordset.length === 0) {
                return res.status(401).json({ message: 'Tài khoản không đúng. Vui lòng kiểm tra Tên người dùng hoặc Mật khẩu!' });
            }

            const user = result.recordset[0];
            if (password !== user.Matkhau) {
                return res.status(401).json({ message: 'Tài khoản không đúng. Vui lòng kiểm tra Tên người dùng hoặc Mật khẩu!' });
            }

            // 1. Tạo Payload và Token NGAY LẬP TỨC
            const payload = {
                maGV: user.MaGV, maso: user.Maso, maCV: user.MaCV, maDV: user.MaDV,
                isAdmin: user.isAdmin === 1, isKhaothi: user.isKhaothi === 1,
                isXepTKB: user.isXepTKB === 1, isKetoan: user.isKetoan === 1,
                isHssv: user.isHssv === 1, isTuyensinh: user.isTuyensinh === 1,
                isVC: user.isVC === 1, nhapDiem: user.Nhapdiem === 1
            };
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

            // 2. Ghi log và cập nhật Dangnhap
            try {
                const identifier = getCharacteristicIdentifier(req);
                const agent = useragent.parse(req.headers['user-agent']);
                const deviceInfo = `${agent.os.toString()} - ${agent.toAgent()} (${agent.device.family})`;
                const logNote = `Login: ${identifier} | ${deviceInfo}`;
                await writeLog(pool, user.Maso, 'Login', 'Đăng nhập Password', logNote);

                // Cập nhật Giaovien.Dangnhap theo checkbox "Ghi nhớ tài khoản"
                const dangnhapValue = rememberMe ? 1 : 0;
                await pool.request()
                    .input('Dangnhap', sql.Int, dangnhapValue)
                    .input('MaGV', sql.NVarChar, user.MaGV)
                    .query('UPDATE Giaovien SET Dangnhap = @Dangnhap WHERE MaGV = @MaGV');
            } catch (logErr) {
                console.error('Lỗi ghi log/cập nhật Dangnhap:', logErr);
            }

            // 3. Gửi phản hồi duy nhất về client
            res.json({
                message: `Chào mừng ${user.Holot} ${user.Ten} quay trở lại!`,
                token,
                user: {
                    maGV: user.MaGV, maso: user.Maso,
                    hoTen: `${user.Holot} ${user.Ten}`,
                    hoTenFull: user.ViettatHV
                        ? `${user.ViettatHV} ${user.Holot} ${user.Ten}`
                        : `${user.Holot} ${user.Ten}`,
                    Ten: user.Ten,
                    chucVu: user.Chucvu, donVi: user.Donvi, maCV: user.MaCV, maDV: user.MaDV,
                    isAdmin: user.isAdmin, isXepTKB: user.isXepTKB, isKhaothi: user.isKhaothi,
                    isHssv: user.isHssv, isTuyensinh: user.isTuyensinh, isKetoan: user.isKetoan,
                    isVC: user.isVC, nhapDiem: user.Nhapdiem,
                    email: user.Email || ''
                }
            });

        } catch (err) {
            console.error('Login API Error:', err);
            res.status(500).json({ message: 'Lỗi server khi đăng nhập.' });
        }
    });
    // KẾT THÚC SỬA LỖI

    // API: Đổi mật khẩu (Giữ nguyên)
    router.post('/change-password', authenticateToken, async (req, res) => {
        const { oldPassword, newPassword } = req.body;
        const maGV = req.user.maGV;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: 'Vui lòng nhập đầy đủ mật khẩu cũ và mới.' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        }

        try {
            const pool = await poolPromise;
            const request = new sql.Request(pool);
            request.input('MaGV', sql.NVarChar, maGV);
            const result = await request.query('SELECT Matkhau FROM Giaovien WHERE MaGV = @MaGV');

            if (result.recordset.length === 0) {
                return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
            }
            const user = result.recordset[0];
            if (oldPassword !== user.Matkhau) {
                return res.status(400).json({ message: 'Mật khẩu cũ không chính xác.' });
            }
            const updateRequest = new sql.Request(pool);
            updateRequest.input('NewPassword', sql.NVarChar, newPassword);
            updateRequest.input('MaGV', sql.NVarChar, maGV);
            await updateRequest.query('UPDATE Giaovien SET Matkhau = @NewPassword WHERE MaGV = @MaGV');

            try {
                await writeLog(pool, req.user.maso, 'Đổi mật khẩu', 'Đổi mật khẩu', 'Thành công');
            } catch (logErr) {
                console.error("Lỗi ghi log đổi mật khẩu:", logErr);
            }

            res.json({ message: 'Đổi mật khẩu thành công!' });
        } catch (err) {
            console.error('Change Password API Error:', err);
            res.status(500).json({ message: 'Lỗi server khi đổi mật khẩu.' });
        }
    });

    // --- QUÊN MẬT KHẨU ---
    router.post('/forgot-password', async (req, res) => {
        const { username, email } = req.body;

        if (!username || !email) {
            return res.status(400).json({ message: 'Vui lòng nhập đầy đủ Tên đăng nhập và Email.' });
        }

        try {
            const pool = await poolPromise;

            // Xác thực chéo: Maso VÀ Email phải khớp đồng thời
            const result = await pool.request()
                .input('Maso', sql.NVarChar, username)
                .input('Email', sql.NVarChar, email.trim().toLowerCase())
                .query(`
                    SELECT MaGV, Maso, Holot, Ten, Email 
                    FROM Giaovien 
                    WHERE Maso = @Maso AND LOWER(LTRIM(RTRIM(Email))) = @Email
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: 'Thông tin không chính xác hoặc Email chưa được đăng ký trong hệ thống.'
                });
            }

            const user = result.recordset[0];

            // Tạo mật khẩu ngẫu nhiên 8 ký tự (chữ + số)
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
            let newPassword = '';
            const bytes = crypto.randomBytes(8);
            for (let i = 0; i < 8; i++) {
                newPassword += chars[bytes[i] % chars.length];
            }

            // Cập nhật mật khẩu mặc định vào DB
            await pool.request()
                .input('NewPass', sql.NVarChar, newPassword)
                .input('MaGV', sql.NVarChar, user.MaGV)
                .query('UPDATE Giaovien SET Matkhau = @NewPass WHERE MaGV = @MaGV');

            // Gửi email thông báo
            try {
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                        user: process.env.SMTP_EMAIL,
                        pass: process.env.SMTP_PASSWORD
                    }
                });

                await transporter.sendMail({
                    from: `"Hệ thống QLĐT" <${process.env.SMTP_EMAIL}>`,
                    to: user.Email,
                    subject: 'Đặt lại mật khẩu - Hệ thống Quản lý Đào tạo',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                            <h2 style="color: #1a73e8;">Đặt lại mật khẩu</h2>
                            <p>Xin chào <b>${user.Holot} ${user.Ten}</b>,</p>
                            <p>Mật khẩu của tài khoản <b>${user.Maso}</b> đã được đặt lại.</p>
                            <div style="background: #f5f5f5; padding: 15px; border-radius: 6px; text-align: center; margin: 15px 0;">
                                <p style="margin: 0; color: #666;">Mật khẩu mới của bạn là:</p>
                                <p style="font-size: 24px; font-weight: bold; color: #1a73e8; margin: 8px 0; letter-spacing: 2px;">${newPassword}</p>
                            </div>
                            <p style="color: #d32f2f;"><b>⚠ Vui lòng đổi mật khẩu ngay sau khi đăng nhập thành công!</b></p>
                            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 15px 0;">
                            <p style="font-size: 12px; color: #999;">Email này được gửi tự động, vui lòng không trả lời.</p>
                        </div>
                    `
                });
            } catch (mailErr) {
                console.error('Lỗi gửi email:', mailErr);
                // Vẫn trả thành công vì mật khẩu đã được reset
                return res.json({
                    message: 'Mật khẩu đã được đặt lại, nhưng không gửi được email thông báo. Vui lòng liên hệ quản trị viên.',
                    emailSent: false
                });
            }

            // Ghi log
            try {
                await writeLog(pool, user.Maso, 'Quên mật khẩu', 'Đặt lại mật khẩu', `Email: ${user.Email}`);
            } catch (logErr) {
                console.error('Lỗi ghi log quên mật khẩu:', logErr);
            }

            res.json({
                message: 'Mật khẩu đã được đặt lại và gửi đến email của bạn. Vui lòng kiểm tra hộp thư!',
                emailSent: true
            });
        } catch (err) {
            console.error('Forgot Password API Error:', err);
            res.status(500).json({ message: 'Lỗi server. Vui lòng thử lại sau.' });
        }
    });

    return router;
};

