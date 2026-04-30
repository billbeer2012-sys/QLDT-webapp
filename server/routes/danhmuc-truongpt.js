/*
* Đường dẫn file: D:\QLDT-app\server\routes\danhmuc-truongpt.js
* Phiên bản cập nhật: 08/04/2026
 Tạo file server/routes/danhmuc-truongpt.js (GET, POST, PUT, DELETE, PASTE).
*/
const express = require('express');
const router = express.Router();
const sql = require('mssql');

module.exports = (poolPromise, writeLog) => {

    // Helper: Ghi log
    const logAction = async (req, pool, action, notes) => {
        if (writeLog) {
            try {
                const currentUserMaso = req.user?.maso || 'Unknown';
                await writeLog(pool, currentUserMaso, "DM Trường PT", action, notes);
            } catch (err) {
                console.error("Lỗi ghi log:", err);
            }
        }
    };

    // Lấy DS Khu Vực cho Combobox
    router.get('/khuvuc', async (req, res) => {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query('SELECT MaKV, Khuvuc FROM Khuvuc ORDER BY TT ASC, Khuvuc ASC');
            res.json(result.recordset);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Lỗi server khi lấy DS Khu vực' });
        }
    });

    // Xem danh sách chi tiết (tìm kiếm + phân trang)
    router.get('/', async (req, res) => {
        try {
            const { page = 1, pageSize = 50, searchTerm = '', sortKey = 'MaTHPT', sortDirection = 'asc' } = req.query;
            const skip = (page - 1) * pageSize;
            const take = parseInt(pageSize);

            const pool = await poolPromise;
            const request = pool.request();

            let whereClause = "WHERE T.MaTHPT != '000'";
            if (searchTerm) {
                whereClause += ` AND (T.MaTHPT LIKE '%' + @searchTerm + '%' OR T.TruongTHPT LIKE '%' + @searchTerm + '%' OR T.Diachi LIKE '%' + @searchTerm + '%' OR T.Maso LIKE '%' + @searchTerm + '%')`;
                request.input('searchTerm', sql.NVarChar, searchTerm);
            }

            const safeSortKey = ['MaTHPT', 'TruongTHPT', 'Diachi', 'Maso', 'Khuvuc'].includes(sortKey) ? sortKey : 'MaTHPT';
            const safeSortDirection = sortDirection.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
            let orderClause = `ORDER BY T.${safeSortKey} ${safeSortDirection}`;
            if (safeSortKey === 'Khuvuc') {
                orderClause = `ORDER BY K.Khuvuc ${safeSortDirection}`;
            }

            // Lấy tổng số lượng
            const countQuery = `
                SELECT COUNT(*) as total
                FROM TruongTHPT T
                LEFT JOIN Khuvuc K ON T.MaKV = K.MaKV
                ${whereClause}
            `;
            const countResult = await request.query(countQuery);
            const total = countResult.recordset[0].total;

            const PagingClause = take > 0 && take < 10000 ? `OFFSET ${skip} ROWS FETCH NEXT ${take} ROWS ONLY` : '';

            // Lấy dữ liệu
            const dataQuery = `
                SELECT T.MaTHPT, T.TruongTHPT, T.Diachi, T.Maso, T.MaKV, K.Khuvuc
                FROM TruongTHPT T
                LEFT JOIN Khuvuc K ON T.MaKV = K.MaKV
                ${whereClause}
                ${orderClause}
                ${PagingClause}
            `;
            const dataResult = await request.query(dataQuery);

            res.json({
                data: dataResult.recordset,
                total: total
            });
        } catch (error) {
            console.error("Lỗi lấy danh sách Trường PT:", error);
            res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu' });
        }
    });

    // Thêm mới
    router.post('/', async (req, res) => {
        try {
            const { isAdmin, isTuyensinh } = req.user || {};
            if (!isAdmin && !isTuyensinh) {
                return res.status(403).json({ message: 'Không có quyền (Yêu cầu quyền Tuyển sinh).' });
            }

            const { MaTHPT, TruongTHPT, Diachi, Maso, MaKV } = req.body;
            if (!MaTHPT || !TruongTHPT) {
                return res.status(400).json({ message: 'Mã trường và Tên trường không được để trống.' });
            }

            const pool = await poolPromise;
            // Check trùng
            const check = await pool.request()
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                .query('SELECT top 1 MaTHPT FROM TruongTHPT WHERE MaTHPT = @MaTHPT OR TruongTHPT = @TruongTHPT');

            if (check.recordset.length > 0) {
                return res.status(400).json({ message: 'Trùng Mã trường hoặc Tên trường.' });
            }

            await pool.request()
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                .input('Diachi', sql.NVarChar, Diachi || '')
                .input('Maso', sql.NVarChar, Maso || '')
                .input('MaKV', sql.NVarChar, MaKV || null)
                .query(`
                    INSERT INTO TruongTHPT (MaTHPT, TruongTHPT, Diachi, Maso, MaKV)
                    VALUES (@MaTHPT, @TruongTHPT, @Diachi, @Maso, @MaKV)
                `);

            await logAction(req, pool, "Thêm", `Thêm mới trường PT: ${MaTHPT} - ${TruongTHPT}`);
            res.json({ message: 'Thêm thành công' });
        } catch (error) {
            console.error("Lỗi thêm Trường PT:", error);
            res.status(500).json({ message: 'Lỗi server khi thêm dữ liệu' });
        }
    });

    // Cập nhật
    router.put('/:id', async (req, res) => {
        try {
            const { isAdmin, isTuyensinh } = req.user || {};
            if (!isAdmin && !isTuyensinh) {
                return res.status(403).json({ message: 'Không có quyền (Yêu cầu quyền Tuyển sinh).' });
            }

            const oldMaTHPT = req.params.id;
            const { MaTHPT, TruongTHPT, Diachi, Maso, MaKV } = req.body;

            if (!MaTHPT || !TruongTHPT) {
                return res.status(400).json({ message: 'Mã trường và Tên trường không được để trống.' });
            }

            const pool = await poolPromise;

            // Nếu user thay đổi MaTHPT hoặc Tên trường, phải cẩn thận ko để trùng của ng khác
            const check = await pool.request()
                .input('oldMaTHPT', sql.NVarChar, oldMaTHPT)
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                .query(`
                    SELECT top 1 MaTHPT 
                    FROM TruongTHPT 
                    WHERE (MaTHPT = @MaTHPT OR TruongTHPT = @TruongTHPT) AND MaTHPT != @oldMaTHPT
                `);

            if (check.recordset.length > 0) {
                return res.status(400).json({ message: 'Trùng Mã trường hoặc Tên trường đã tồn tại.' });
            }

            await pool.request()
                .input('oldMaTHPT', sql.NVarChar, oldMaTHPT)
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                .input('Diachi', sql.NVarChar, Diachi || '')
                .input('Maso', sql.NVarChar, Maso || '')
                .input('MaKV', sql.NVarChar, MaKV || null)
                .query(`
                    UPDATE TruongTHPT
                    SET MaTHPT = @MaTHPT,
                        TruongTHPT = @TruongTHPT,
                        Diachi = @Diachi,
                        Maso = @Maso,
                        MaKV = @MaKV
                    WHERE MaTHPT = @oldMaTHPT
                `);

            await logAction(req, pool, "Sửa", `Cập nhật thông tin trường PT: ${oldMaTHPT} sang ${MaTHPT} - ${TruongTHPT}`);
            res.json({ message: 'Cập nhật thành công' });
        } catch (error) {
            console.error("Lỗi cập nhật Trường PT:", error);
            res.status(500).json({ message: 'Lỗi server khi cập nhật dữ liệu' });
        }
    });

    // Paste từ Excel
    router.post('/paste', async (req, res) => {
        try {
            const { isAdmin, isTuyensinh } = req.user || {};
            if (!isAdmin && !isTuyensinh) {
                return res.status(403).json({ message: 'Không có quyền (Yêu cầu quyền Tuyển sinh).' });
            }

            const { items } = req.body;
            // items = [{ MaTHPT, TruongTHPT, Diachi, Maso, MaKV_name }]
            if (!Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ message: 'Không có dữ liệu.' });
            }

            const pool = await poolPromise;
            let successCount = 0;
            let errorItems = [];

            // Fetch KV dict
            const kvRes = await pool.request().query('SELECT MaKV, Khuvuc FROM Khuvuc');
            const kvDict = {};
            kvRes.recordset.forEach(kv => {
                kvDict[kv.Khuvuc.toLowerCase()] = kv.MaKV;
                kvDict[kv.MaKV.toLowerCase()] = kv.MaKV;
            });

            for (const item of items) {
                const { MaTHPT, TruongTHPT, Diachi, Maso, Khuvuc } = item;
                if (!MaTHPT || !TruongTHPT) {
                    errorItems.push({ item, error: 'Mã hoặc Tên trống' });
                    continue;
                }

                let finalMaKV = null;
                if (Khuvuc) {
                    finalMaKV = kvDict[Khuvuc.toString().toLowerCase()] || null;
                }

                // Kiểm tra xem đã tồn tại MaTHPT chưa
                const check = await pool.request()
                    .input('MaTHPT', sql.NVarChar, MaTHPT)
                    .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                    .query('SELECT MaTHPT FROM TruongTHPT WHERE MaTHPT = @MaTHPT');

                if (check.recordset.length > 0) {
                    errorItems.push({ item, error: 'Đã tồn tại Mã trường' });
                    continue;
                }

                // Insert mới
                try {
                    await pool.request()
                        .input('MaTHPT', sql.NVarChar, MaTHPT)
                        .input('TruongTHPT', sql.NVarChar, TruongTHPT)
                        .input('Diachi', sql.NVarChar, Diachi || '')
                        .input('Maso', sql.NVarChar, Maso || '')
                        .input('MaKV', sql.NVarChar, finalMaKV)
                        .query(`
                            INSERT INTO TruongTHPT (MaTHPT, TruongTHPT, Diachi, Maso, MaKV)
                            VALUES (@MaTHPT, @TruongTHPT, @Diachi, @Maso, @MaKV)
                        `);
                    successCount++;
                } catch (e) {
                    errorItems.push({ item, error: e.message });
                }
            }

            await logAction(req, pool, "Nhập Excel", `Paste thành công ${successCount} trường PT`);

            res.json({
                message: `Đã insert ${successCount} trường hợp thành công.`,
                errors: errorItems
            });

        } catch (error) {
            console.error("Lỗi Paste Trường PT:", error);
            res.status(500).json({ message: 'Lỗi server khi paste dữ liệu' });
        }
    });

    // Delete
    router.delete('/:id', async (req, res) => {
        try {
            const { isAdmin, isTuyensinh } = req.user || {};
            if (!isAdmin && !isTuyensinh) {
                return res.status(403).json({ message: 'Không có quyền (Yêu cầu quyền Tuyển sinh).' });
            }

            const MaTHPT = req.params.id;
            const pool = await poolPromise;

            // Check nếu đang bị reference
            const checkRef = await pool.request()
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .query('SELECT TOP 1 MaTSXT FROM ThisinhXT WHERE MaTHPT = @MaTHPT');

            if (checkRef.recordset.length > 0) {
                return res.status(400).json({ message: 'Không thể xóa vì trường này đang được áp dụng cho thí sinh xét tuyển.' });
            }

            await pool.request()
                .input('MaTHPT', sql.NVarChar, MaTHPT)
                .query('DELETE FROM TruongTHPT WHERE MaTHPT = @MaTHPT');

            await logAction(req, pool, "Xóa", `Xóa trường PT: ${MaTHPT}`);
            res.json({ message: 'Xóa thành công' });
        } catch (error) {
            console.error("Lỗi xóa:", error);
            res.status(500).json({ message: 'Lỗi server khi xóa dữ liệu' });
        }
    });


    return router;
};
