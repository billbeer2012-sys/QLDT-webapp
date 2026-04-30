/*
 * Đường dẫn file: server/routes/printSetup.js
 * Ngày tạo: 02/03/2026
 * Mô tả: API cho chức năng "Tùy chọn in" - Quản lý thông số in/xuất PDF theo báo cáo
 */
const express = require('express');
const sql = require('mssql');

module.exports = function (poolPromise, writeLog) {
    const router = express.Router();

    // GET /api/qdt/print-setup/reports - Lấy danh sách báo cáo từ db_DMBaocao
    router.get('/reports', async (req, res) => {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT MaBC, TenBC, Khogiay, TrangDung
                FROM db_DMBaocao
                ORDER BY MaBC
            `);
            res.json(result.recordset);
        } catch (err) {
            console.error('GET /print-setup/reports Error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy danh sách báo cáo.' });
        }
    });

    // GET /api/qdt/print-setup/config/:maBC - Lấy cấu hình in của user hiện tại cho một báo cáo
    router.get('/config/:maBC', async (req, res) => {
        try {
            const pool = await poolPromise;
            const { maBC } = req.params;
            const maGV = req.user.maGV;

            const result = await pool.request()
                .input('MaBC', sql.NVarChar(10), maBC)
                .input('MaGV', sql.NVarChar(10), maGV)
                .query(`
                    SELECT TruongBC, DvtructhuocBC, Noiky, Ngayky,
                           ChieucaoTieudeBang, ChieucaoDongBang,
                           KTleft, CVleft, NguoikyLeft,
                           KTcenter, CVcenter, NguoikyCenter,
                           KTright, CVright, NguoikyRight
                    FROM db_Baocao
                    WHERE MaBC = @MaBC AND MaGV = @MaGV
                `);

            // Trả về null nếu chưa có cấu hình → frontend sẽ dùng giá trị mặc định
            res.json(result.recordset.length > 0 ? result.recordset[0] : null);
        } catch (err) {
            console.error('GET /print-setup/config Error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy cấu hình báo cáo.' });
        }
    });

    // PUT /api/qdt/print-setup/config - Lưu (INSERT hoặc UPDATE) cấu hình in
    router.put('/config', async (req, res) => {
        try {
            const pool = await poolPromise;
            const maGV = req.user.maGV;
            const {
                MaBC, TenBC,
                TruongBC, DvtructhuocBC, Noiky, Ngayky,
                ChieucaoTieudeBang, ChieucaoDongBang,
                KTleft, CVleft, NguoikyLeft,
                KTcenter, CVcenter, NguoikyCenter,
                KTright, CVright, NguoikyRight
            } = req.body;

            if (!MaBC) {
                return res.status(400).json({ message: 'Vui lòng chọn báo cáo.' });
            }

            // Kiểm tra bản ghi đã tồn tại chưa
            const checkResult = await pool.request()
                .input('MaBC', sql.NVarChar(10), MaBC)
                .input('MaGV', sql.NVarChar(10), maGV)
                .query('SELECT 1 FROM db_Baocao WHERE MaBC = @MaBC AND MaGV = @MaGV');

            const request = pool.request();
            request.input('MaBC', sql.NVarChar(10), MaBC);
            request.input('MaGV', sql.NVarChar(10), maGV);
            request.input('TruongBC', sql.Bit, TruongBC != null ? TruongBC : 1);
            request.input('DvtructhuocBC', sql.NVarChar(200), DvtructhuocBC || '');
            request.input('Noiky', sql.NVarChar(100), Noiky || '');
            request.input('Ngayky', sql.SmallDateTime, Ngayky ? new Date(Ngayky) : new Date());
            request.input('ChieucaoTieudeBang', sql.Int, ChieucaoTieudeBang != null ? ChieucaoTieudeBang : 36);
            request.input('ChieucaoDongBang', sql.Int, ChieucaoDongBang != null ? ChieucaoDongBang : 18);
            request.input('KTleft', sql.NVarChar(255), KTleft || '');
            request.input('CVleft', sql.NVarChar(255), CVleft || '');
            request.input('NguoikyLeft', sql.NVarChar(255), NguoikyLeft || '');
            request.input('KTcenter', sql.NVarChar(255), KTcenter || '');
            request.input('CVcenter', sql.NVarChar(255), CVcenter || '');
            request.input('NguoikyCenter', sql.NVarChar(255), NguoikyCenter || '');
            request.input('KTright', sql.NVarChar(255), KTright || '');
            request.input('CVright', sql.NVarChar(255), CVright || '');
            request.input('NguoikyRight', sql.NVarChar(255), NguoikyRight || '');

            if (checkResult.recordset.length > 0) {
                // UPDATE
                await request.query(`
                    UPDATE db_Baocao SET
                        TruongBC = @TruongBC, DvtructhuocBC = @DvtructhuocBC,
                        Noiky = @Noiky, Ngayky = @Ngayky,
                        ChieucaoTieudeBang = @ChieucaoTieudeBang, ChieucaoDongBang = @ChieucaoDongBang,
                        KTleft = @KTleft, CVleft = @CVleft, NguoikyLeft = @NguoikyLeft,
                        KTcenter = @KTcenter, CVcenter = @CVcenter, NguoikyCenter = @NguoikyCenter,
                        KTright = @KTright, CVright = @CVright, NguoikyRight = @NguoikyRight
                    WHERE MaBC = @MaBC AND MaGV = @MaGV
                `);
            } else {
                // INSERT
                await request.query(`
                    INSERT INTO db_Baocao (MaBC, MaGV, TruongBC, DvtructhuocBC, Noiky, Ngayky,
                        ChieucaoTieudeBang, ChieucaoDongBang,
                        KTleft, CVleft, NguoikyLeft,
                        KTcenter, CVcenter, NguoikyCenter,
                        KTright, CVright, NguoikyRight)
                    VALUES (@MaBC, @MaGV, @TruongBC, @DvtructhuocBC, @Noiky, @Ngayky,
                        @ChieucaoTieudeBang, @ChieucaoDongBang,
                        @KTleft, @CVleft, @NguoikyLeft,
                        @KTcenter, @CVcenter, @NguoikyCenter,
                        @KTright, @CVright, @NguoikyRight)
                `);
            }

            // Ghi log
            try {
                await writeLog(pool, req.user.maso, 'Tùy chọn in', 'Thiết lập thông số', TenBC || MaBC);
            } catch (logErr) {
                console.error('Lỗi ghi log Tùy chọn in:', logErr);
            }

            res.json({ message: 'Lưu cấu hình thành công!' });
        } catch (err) {
            console.error('PUT /print-setup/config Error:', err);
            res.status(500).json({ message: 'Lỗi server khi lưu cấu hình.' });
        }
    });

    return router;
};
