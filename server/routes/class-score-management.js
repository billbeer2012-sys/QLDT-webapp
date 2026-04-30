/*
 * Đường dẫn file: server/routes/class-score-management.js
 * Phiên bản: 12/03/2026
 * Tóm tắt:
 * - bổ sung status bar vào các API response
 * - bổ sung cột Ghi chú bảng điểm (editable) vào bảng điểm
 * - bổ sung cột Ghi chú xét thi (read-only) vào bảng điểm
 * - Sửa lại quy trình Lưu điểm/Xác nhận điểm
 */

const express = require('express');
const sql = require('mssql');
const router = express.Router();

module.exports = function (poolPromise, writeLog) {

    // ========================================
    // Helpers: Tính toán điểm
    // ========================================

    const calcDHPBon = (dhp) => {
        if (dhp === null || dhp === undefined) return null;
        if (dhp >= 8.5) return 4;
        if (dhp >= 7.0) return 3;
        if (dhp >= 5.5) return 2;
        if (dhp >= 4.0) return 1;
        return 0;
    };

    const calcDHPChu = (dhp) => {
        if (dhp === null || dhp === undefined) return null;
        if (dhp >= 8.5) return 'A';
        if (dhp >= 7.0) return 'B';
        if (dhp >= 5.5) return 'C';
        if (dhp >= 4.0) return 'D';
        return 'F';
    };

    // NULL-aware TBHS: nếu bất kỳ cột tham gia = NULL → return NULL
    const calcTBHS = (c11, c21, c22, c23, c24, c25, maCT) => {
        const maCTtoCount = { '002': 2, '003': 3, '004': 4, '005': 5, '006': 6 };
        const numCols = maCTtoCount[maCT] || 0;
        if (numCols === 0) return null;

        const vals = [c11, c21, c22, c23, c24, c25];
        for (let i = 0; i < numCols; i++) {
            if (vals[i] === null || vals[i] === undefined) return null;
        }

        const v = vals.map(x => parseFloat(x) || 0);
        switch (maCT) {
            case '002': return Math.round((v[0] + v[1] * 2) / 3 * 10) / 10;
            case '003': return Math.round((v[0] + v[1] * 2 + v[2] * 2) / 5 * 10) / 10;
            case '004': return Math.round((v[0] + v[1] * 2 + v[2] * 2 + v[3] * 2) / 7 * 10) / 10;
            case '005': return Math.round((v[0] + v[1] * 2 + v[2] * 2 + v[3] * 2 + v[4] * 2) / 9 * 10) / 10;
            case '006': return Math.round((v[0] + v[1] * 2 + v[2] * 2 + v[3] * 2 + v[4] * 2 + v[5] * 2) / 11 * 10) / 10;
            default: return null;
        }
    };

    // ========================================
    // GET /class-info/:maLHP
    // ========================================
    router.get('/class-info/:maLHP', async (req, res) => {
        const { maLHP } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(`
                    SELECT 
                        LHP.MaLHP, LHP.Tenlop, LHP.MaCT2, LHP.MaKND, LHP.LockND, LHP.LockXetthi,
                        LHP.LockDK, LHP.LockDiemdanh, LHP.LockDGCK,
                        LHP.Daxacnhan, LHP.Dacongbo, LHP.NhapdiemKiemtraL1, LHP.NhapdiemKiemtraL2,
                        LHP.NhapdiemThiL1, LHP.NhapdiemThiL2, LHP.MaGV,
                        LHP.MaHP, LHP.MaHK, LHP.Tongsotiet, LHP.SoTC,
                        HP.Hocphan AS TenHP, HP.Viettat AS ViettatHP,
                        GV.Viettat AS ViettatGV,
                        RTRIM(ISNULL(GV.Holot, '') + ' ' + ISNULL(GV.Ten, '')) AS TenGV,
                        RTRIM(ISNULL(HV.Viettat + N' ', N'') + ISNULL(GV.Holot, '') + N' ' + ISNULL(GV.Ten, '')) AS TenGVfull,
                        HK.Hocky AS TenHK,
                        (SELECT MIN(Ngay) FROM TKB WHERE MaLHP = LHP.MaLHP) AS NgayBatDau,
                        (SELECT MAX(Ngay) FROM TKB WHERE MaLHP = LHP.MaLHP) AS NgayKetThuc,
                        (SELECT MIN(p1.Ngay) FROM SinhvienLopHP svl JOIN Phongthi1 p1 ON svl.MaPT1 = p1.MaPT1 WHERE svl.MaLHP = LHP.MaLHP AND p1.Ngay IS NOT NULL) AS NgayThiL1
                    FROM LopHP LHP
                    LEFT JOIN Hocphan HP ON LHP.MaHP = HP.MaHP
                    LEFT JOIN Giaovien GV ON LHP.MaGV = GV.MaGV
                    LEFT JOIN Hocvi HV ON GV.MaHV = HV.MaHV
                    LEFT JOIN Hocky HK ON LHP.MaHK = HK.MaHK
                    WHERE LHP.MaLHP = @MaLHP
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({ message: 'Không tìm thấy lớp học phần.' });
            }
            res.json(result.recordset[0]);
        } catch (err) {
            console.error('API class-info error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy thông tin lớp.' });
        }
    });

    // ========================================
    // GET /students/:maLHP
    // Giáo viên: load từ KetquaLopHP2DC
    // Admin/Khảo thí: load từ KetquaLopHP2
    // ========================================
    router.get('/students/:maLHP', async (req, res) => {
        const { maLHP } = req.params;
        const isAdminOrKhaothi = !!req.user.isAdmin || !!req.user.isKhaothi;

        try {
            const pool = await poolPromise;

            let querySQL;
            if (isAdminOrKhaothi) {
                // ADMIN/KHẢO THÍ: load điểm từ KetquaLopHP2
                querySQL = `
                    SELECT 
                        SV.MaSV, SV.Tinhtrang, SV.Maso, SV.Holot, SV.Ten, SV.Ngaysinh,
                        SVLHP.MaLHP,
                        -- Điểm hệ số + thi + kết quả từ KetquaLopHP2
                        KQLHP2.C11, KQLHP2.C21, KQLHP2.C22,
                        KQLHP2.C23, KQLHP2.C24, KQLHP2.C25,
                        KQLHP2.TBHS,
                        KQLHP2.GhichuBangdiem,
                        KQLHP2.CT1, KQLHP2.CT2,
                        KQLHP2.DHP1, KQLHP2.DHP2,
                        KQLHP2.DHP, KQLHP2.DHPBon, KQLHP2.DHPChu,
                        -- ThiL1, ThiL2, GhichuXetThi luôn từ SinhvienLopHP
                        SVLHP.ThiL1, SVLHP.ThiL2,
                        SVLHP.GhichuXetThi,
                        -- Thêm logic Điểm danh + thông tin LHP
                        LHP.Tongsotiet, LHP.LockXetthi, LHP.MaCT2, LHP.Daxacnhan,
                        ISNULL(DD.SoGioNghi, 0) AS SoGioNghi,
                        CASE 
                            WHEN LHP.Tongsotiet > 0 THEN CAST(ISNULL(DD.SoGioNghi, 0) AS FLOAT) * 100 / LHP.Tongsotiet
                            ELSE 0 
                        END AS TyLeNghi
                    FROM SinhvienLopHP SVLHP
                    JOIN Sinhvien SV ON SVLHP.MaSV = SV.MaSV
                    LEFT JOIN KetquaLopHP2 KQLHP2 ON SVLHP.MaSV = KQLHP2.MaSV 
                        AND SVLHP.MaLHP = KQLHP2.MaLHP
                    LEFT JOIN LopHP LHP ON SVLHP.MaLHP = LHP.MaLHP
                    LEFT JOIN (
                        SELECT MaSV, MaLHP, SUM(Sotietvang) as SoGioNghi 
                        FROM Diemdanh 
                        GROUP BY MaSV, MaLHP
                    ) DD ON SVLHP.MaSV = DD.MaSV AND SVLHP.MaLHP = DD.MaLHP
                    WHERE SVLHP.MaLHP = @MaLHP
                    ORDER BY SV.Tinhtrang ASC, SV.Ten ASC, SV.Holot ASC, SV.Ngaysinh ASC`;
            } else {
                // GIÁO VIÊN: load điểm từ KetquaLopHP2DC
                querySQL = `
                    SELECT 
                        SV.MaSV, SV.Tinhtrang, SV.Maso, SV.Holot, SV.Ten, SV.Ngaysinh,
                        SVLHP.MaLHP,
                        -- Điểm hệ số + thi từ KetquaLopHP2DC
                        KQLHP2DC.C11, KQLHP2DC.C21, KQLHP2DC.C22,
                        KQLHP2DC.C23, KQLHP2DC.C24, KQLHP2DC.C25,
                        KQLHP2DC.TBHS,
                        KQLHP2DC.GhichuBangdiem,
                        KQLHP2DC.CT1, KQLHP2DC.CT2,
                        KQLHP2DC.DHP1, KQLHP2DC.DHP2,
                        KQLHP2DC.DHP, KQLHP2DC.DHPBon, KQLHP2DC.DHPChu,
                        -- ThiL1, ThiL2, GhichuXetThi luôn từ SinhvienLopHP
                        SVLHP.ThiL1, SVLHP.ThiL2,
                        SVLHP.GhichuXetThi,
                        -- Thêm logic Điểm danh + thông tin LHP
                        LHP.Tongsotiet, LHP.LockXetthi, LHP.MaCT2, LHP.Daxacnhan,
                        ISNULL(DD.SoGioNghi, 0) AS SoGioNghi,
                        CASE 
                            WHEN LHP.Tongsotiet > 0 THEN CAST(ISNULL(DD.SoGioNghi, 0) AS FLOAT) * 100 / LHP.Tongsotiet
                            ELSE 0 
                        END AS TyLeNghi
                    FROM SinhvienLopHP SVLHP
                    JOIN Sinhvien SV ON SVLHP.MaSV = SV.MaSV
                    LEFT JOIN KetquaLopHP2DC KQLHP2DC ON SVLHP.MaSV = KQLHP2DC.MaSV 
                        AND SVLHP.MaLHP = KQLHP2DC.MaLHP
                    LEFT JOIN LopHP LHP ON SVLHP.MaLHP = LHP.MaLHP
                    LEFT JOIN (
                        SELECT MaSV, MaLHP, SUM(Sotietvang) as SoGioNghi 
                        FROM Diemdanh 
                        GROUP BY MaSV, MaLHP
                    ) DD ON SVLHP.MaSV = DD.MaSV AND SVLHP.MaLHP = DD.MaLHP
                    WHERE SVLHP.MaLHP = @MaLHP
                    ORDER BY SV.Tinhtrang ASC, SV.Ten ASC, SV.Holot ASC, SV.Ngaysinh ASC`;
            }

            const result = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(querySQL);

            res.json(result.recordset);
        } catch (err) {
            console.error('API class-score students error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy danh sách sinh viên.' });
        }
    });

    // ========================================
    // POST /save-coefficient-scores - Lưu điểm hệ số → KetquaLopHP2DC
    // ========================================
    router.post('/save-coefficient-scores', async (req, res) => {
        const { maLHP, scores, columnName, tenLopHP, tenHP } = req.body;
        if (!maLHP || !scores || !scores.length) {
            return res.status(400).json({ message: 'Thiếu tham số bắt buộc.' });
        }

        try {
            const pool = await poolPromise;
            const trans = new sql.Transaction(pool);
            await trans.begin();

            const maUser = 'Admin';
            const processedStudents = [];

            for (const scoreEntry of scores) {
                const { MaSV, ...coeffScores } = scoreEntry;

                const existsResult = await new sql.Request(trans)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .input('MaLHP', sql.NVarChar, maLHP)
                    .input('MaUser', sql.NVarChar, maUser)
                    .query('SELECT 1 FROM KetquaLopHP2DC WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser');

                const coeffFields = {};
                ['C11', 'C21', 'C22', 'C23', 'C24', 'C25'].forEach(f => {
                    if (coeffScores[f] !== undefined) {
                        coeffFields[f] = coeffScores[f] !== null && coeffScores[f] !== ''
                            ? Math.round(parseFloat(coeffScores[f]) * 10) / 10
                            : null;
                    }
                });

                // Handle GhichuBangdiem (text field)
                let ghichuBangdiemVal = undefined;
                if (coeffScores.GhichuBangdiem !== undefined) {
                    ghichuBangdiemVal = coeffScores.GhichuBangdiem || null;
                }

                if (Object.keys(coeffFields).length === 0 && ghichuBangdiemVal === undefined) continue;

                if (existsResult.recordset.length > 0) {
                    const setClauseParts = Object.entries(coeffFields).map(([k]) => `${k} = @Coeff_${k}`);
                    if (ghichuBangdiemVal !== undefined) setClauseParts.push('GhichuBangdiem = @GhichuBangdiem');
                    const setClauses = setClauseParts.join(', ');
                    const req2 = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .input('MaUser', sql.NVarChar, maUser);
                    Object.entries(coeffFields).forEach(([k, v]) => req2.input(`Coeff_${k}`, sql.Real, v));
                    if (ghichuBangdiemVal !== undefined) req2.input('GhichuBangdiem', sql.NVarChar, ghichuBangdiemVal);
                    await req2.query(`UPDATE KetquaLopHP2DC SET ${setClauses} WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser`);
                } else {
                    const cols = ['MaLHP', 'MaSV', 'MaUser', ...Object.keys(coeffFields)];
                    const vals = ['@MaLHP', '@MaSV', '@MaUser', ...Object.keys(coeffFields).map(k => `@Coeff_${k}`)];
                    if (ghichuBangdiemVal !== undefined) { cols.push('GhichuBangdiem'); vals.push('@GhichuBangdiem'); }
                    const req2 = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .input('MaUser', sql.NVarChar, maUser);
                    Object.entries(coeffFields).forEach(([k, v]) => req2.input(`Coeff_${k}`, sql.Real, v));
                    if (ghichuBangdiemVal !== undefined) req2.input('GhichuBangdiem', sql.NVarChar, ghichuBangdiemVal);
                    await req2.query(`INSERT INTO KetquaLopHP2DC (${cols.join(', ')}) VALUES (${vals.join(', ')})`);
                }

                const masoResult = await new sql.Request(trans)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .query('SELECT Maso FROM Sinhvien WHERE MaSV = @MaSV');
                processedStudents.push(masoResult.recordset[0]?.Maso || MaSV);
            }

            await trans.commit();

            await writeLog(pool, req.user.maso,
                `Nhập điểm Lớp: ${tenLopHP || maLHP}`,
                `GV lưu nháp điểm hệ số: ${columnName || 'Hệ số'}`,
                `${tenHP || ''} - ${processedStudents.length} SV: ${processedStudents.join(', ')}`
            );

            res.json({ message: `Lưu điểm hệ số thành công! (${processedStudents.length} SV)`, count: processedStudents.length });
        } catch (err) {
            console.error('API save-coefficient-scores error:', err);
            res.status(500).json({ message: 'Lỗi server khi lưu điểm hệ số: ' + err.message });
        }
    });

    // ========================================
    // POST /save-exam-scores - Lưu Điểm L1/L2
    // Phân tách logic theo role:
    //   - Giáo viên: chỉ lưu CT vào KetquaLopHP2DC
    //   - Admin/Khảo thí: lưu CT vào KetquaLopHP2, tính DHP, sync 3 bảng, sync ngược KetquaLopHP2DC
    // ========================================
    router.post('/save-exam-scores', async (req, res) => {
        const { maLHP, examType, scores, tenLopHP, tenHP } = req.body;
        if (!maLHP || examType === undefined || !scores || !scores.length) {
            return res.status(400).json({ message: 'Thiếu tham số bắt buộc.' });
        }

        try {
            const pool = await poolPromise;
            const trans = new sql.Transaction(pool);
            await trans.begin();

            const type = parseInt(examType); // 1 = L1, 2 = L2
            const maUser = req.user.maGV || req.user.maso;
            const isAdminOrKhaothi = !!req.user.isAdmin || !!req.user.isKhaothi;

            // Lấy MaCT2, MaHP, MaHK, Daxacnhan từ LopHP
            const lopHPResult = await new sql.Request(trans)
                .input('MaLHP', sql.NVarChar, maLHP)
                .query('SELECT MaCT2, MaHP, MaHK, Daxacnhan FROM LopHP WHERE MaLHP = @MaLHP');

            if (lopHPResult.recordset.length === 0) {
                await trans.rollback();
                return res.status(404).json({ message: 'Không tìm thấy lớp học phần.' });
            }

            const { MaCT2: maCT, MaHP: maHP, MaHK: maHK, Daxacnhan: daxacnhan } = lopHPResult.recordset[0];

            // === Field names theo type ===
            const ctField = type === 1 ? 'CT1' : 'CT2';
            const dhpField = type === 1 ? 'DHP1' : 'DHP2';
            const dhpBonField = type === 1 ? 'DHP1Bon' : 'DHP2Bon';
            const dhpChuField = type === 1 ? 'DHP1Chu' : 'DHP2Chu';
            const suffix = type === 1 ? 'Thi L1' : 'Thi L2';

            const processedStudents = [];

            if (!isAdminOrKhaothi) {
                // ================================================================
                // LUỒNG GIÁO VIÊN: chỉ lưu CT1/CT2 vào KetquaLopHP2DC
                // ================================================================
                for (const scoreEntry of scores) {
                    const { MaSV, score } = scoreEntry;
                    const ctScore = (score !== null && score !== undefined && score !== '')
                        ? Math.round(parseFloat(score) * 10) / 10
                        : null;
                    if (ctScore !== null && isNaN(ctScore)) continue;

                    // Kiểm tra record đã tồn tại trong KetquaLopHP2DC chưa
                    const dcExists = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT TOP 1 MaUser FROM KetquaLopHP2DC WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    const existingMaUser = dcExists.recordset.length > 0 ? dcExists.recordset[0].MaUser : maUser;

                    if (dcExists.recordset.length > 0) {
                        await new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, MaSV)
                            .input('MaLHP', sql.NVarChar, maLHP)
                            .input('MaUser', sql.NVarChar, existingMaUser)
                            .input('CTScore', sql.Real, ctScore)
                            .query(`UPDATE KetquaLopHP2DC SET ${ctField} = @CTScore WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser`);
                    } else {
                        await new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, MaSV)
                            .input('MaLHP', sql.NVarChar, maLHP)
                            .input('MaUser', sql.NVarChar, maUser)
                            .input('CTScore', sql.Real, ctScore)
                            .query(`INSERT INTO KetquaLopHP2DC (MaLHP, MaSV, MaUser, ${ctField}) VALUES (@MaLHP, @MaSV, @MaUser, @CTScore)`);
                    }

                    const masoResult = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .query('SELECT Maso FROM Sinhvien WHERE MaSV = @MaSV');
                    processedStudents.push(masoResult.recordset[0]?.Maso || MaSV);
                }

                await trans.commit();

                await writeLog(pool, req.user.maso,
                    `Nhập điểm Lớp: ${tenLopHP || maLHP}`,
                    `GV lưu nháp điểm ${suffix}`,
                    `${tenHP || ''} - ${processedStudents.length} SV: ${processedStudents.join(', ')}`
                );

                res.json({ message: `Lưu điểm ${suffix} thành công! (${processedStudents.length} SV)`, count: processedStudents.length });

            } else {
                // ================================================================
                // LUỒNG ADMIN / KHẢO THÍ: lưu vào KetquaLopHP2 + tính DHP + sync
                // ================================================================

                for (const scoreEntry of scores) {
                    const { MaSV, score } = scoreEntry;
                    const ctScore = (score !== null && score !== undefined && score !== '')
                        ? Math.round(parseFloat(score) * 10) / 10
                        : null;
                    if (ctScore !== null && isNaN(ctScore)) continue;

                    // Lấy TBHS từ KetquaLopHP2 (đã được sync khi GV Xác nhận điểm)
                    const kq2Result = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT TBHS FROM KetquaLopHP2 WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    const tbhs = kq2Result.recordset.length > 0 ? kq2Result.recordset[0].TBHS : null;

                    // === Tính toán DHP ===
                    let dhpN = null, dhpNBon = null, dhpNChu = null;
                    if (tbhs !== null && ctScore !== null) {
                        dhpN = Math.round((tbhs * 0.4 + ctScore * 0.6) * 10) / 10;
                        dhpNBon = calcDHPBon(dhpN);
                        dhpNChu = calcDHPChu(dhpN);
                    }

                    // DHP final
                    let dhpFinal = null, dhpFinalBon = null, dhpFinalChu = null;
                    if (type === 1) {
                        dhpFinal = dhpN; dhpFinalBon = dhpNBon; dhpFinalChu = dhpNChu;
                    } else if (type === 2) {
                        if (dhpN !== null && dhpNBon !== null && dhpNBon > 0) {
                            dhpFinal = dhpN; dhpFinalBon = dhpNBon; dhpFinalChu = dhpNChu;
                        }
                    }

                    // ThiL2 (chỉ tính khi L1)
                    let thiL2 = null;
                    if (type === 1 && ctScore !== null) {
                        thiL2 = (ctScore < 5 || (dhpNBon !== null && dhpNBon === 0)) ? 1 : 0;
                    }

                    // =============================================
                    // (1) UPDATE/INSERT KetquaLopHP2
                    // =============================================
                    const kq2Exists = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT 1 FROM KetquaLopHP2 WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    const kq2Req = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .input('CTScore', sql.Real, ctScore)
                        .input('DHPN', sql.Real, dhpN).input('DHPNBon', sql.Real, dhpNBon).input('DHPNChu', sql.NVarChar, dhpNChu)
                        .input('DHPFinal', sql.Real, dhpFinal).input('DHPFinalBon', sql.Real, dhpFinalBon).input('DHPFinalChu', sql.NVarChar, dhpFinalChu);

                    if (kq2Exists.recordset.length > 0) {
                        await kq2Req.query(`UPDATE KetquaLopHP2 SET ${ctField} = @CTScore,
                            ${dhpField} = @DHPN, ${dhpBonField} = @DHPNBon, ${dhpChuField} = @DHPNChu,
                            DHP = @DHPFinal, DHPBon = @DHPFinalBon, DHPChu = @DHPFinalChu
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);
                    } else {
                        const cols = `MaLHP, MaSV, ${ctField}, ${dhpField}, ${dhpBonField}, ${dhpChuField}, DHP, DHPBon, DHPChu`;
                        const vals = `@MaLHP, @MaSV, @CTScore, @DHPN, @DHPNBon, @DHPNChu, @DHPFinal, @DHPFinalBon, @DHPFinalChu`;
                        await kq2Req.query(`INSERT INTO KetquaLopHP2 (${cols}) VALUES (${vals})`);
                    }

                    // =============================================
                    // (2) UPDATE SinhvienLopHP
                    // =============================================
                    const svReq = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .input('CTScore', sql.Real, ctScore)
                        .input('DHPN', sql.Real, dhpN).input('DHPNBon', sql.Real, dhpNBon).input('DHPNChu', sql.NVarChar, dhpNChu)
                        .input('DHPFinal', sql.Real, dhpFinal).input('DHPFinalBon', sql.Real, dhpFinalBon).input('DHPFinalChu', sql.NVarChar, dhpFinalChu);

                    if (type === 1) {
                        svReq.input('ThiL2', sql.Bit, thiL2);
                        await svReq.query(`UPDATE SinhvienLopHP SET
                            CT1 = @CTScore, DHP1 = @DHPN, DHP1Bon = @DHPNBon, DHP1Chu = @DHPNChu,
                            DHP = @DHPFinal, DHPBon = @DHPFinalBon, DHPChu = @DHPFinalChu,
                            DaThiL1 = 1, ThiL2 = @ThiL2
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);
                    } else {
                        await svReq.query(`UPDATE SinhvienLopHP SET
                            CT2 = @CTScore, DHP2 = @DHPN, DHP2Bon = @DHPNBon, DHP2Chu = @DHPNChu,
                            DaThiL2 = 1,
                            DHP = @DHPFinal, DHPBon = @DHPFinalBon, DHPChu = @DHPFinalChu
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);
                    }

                    // =============================================
                    // (3) UPDATE/INSERT Ketqua
                    // =============================================
                    const kqExists = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV).input('MaHP', sql.NVarChar, maHP)
                        .query('SELECT 1 FROM Ketqua WHERE MaSV = @MaSV AND MaHP = @MaHP');

                    const kqReq = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV).input('MaHP', sql.NVarChar, maHP)
                        .input('MaLHP', sql.NVarChar, maLHP).input('MaHK', sql.NVarChar, maHK)
                        .input('CTScore', sql.Real, ctScore)
                        .input('DHPN', sql.Real, dhpN).input('DHPNBon', sql.Real, dhpNBon).input('DHPNChu', sql.NVarChar, dhpNChu)
                        .input('DHPFinal', sql.Real, dhpFinal).input('DHPFinalBon', sql.Real, dhpFinalBon).input('DHPFinalChu', sql.NVarChar, dhpFinalChu);

                    if (kqExists.recordset.length > 0) {
                        await kqReq.query(`UPDATE Ketqua SET ${ctField} = @CTScore,
                            ${dhpField} = @DHPN, ${dhpBonField} = @DHPNBon, ${dhpChuField} = @DHPNChu,
                            MaLHP = @MaLHP, MaHK = @MaHK,
                            DHP = @DHPFinal, DHPBon = @DHPFinalBon, DHPChu = @DHPFinalChu
                            WHERE MaSV = @MaSV AND MaHP = @MaHP`);
                    } else {
                        const cols = `MaSV, MaHP, MaLHP, MaHK, ${ctField}, ${dhpField}, ${dhpBonField}, ${dhpChuField}, DHP, DHPBon, DHPChu`;
                        const vals = `@MaSV, @MaHP, @MaLHP, @MaHK, @CTScore, @DHPN, @DHPNBon, @DHPNChu, @DHPFinal, @DHPFinalBon, @DHPFinalChu`;
                        await kqReq.query(`INSERT INTO Ketqua (${cols}) VALUES (${vals})`);
                    }

                    // =============================================
                    // (4) Sync ngược KetquaLopHP2DC (nếu có record)
                    // =============================================
                    const dcCheck = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT TOP 1 MaUser FROM KetquaLopHP2DC WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    if (dcCheck.recordset.length > 0) {
                        const dcMaUser = dcCheck.recordset[0].MaUser;
                        await new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, MaSV)
                            .input('MaLHP', sql.NVarChar, maLHP)
                            .input('MaUser', sql.NVarChar, dcMaUser)
                            .input('CTScore', sql.Real, ctScore)
                            .input('DHPN', sql.Real, dhpN).input('DHPNBon', sql.Real, dhpNBon).input('DHPNChu', sql.NVarChar, dhpNChu)
                            .input('DHPFinal', sql.Real, dhpFinal).input('DHPFinalBon', sql.Real, dhpFinalBon).input('DHPFinalChu', sql.NVarChar, dhpFinalChu)
                            .query(`UPDATE KetquaLopHP2DC SET ${ctField} = @CTScore,
                                ${dhpField} = @DHPN, ${dhpBonField} = @DHPNBon, ${dhpChuField} = @DHPNChu,
                                DHP = @DHPFinal, DHPBon = @DHPFinalBon, DHPChu = @DHPFinalChu
                                WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser`);
                    }

                    // Lấy Maso cho log
                    const masoResult = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .query('SELECT Maso FROM Sinhvien WHERE MaSV = @MaSV');
                    processedStudents.push(masoResult.recordset[0]?.Maso || MaSV);
                }

                // =============================================
                // (5) UPDATE LopHP flags
                // =============================================
                if (type === 1) {
                    await new sql.Request(trans)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .query('UPDATE LopHP SET Dacongbo = 1, NhapdiemKiemtra = 1 WHERE MaLHP = @MaLHP');
                } else {
                    await new sql.Request(trans)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .query('UPDATE LopHP SET DacongboL2 = 1, DaxacnhanL2 = 1 WHERE MaLHP = @MaLHP');
                }

                await trans.commit();

                await writeLog(pool, req.user.maso,
                    `Nhập điểm Lớp: ${tenLopHP || maLHP}`,
                    `Admin/KT cập nhật điểm ${suffix}`,
                    `${tenHP || ''} - ${processedStudents.length} SV: ${processedStudents.join(', ')}`
                );

                res.json({ message: `Lưu điểm ${suffix} thành công! (${processedStudents.length} SV)`, count: processedStudents.length });
            }
        } catch (err) {
            console.error('API save-exam-scores error:', err);
            res.status(500).json({ message: 'Lỗi server khi lưu điểm thi: ' + err.message });
        }
    });

    // ========================================
    // POST /save-exam-conditions
    // Lưu các thông tin: ThiL1, ThiL2, GhichuXetThi, Sotietnghi vào SinhvienLopHP
    // ========================================
    router.post('/save-exam-conditions', async (req, res) => {
        const { maLHP, tenLopHP, tenHP, conditions } = req.body;
        if (!maLHP || !conditions || !conditions.length) {
            return res.status(400).json({ message: 'Thiếu tham số bắt buộc.' });
        }

        try {
            const pool = await poolPromise;
            const trans = new sql.Transaction(pool);
            await trans.begin();

            const processedStudents = [];

            for (const cond of conditions) {
                const { MaSV, ThiL1, ThiL2, GhichuXetThi, Sotietnghi } = cond;

                // Update SinhvienLopHP
                const reqUpdate = new sql.Request(trans)
                    .input('MaLHP', sql.NVarChar, maLHP)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .input('ThiL1', sql.Bit, ThiL1)
                    .input('ThiL2', sql.Bit, ThiL2)
                    .input('GhichuXetThi', sql.NVarChar, GhichuXetThi)
                    .input('Sotietnghi', sql.Int, Sotietnghi);

                await reqUpdate.query(`
                    UPDATE SinhvienLopHP 
                    SET ThiL1 = @ThiL1, 
                        ThiL2 = @ThiL2, 
                        GhichuXetThi = @GhichuXetThi, 
                        Sotietnghi = @Sotietnghi
                    WHERE MaLHP = @MaLHP AND MaSV = @MaSV
                `);

                // Lấy Maso cho log
                const masoResult = await new sql.Request(trans)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .query('SELECT Maso FROM Sinhvien WHERE MaSV = @MaSV');
                processedStudents.push(masoResult.recordset[0]?.Maso || MaSV);
            }

            await trans.commit();

            await writeLog(pool, req.user.maso,
                `Nhập điểm Lớp: ${tenLopHP || maLHP}`,
                `Xét điều kiện dự thi`,
                `${tenHP || ''} - ${processedStudents.length} SV: ${processedStudents.join(', ')}`
            );

            res.json({ message: `Lưu xét điều kiện thi thành công! (${processedStudents.length} SV)`, count: processedStudents.length });
        } catch (err) {
            console.error('API save-exam-conditions error:', err);
            res.status(500).json({ message: 'Lỗi server khi lưu xét điều kiện thi: ' + err.message });
        }
    });

    // ========================================
    // POST /confirm-scores
    // Xác nhận điểm: LopHP.Daxacnhan = 1, LopHP.Dacongbo = 1
    // + Tính ĐTB KT (TBHS) cho từng SV → lưu vào KetquaLopHP2DC.TBHS
    // + Nếu SV có điểm Thi L1/L2 (CT1/CT2): tái tính DHP, so sánh, sync 4 bảng
    // + Nếu SV chưa có điểm Thi: chỉ sync TBHS + hệ số qua KetquaLopHP2
    // ========================================
    router.post('/confirm-scores', async (req, res) => {
        const { maLHP, tenLopHP, tenHP } = req.body;
        if (!maLHP) return res.status(400).json({ message: 'Thiếu mã lớp học phần.' });

        try {
            const pool = await poolPromise;
            const trans = new sql.Transaction(pool);
            await trans.begin();

            // Lấy MaCT2, MaHP, MaHK từ LopHP
            const lopHPResult = await new sql.Request(trans)
                .input('MaLHP', sql.NVarChar, maLHP)
                .query('SELECT MaCT2, MaHP, MaHK FROM LopHP WHERE MaLHP = @MaLHP');

            if (lopHPResult.recordset.length === 0) {
                await trans.rollback();
                return res.status(404).json({ message: 'Không tìm thấy lớp học phần.' });
            }

            const { MaCT2: maCT, MaHP: maHP, MaHK: maHK } = lopHPResult.recordset[0];

            // Lấy tất cả SV trong KetquaLopHP2DC của lớp này (lấy đầy đủ cột để sync)
            const studentsResult = await new sql.Request(trans)
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(`SELECT MaSV, MaUser, C11, C21, C22, C23, C24, C25, TBHS,
                        CT1, CT2, DHP1, DHP1Bon, DHP1Chu, DHP2, DHP2Bon, DHP2Chu,
                        DHP, DHPBon, DHPChu, GhichuBangdiem
                 FROM KetquaLopHP2DC WHERE MaLHP = @MaLHP`);

            // Helper: so sánh 2 giá trị (coi null/undefined là bằng nhau)
            const valChanged = (oldVal, newVal) => {
                const a = (oldVal === null || oldVal === undefined) ? null : oldVal;
                const b = (newVal === null || newVal === undefined) ? null : newVal;
                if (a === null && b === null) return false;
                if (a === null || b === null) return true;
                // So sánh số: round cả hai về 1 decimal
                if (typeof a === 'number' && typeof b === 'number') {
                    return Math.round(a * 10) !== Math.round(b * 10);
                }
                return String(a) !== String(b);
            };

            let updatedCount = 0;
            let recalcCount = 0;

            for (const row of studentsResult.recordset) {
                const tbhs = calcTBHS(row.C11, row.C21, row.C22, row.C23, row.C24, row.C25, maCT);

                const hasCT1 = row.CT1 !== null && row.CT1 !== undefined;
                const hasCT2 = row.CT2 !== null && row.CT2 !== undefined;
                const hasExamScore = hasCT1 || hasCT2;

                if (hasExamScore) {
                    // ====================================================
                    // CÓ điểm Thi → Tái tính toán DHP1/DHP2/DHPFinal
                    // ====================================================

                    // Tính DHP1 (nếu có CT1)
                    let newDHP1 = null, newDHP1Bon = null, newDHP1Chu = null;
                    if (hasCT1 && tbhs !== null) {
                        newDHP1 = Math.round((tbhs * 0.4 + parseFloat(row.CT1) * 0.6) * 10) / 10;
                        newDHP1Bon = calcDHPBon(newDHP1);
                        newDHP1Chu = calcDHPChu(newDHP1);
                    }

                    // Tính DHP2 (nếu có CT2)
                    let newDHP2 = null, newDHP2Bon = null, newDHP2Chu = null;
                    if (hasCT2 && tbhs !== null) {
                        newDHP2 = Math.round((tbhs * 0.4 + parseFloat(row.CT2) * 0.6) * 10) / 10;
                        newDHP2Bon = calcDHPBon(newDHP2);
                        newDHP2Chu = calcDHPChu(newDHP2);
                    }

                    // Tính DHPFinal: ưu tiên L2 nếu hợp lệ (DHP2Bon > 0), ngược lại lấy L1
                    let newDHP = null, newDHPBon = null, newDHPChu = null;
                    if (hasCT2 && newDHP2 !== null && newDHP2Bon !== null && newDHP2Bon > 0) {
                        newDHP = newDHP2; newDHPBon = newDHP2Bon; newDHPChu = newDHP2Chu;
                    } else if (hasCT1) {
                        newDHP = newDHP1; newDHPBon = newDHP1Bon; newDHPChu = newDHP1Chu;
                    }

                    // So sánh với dữ liệu cũ trong KetquaLopHP2DC
                    const changed = valChanged(row.TBHS, tbhs)
                        || valChanged(row.DHP1, newDHP1) || valChanged(row.DHP1Bon, newDHP1Bon) || valChanged(row.DHP1Chu, newDHP1Chu)
                        || valChanged(row.DHP2, newDHP2) || valChanged(row.DHP2Bon, newDHP2Bon) || valChanged(row.DHP2Chu, newDHP2Chu)
                        || valChanged(row.DHP, newDHP) || valChanged(row.DHPBon, newDHPBon) || valChanged(row.DHPChu, newDHPChu);

                    // (1) Cập nhật KetquaLopHP2DC (luôn cập nhật TBHS; nếu có thay đổi thì cập nhật thêm DHP)
                    await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .input('MaUser', sql.NVarChar, row.MaUser)
                        .input('TBHS', sql.Real, tbhs)
                        .input('DHP1', sql.Real, newDHP1).input('DHP1Bon', sql.Real, newDHP1Bon).input('DHP1Chu', sql.NVarChar, newDHP1Chu)
                        .input('DHP2', sql.Real, newDHP2).input('DHP2Bon', sql.Real, newDHP2Bon).input('DHP2Chu', sql.NVarChar, newDHP2Chu)
                        .input('DHP', sql.Real, newDHP).input('DHPBon', sql.Real, newDHPBon).input('DHPChu', sql.NVarChar, newDHPChu)
                        .query(`UPDATE KetquaLopHP2DC SET TBHS = @TBHS,
                            DHP1 = @DHP1, DHP1Bon = @DHP1Bon, DHP1Chu = @DHP1Chu,
                            DHP2 = @DHP2, DHP2Bon = @DHP2Bon, DHP2Chu = @DHP2Chu,
                            DHP = @DHP, DHPBon = @DHPBon, DHPChu = @DHPChu
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser`);

                    // (2) Sync sang KetquaLopHP2
                    const kq2Exists = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT 1 FROM KetquaLopHP2 WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    const syncReq = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .input('C11', sql.Real, row.C11 !== undefined ? row.C11 : null)
                        .input('C21', sql.Real, row.C21 !== undefined ? row.C21 : null)
                        .input('C22', sql.Real, row.C22 !== undefined ? row.C22 : null)
                        .input('C23', sql.Real, row.C23 !== undefined ? row.C23 : null)
                        .input('C24', sql.Real, row.C24 !== undefined ? row.C24 : null)
                        .input('C25', sql.Real, row.C25 !== undefined ? row.C25 : null)
                        .input('TBHS', sql.Real, tbhs)
                        .input('CT1', sql.Real, row.CT1 !== undefined ? row.CT1 : null)
                        .input('CT2', sql.Real, row.CT2 !== undefined ? row.CT2 : null)
                        .input('DHP1', sql.Real, newDHP1).input('DHP1Bon', sql.Real, newDHP1Bon).input('DHP1Chu', sql.NVarChar, newDHP1Chu)
                        .input('DHP2', sql.Real, newDHP2).input('DHP2Bon', sql.Real, newDHP2Bon).input('DHP2Chu', sql.NVarChar, newDHP2Chu)
                        .input('DHP', sql.Real, newDHP).input('DHPBon', sql.Real, newDHPBon).input('DHPChu', sql.NVarChar, newDHPChu)
                        .input('GhichuBangdiem', sql.NVarChar, row.GhichuBangdiem !== undefined ? row.GhichuBangdiem : null);

                    if (kq2Exists.recordset.length > 0) {
                        await syncReq.query(`UPDATE KetquaLopHP2 SET
                            C11 = @C11, C21 = @C21, C22 = @C22, C23 = @C23, C24 = @C24, C25 = @C25,
                            TBHS = @TBHS, CT1 = @CT1, CT2 = @CT2,
                            DHP1 = @DHP1, DHP1Bon = @DHP1Bon, DHP1Chu = @DHP1Chu,
                            DHP2 = @DHP2, DHP2Bon = @DHP2Bon, DHP2Chu = @DHP2Chu,
                            DHP = @DHP, DHPBon = @DHPBon, DHPChu = @DHPChu,
                            GhichuBangdiem = @GhichuBangdiem
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);
                    } else {
                        await syncReq.query(`INSERT INTO KetquaLopHP2
                            (MaLHP, MaSV, C11, C21, C22, C23, C24, C25, TBHS, CT1, CT2,
                             DHP1, DHP1Bon, DHP1Chu, DHP2, DHP2Bon, DHP2Chu, DHP, DHPBon, DHPChu, GhichuBangdiem)
                            VALUES (@MaLHP, @MaSV, @C11, @C21, @C22, @C23, @C24, @C25, @TBHS, @CT1, @CT2,
                             @DHP1, @DHP1Bon, @DHP1Chu, @DHP2, @DHP2Bon, @DHP2Chu, @DHP, @DHPBon, @DHPChu, @GhichuBangdiem)`);
                    }

                    // (3) + (4) Sync sang SinhvienLopHP và Ketqua CHỈ KHI có thay đổi
                    if (changed) {
                        // (3) UPDATE SinhvienLopHP (bao gồm CT1/CT2)
                        const svReq = new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, row.MaSV).input('MaLHP', sql.NVarChar, maLHP)
                            .input('CT1', sql.Real, row.CT1 !== undefined ? row.CT1 : null)
                            .input('CT2', sql.Real, row.CT2 !== undefined ? row.CT2 : null)
                            .input('DHP1', sql.Real, newDHP1).input('DHP1Bon', sql.Real, newDHP1Bon).input('DHP1Chu', sql.NVarChar, newDHP1Chu)
                            .input('DHP2', sql.Real, newDHP2).input('DHP2Bon', sql.Real, newDHP2Bon).input('DHP2Chu', sql.NVarChar, newDHP2Chu)
                            .input('DHP', sql.Real, newDHP).input('DHPBon', sql.Real, newDHPBon).input('DHPChu', sql.NVarChar, newDHPChu);

                        await svReq.query(`UPDATE SinhvienLopHP SET
                            CT1 = @CT1, CT2 = @CT2,
                            DHP1 = @DHP1, DHP1Bon = @DHP1Bon, DHP1Chu = @DHP1Chu,
                            DHP2 = @DHP2, DHP2Bon = @DHP2Bon, DHP2Chu = @DHP2Chu,
                            DHP = @DHP, DHPBon = @DHPBon, DHPChu = @DHPChu
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);

                        // (4) UPDATE/INSERT Ketqua
                        const kqExists = await new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, row.MaSV).input('MaHP', sql.NVarChar, maHP)
                            .query('SELECT 1 FROM Ketqua WHERE MaSV = @MaSV AND MaHP = @MaHP');

                        const kqReq = new sql.Request(trans)
                            .input('MaSV', sql.NVarChar, row.MaSV).input('MaHP', sql.NVarChar, maHP)
                            .input('MaLHP', sql.NVarChar, maLHP).input('MaHK', sql.NVarChar, maHK)
                            .input('CT1', sql.Real, row.CT1 !== undefined ? row.CT1 : null)
                            .input('CT2', sql.Real, row.CT2 !== undefined ? row.CT2 : null)
                            .input('DHP1', sql.Real, newDHP1).input('DHP1Bon', sql.Real, newDHP1Bon).input('DHP1Chu', sql.NVarChar, newDHP1Chu)
                            .input('DHP2', sql.Real, newDHP2).input('DHP2Bon', sql.Real, newDHP2Bon).input('DHP2Chu', sql.NVarChar, newDHP2Chu)
                            .input('DHP', sql.Real, newDHP).input('DHPBon', sql.Real, newDHPBon).input('DHPChu', sql.NVarChar, newDHPChu);

                        if (kqExists.recordset.length > 0) {
                            await kqReq.query(`UPDATE Ketqua SET
                                CT1 = @CT1, CT2 = @CT2,
                                DHP1 = @DHP1, DHP1Bon = @DHP1Bon, DHP1Chu = @DHP1Chu,
                                DHP2 = @DHP2, DHP2Bon = @DHP2Bon, DHP2Chu = @DHP2Chu,
                                DHP = @DHP, DHPBon = @DHPBon, DHPChu = @DHPChu,
                                MaLHP = @MaLHP, MaHK = @MaHK
                                WHERE MaSV = @MaSV AND MaHP = @MaHP`);
                        } else {
                            await kqReq.query(`INSERT INTO Ketqua
                                (MaSV, MaHP, MaLHP, MaHK, CT1, CT2, DHP1, DHP1Bon, DHP1Chu, DHP2, DHP2Bon, DHP2Chu, DHP, DHPBon, DHPChu)
                                VALUES (@MaSV, @MaHP, @MaLHP, @MaHK, @CT1, @CT2, @DHP1, @DHP1Bon, @DHP1Chu, @DHP2, @DHP2Bon, @DHP2Chu, @DHP, @DHPBon, @DHPChu)`);
                        }

                        recalcCount++;
                    }

                } else {
                    // ====================================================
                    // KHÔNG có điểm Thi → Logic cũ: chỉ cập nhật TBHS + sync KetquaLopHP2
                    // ====================================================

                    // (1) Cập nhật TBHS vào KetquaLopHP2DC
                    await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV)
                        .input('MaLHP', sql.NVarChar, maLHP)
                        .input('MaUser', sql.NVarChar, row.MaUser)
                        .input('TBHS', sql.Real, tbhs)
                        .query('UPDATE KetquaLopHP2DC SET TBHS = @TBHS WHERE MaSV = @MaSV AND MaLHP = @MaLHP AND MaUser = @MaUser');

                    // (2) Sync dữ liệu từ KetquaLopHP2DC sang KetquaLopHP2
                    const kq2Exists = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .query('SELECT 1 FROM KetquaLopHP2 WHERE MaSV = @MaSV AND MaLHP = @MaLHP');

                    const syncReq = new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, row.MaSV).input('MaLHP', sql.NVarChar, maLHP)
                        .input('C11', sql.Real, row.C11 !== undefined ? row.C11 : null)
                        .input('C21', sql.Real, row.C21 !== undefined ? row.C21 : null)
                        .input('C22', sql.Real, row.C22 !== undefined ? row.C22 : null)
                        .input('C23', sql.Real, row.C23 !== undefined ? row.C23 : null)
                        .input('C24', sql.Real, row.C24 !== undefined ? row.C24 : null)
                        .input('C25', sql.Real, row.C25 !== undefined ? row.C25 : null)
                        .input('TBHS', sql.Real, tbhs)
                        .input('CT1', sql.Real, row.CT1 !== undefined ? row.CT1 : null)
                        .input('CT2', sql.Real, row.CT2 !== undefined ? row.CT2 : null)
                        .input('DHP1', sql.Real, row.DHP1 !== undefined ? row.DHP1 : null)
                        .input('DHP1Bon', sql.Real, row.DHP1Bon !== undefined ? row.DHP1Bon : null)
                        .input('DHP1Chu', sql.NVarChar, row.DHP1Chu !== undefined ? row.DHP1Chu : null)
                        .input('DHP2', sql.Real, row.DHP2 !== undefined ? row.DHP2 : null)
                        .input('DHP2Bon', sql.Real, row.DHP2Bon !== undefined ? row.DHP2Bon : null)
                        .input('DHP2Chu', sql.NVarChar, row.DHP2Chu !== undefined ? row.DHP2Chu : null)
                        .input('DHP', sql.Real, row.DHP !== undefined ? row.DHP : null)
                        .input('DHPBon', sql.Real, row.DHPBon !== undefined ? row.DHPBon : null)
                        .input('DHPChu', sql.NVarChar, row.DHPChu !== undefined ? row.DHPChu : null)
                        .input('GhichuBangdiem', sql.NVarChar, row.GhichuBangdiem !== undefined ? row.GhichuBangdiem : null);

                    if (kq2Exists.recordset.length > 0) {
                        await syncReq.query(`UPDATE KetquaLopHP2 SET
                            C11 = @C11, C21 = @C21, C22 = @C22, C23 = @C23, C24 = @C24, C25 = @C25,
                            TBHS = @TBHS, CT1 = @CT1, CT2 = @CT2,
                            DHP1 = @DHP1, DHP1Bon = @DHP1Bon, DHP1Chu = @DHP1Chu,
                            DHP2 = @DHP2, DHP2Bon = @DHP2Bon, DHP2Chu = @DHP2Chu,
                            DHP = @DHP, DHPBon = @DHPBon, DHPChu = @DHPChu,
                            GhichuBangdiem = @GhichuBangdiem
                            WHERE MaSV = @MaSV AND MaLHP = @MaLHP`);
                    } else {
                        await syncReq.query(`INSERT INTO KetquaLopHP2
                            (MaLHP, MaSV, C11, C21, C22, C23, C24, C25, TBHS, CT1, CT2,
                             DHP1, DHP1Bon, DHP1Chu, DHP2, DHP2Bon, DHP2Chu, DHP, DHPBon, DHPChu, GhichuBangdiem)
                            VALUES (@MaLHP, @MaSV, @C11, @C21, @C22, @C23, @C24, @C25, @TBHS, @CT1, @CT2,
                             @DHP1, @DHP1Bon, @DHP1Chu, @DHP2, @DHP2Bon, @DHP2Chu, @DHP, @DHPBon, @DHPChu, @GhichuBangdiem)`);
                    }
                }

                updatedCount++;
            }

            // Cập nhật Daxacnhan + Dacongbo
            await new sql.Request(trans)
                .input('MaLHP', sql.NVarChar, maLHP)
                .query('UPDATE LopHP SET Daxacnhan = 1, Dacongbo = 1 WHERE MaLHP = @MaLHP');

            await trans.commit();

            const logDetail = recalcCount > 0
                ? `${tenHP || ''} - Tính TBHS + Sync cho ${updatedCount} SV, tái tính ĐHP + Sync 4 bảng cho ${recalcCount} SV có điểm Thi`
                : `${tenHP || ''} - Tính TBHS + Sync KetquaLopHP2 cho ${updatedCount} SV`;

            await writeLog(pool, req.user.maso,
                `Nhập điểm Lớp: ${tenLopHP || maLHP}`,
                'Đã xác nhận điểm', logDetail
            );

            const msg = recalcCount > 0
                ? `Xác nhận điểm thành công! Đã tính ĐTB KT và đồng bộ cho ${updatedCount} SV (${recalcCount} SV có tái tính ĐHP).`
                : `Xác nhận điểm thành công! Đã tính ĐTB KT và đồng bộ cho ${updatedCount} sinh viên.`;
            res.json({ message: msg });
        } catch (err) {
            console.error('API confirm-scores error:', err);
            res.status(500).json({ message: 'Lỗi server khi xác nhận điểm.' });
        }
    });

    // ========================================
    // GET /attendance-schedule/:maLHP
    // Lấy danh sách lịch học (TKB) để tạo combobox "Ngày"
    // ========================================
    router.get('/attendance-schedule/:maLHP', async (req, res) => {
        const { maLHP } = req.params;
        try {
            const pool = await poolPromise;
            // Lấy các buổi học đã có lịch trong TKB
            const result = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(`
                    SELECT DISTINCT Ngay, Tiet, Sotiet
                    FROM TKB
                    WHERE MaLHP = @MaLHP AND Ngay IS NOT NULL
                    ORDER BY Ngay ASC, Tiet ASC
                `);

            // Xử lý logic Buổi, Thứ theo yêu cầu ở frontend giúp trả về array object dễ xài hơn
            // Buổi: Tiet <= 6 (Sáng: 0), Tiet >= 7 & < 13 (Chiều: 1), Tiet >= 13 (Tối: 2)
            // Thứ: parse từ Ngay
            const schedule = result.recordset.map(item => {
                let buoiId = 0;
                let buoiText = 'Sáng';
                if (item.Tiet >= 13) { buoiId = 2; buoiText = 'Tối'; }
                else if (item.Tiet >= 7) { buoiId = 1; buoiText = 'Chiều'; }

                const date = new Date(item.Ngay);
                const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
                const dayOfWeekText = days[date.getDay()];

                // Format: YYYY-MM-DD
                const yyyy = date.getFullYear();
                const mm = String(date.getMonth() + 1).padStart(2, '0');
                const dd = String(date.getDate()).padStart(2, '0');
                const dateString = Array.isArray(item.Ngay) ? item.Ngay.join('-') : `${yyyy}-${mm}-${dd}`; // Fallback for sql native Date parsing
                const displayDate = `${dd}/${mm}/${yyyy}`;

                return {
                    id: `${dateString}_${buoiId}`, // Unique id for combobox binding
                    Ngay: dateString,       // YYYY-MM-DD for API parameter
                    displayDate,            // DD/MM/YYYY for UI display
                    Buoi: buoiId,
                    BuoiText: buoiText,
                    Thu: dayOfWeekText,
                    Tiet: item.Tiet,
                    Sotiet: item.Sotiet,
                    Label: `${displayDate} (${buoiText} - ${dayOfWeekText})`
                };
            });

            res.json(schedule);
        } catch (err) {
            console.error('API attendance-schedule error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy lịch học.' });
        }
    });

    // ========================================
    // GET /attendance-report/:maLHP
    // Lấy DS sinh viên + TOÀN BỘ dữ liệu Điểm danh để tạo report Tổng hợp
    // ========================================
    router.get('/attendance-report/:maLHP', async (req, res) => {
        const { maLHP } = req.params;
        try {
            const pool = await poolPromise;

            // 1. Lấy tất cả sinh viên trong lớp
            const svResult = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(`
                    SELECT SV.MaSV, SV.Tinhtrang, SV.Maso, SV.Holot, SV.Ten
                    FROM SinhvienLopHP SVLHP
                    JOIN Sinhvien SV ON SVLHP.MaSV = SV.MaSV
                    WHERE SVLHP.MaLHP = @MaLHP
                    ORDER BY SV.Tinhtrang ASC, SV.Ten ASC, SV.Holot ASC, SV.Ngaysinh ASC
                `);

            // 2. Lấy toàn bộ dữ liệu Điểm danh có nghỉ
            const ddResult = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .query(`
                    SELECT DD.MaSV, DD.Ngay, DD.Buoi, DD.Sotietvang, DD.Phep
                    FROM Diemdanh DD
                    WHERE DD.MaLHP = @MaLHP AND DD.Sotietvang > 0
                    ORDER BY DD.Ngay ASC, DD.Buoi ASC
                `);

            // 3. Lấy danh sách ngày DISTINCT có phát sinh nghỉ
            const datesSet = new Set();
            ddResult.recordset.forEach(row => {
                if (row.Ngay) {
                    datesSet.add(new Date(row.Ngay).toISOString().split('T')[0]);
                }
            });
            const dates = [...datesSet].sort();

            // 4. Gom nhóm absences theo sinh viên
            const absMap = {};
            const tongMap = {};

            ddResult.recordset.forEach(row => {
                const maSV = row.MaSV;
                const dateKey = new Date(row.Ngay).toISOString().split('T')[0];

                if (!absMap[maSV]) absMap[maSV] = {};
                if (!absMap[maSV][dateKey]) absMap[maSV][dateKey] = [];
                absMap[maSV][dateKey].push({
                    Buoi: row.Buoi,
                    Sotietvang: row.Sotietvang,
                    Phep: row.Phep,
                });

                if (!tongMap[maSV]) tongMap[maSV] = { coPhep: 0, khongPhep: 0 };
                if (row.Phep === 1) {
                    tongMap[maSV].coPhep += row.Sotietvang || 0;
                } else {
                    tongMap[maSV].khongPhep += row.Sotietvang || 0;
                }
            });

            // 5. Build response
            const students = svResult.recordset.map(sv => ({
                MaSV: sv.MaSV,
                Maso: sv.Maso,
                Holot: sv.Holot,
                Ten: sv.Ten,
                Tinhtrang: sv.Tinhtrang,
                absences: absMap[sv.MaSV] || {},
                TongCoPhep: tongMap[sv.MaSV]?.coPhep || 0,
                TongKhongPhep: tongMap[sv.MaSV]?.khongPhep || 0,
            }));

            res.json({ dates, students });
        } catch (err) {
            console.error('API attendance-report error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu điểm danh tổng hợp.' });
        }
    });

    // ========================================
    // Lấy DS sinh viên + dữ liệu Điểm danh của buổi cụ thể
    // ========================================
    router.get('/attendance-students/:maLHP', async (req, res) => {
        const { maLHP } = req.params;
        const { ngay, buoi } = req.query; // ngay: YYYY-MM-DD, buoi: 0/1/2

        if (!ngay || buoi === undefined) {
            return res.status(400).json({ message: 'Thiếu ngày hoặc buổi để điểm danh.' });
        }

        try {
            const pool = await poolPromise;
            // JOIN SinhvienLopHP, Sinhvien.
            // LEFT JOIN Diemdanh với MaLHP, MaSV, Ngay, Buoi
            const result = await pool.request()
                .input('MaLHP', sql.NVarChar, maLHP)
                .input('Ngay', sql.DateTime, new Date(ngay))
                .input('Buoi', sql.Int, parseInt(buoi))
                .query(`
                SELECT
                SV.MaSV, SV.Tinhtrang, SV.Maso, SV.Holot, SV.Ten,
                    SVLHP.MaLHP,
                    ISNULL(DD.Tiet1, 0) AS Tiet1,
                    ISNULL(DD.Tiet2, 0) AS Tiet2,
                    ISNULL(DD.Tiet3, 0) AS Tiet3,
                    ISNULL(DD.Tiet4, 0) AS Tiet4,
                    ISNULL(DD.Tiet5, 0) AS Tiet5,
                    ISNULL(DD.Phep, 0) AS Phep,
                    ISNULL(DD.Lydo, '') AS Lydo,
                    ISNULL(DD.Sotietvang, 0) AS Sotietvang,
                    ISNULL((SELECT SUM(ISNULL(DD2.Sotietvang, 0)) FROM Diemdanh DD2 WHERE DD2.MaSV = SVLHP.MaSV AND DD2.MaLHP = SVLHP.MaLHP), 0) AS TongTietNghi
                    FROM SinhvienLopHP SVLHP
                    JOIN Sinhvien SV ON SVLHP.MaSV = SV.MaSV
                    LEFT JOIN Diemdanh DD ON SVLHP.MaSV = DD.MaSV 
                        AND SVLHP.MaLHP = DD.MaLHP 
                        AND CAST(DD.Ngay AS DATE) = CAST(@Ngay AS DATE) 
                        AND ISNULL(DD.Buoi, 0) = @Buoi
                    WHERE SVLHP.MaLHP = @MaLHP
                    ORDER BY SV.Tinhtrang ASC, SV.Ten ASC, SV.Holot ASC
                    `);

            res.json(result.recordset);
        } catch (err) {
            console.error('API attendance-students error:', err);
            res.status(500).json({ message: 'Lỗi server khi lấy danh sách sinh viên điểm danh.' });
        }
    });

    // ========================================
    // POST /save-attendance
    // Lưu Điểm danh cho sinh viên
    // ========================================
    router.post('/save-attendance', async (req, res) => {
        const { maLHP, tenLopHP, tenHP, ngay, buoi, label, students } = req.body;

        if (!maLHP || !ngay || buoi === undefined || !students) {
            return res.status(400).json({ message: 'Thiếu tham số bắt buộc để lưu điểm danh.' });
        }

        try {
            const pool = await poolPromise;
            const trans = new sql.Transaction(pool);
            await trans.begin();

            let count = 0;
            const processedStudents = [];

            for (const sv of students) {
                // Điểm danh array chỉ trả về sv có điểm danh
                const { MaSV, Tiet1, Tiet2, Tiet3, Tiet4, Tiet5, Phep, Lydo, Sotietvang } = sv;

                // Mặc dù user check/uncheck, chúng ta luôn có state, save data or remove it if all 0? 
                // We'll just upsert the record since the request typically sends only changed/checked students, 
                // or if we send all students, we just upsert. If they uncheck all, we update it to 0s or delete. Upsert is safer.

                const checkReq = new sql.Request(trans)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .input('MaLHP', sql.NVarChar, maLHP)
                    .input('Ngay', sql.DateTime, new Date(ngay))
                    .input('Buoi', sql.Int, parseInt(buoi));

                const exists = await checkReq.query(`
                    SELECT 1 FROM Diemdanh 
                    WHERE MaSV = @MaSV AND MaLHP = @MaLHP 
                    AND CAST(Ngay AS DATE) = CAST(@Ngay AS DATE) 
                    AND ISNULL(Buoi, 0) = @Buoi
                    `);

                const actionReq = new sql.Request(trans)
                    .input('MaSV', sql.NVarChar, MaSV)
                    .input('MaLHP', sql.NVarChar, maLHP)
                    .input('Ngay', sql.DateTime, new Date(ngay))
                    .input('Buoi', sql.Int, parseInt(buoi))
                    .input('Tiet1', sql.Int, Tiet1 ? 1 : 0)
                    .input('Tiet2', sql.Int, Tiet2 ? 1 : 0)
                    .input('Tiet3', sql.Int, Tiet3 ? 1 : 0)
                    .input('Tiet4', sql.Int, Tiet4 ? 1 : 0)
                    .input('Tiet5', sql.Int, Tiet5 ? 1 : 0)
                    .input('Phep', sql.Int, Phep ? 1 : 0)
                    .input('Lydo', sql.NVarChar, Lydo || '')
                    .input('Sotietvang', sql.Int, Sotietvang || 0);

                if (exists.recordset.length > 0) {
                    await actionReq.query(`
                        UPDATE Diemdanh
                        SET Tiet1 = @Tiet1, Tiet2 = @Tiet2, Tiet3 = @Tiet3, Tiet4 = @Tiet4, Tiet5 = @Tiet5,
                    Phep = @Phep, Lydo = @Lydo, Sotietvang = @Sotietvang
                        WHERE MaSV = @MaSV AND MaLHP = @MaLHP 
                        AND CAST(Ngay AS DATE) = CAST(@Ngay AS DATE) 
                        AND ISNULL(Buoi, 0) = @Buoi
                    `);
                } else {
                    // Mới thêm
                    if (Sotietvang > 0 || Phep > 0) {
                        await actionReq.query(`
                            INSERT INTO Diemdanh(MaSV, MaLHP, Ngay, Buoi, Tiet1, Tiet2, Tiet3, Tiet4, Tiet5, Phep, Lydo, Sotietvang)
                VALUES(@MaSV, @MaLHP, @Ngay, @Buoi, @Tiet1, @Tiet2, @Tiet3, @Tiet4, @Tiet5, @Phep, @Lydo, @Sotietvang)
                    `);
                    }
                }

                if (Sotietvang > 0 || Phep > 0) {
                    // Lấy Maso cho log
                    const masoResult = await new sql.Request(trans)
                        .input('MaSV', sql.NVarChar, MaSV)
                        .query('SELECT Maso FROM Sinhvien WHERE MaSV = @MaSV');
                    processedStudents.push(masoResult.recordset[0]?.Maso || MaSV);
                    count++;
                } else if (exists.recordset.length > 0 && Sotietvang === 0 && Phep === 0) {
                    // Optionally, if they unchecked everything, delete the row
                    await actionReq.query(`
                        DELETE FROM Diemdanh 
                        WHERE MaSV = @MaSV AND MaLHP = @MaLHP 
                        AND CAST(Ngay AS DATE) = CAST(@Ngay AS DATE) 
                        AND ISNULL(Buoi, 0) = @Buoi
                    `);
                }
            }

            // Theo form modal-diem-danh-1.md, ta cần lấy tổng số tiết nghỉ update vào SinhvienLopHP? - Thực ra không, 
            // modal-diem-danh bảo Sotietvang lưu vào table Diemdanh thôi (Phase 3).
            // Ở GET /students/:maLHP có query sum(Sotietvang) group by MaSV, MaLHP.

            await trans.commit();

            const ghiChuLog = `${tenHP || ''} - ${count} SV vắng: ${processedStudents.join(', ')}`;
            await writeLog(pool, req.user.maso,
                `Điểm danh SV: ${tenLopHP || maLHP}`,
                `${label || 'Ngày học'}`,
                ghiChuLog
            );

            res.json({ message: `Lưu điểm danh thành công!`, count });
        } catch (err) {
            console.error('API save-attendance error:', err);
            res.status(500).json({ message: 'Lỗi server khi lưu điểm danh.' });
        }
    });

    return router;
};
