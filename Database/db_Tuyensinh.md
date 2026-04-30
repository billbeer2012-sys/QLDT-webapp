# Table Components

## *AdmissionsPage.jsx, QuanLyDotXetTuyenPage.jsx, [admissions.js](http://admissions.js), dotxettuyen.js*

## **\#1.**/\* Table **\[Sinhvien\]    Script: 17/3/2025 \*\*\*\*\*\*/**

CREATE TABLE \[dbo\].\[Sinhvien\](  
	\[MaSV\] \[nvarchar\](12) NOT NULL,  
	\[Maso\] \[nvarchar\](50) NULL,  
	\[Matkhau\] \[nvarchar\](50) NULL,  
	\[TT\] \[int\] NULL,  
	\[Holot\] \[nvarchar\](50) NULL,  
	\[Ten\] \[nvarchar\](20) NULL,  
	\[Tenthuonggoi\] \[nvarchar\](50) NULL,  
	\[Ngaysinh1\] \[nvarchar\](12) NULL,  
	\[Ngaysinh\] \[datetime\] NULL,  
	\[Noisinh\] \[nvarchar\](250) NULL,  
	\[Gioitinh\] \[bit\] NULL,  
	\[Hokhau\] \[nvarchar\](250) NULL,  
	\[Nguyenquan\] \[nvarchar\](250) NULL,  
	\[MaHKdau\] \[nvarchar\](10) NULL,  
	\[Diachi\] \[nvarchar\](250) NULL,  
	\[Dienthoai\] \[nvarchar\](250) NULL,  
	\[MaDT\] \[nvarchar\](10) NULL,  
	\[MaTG\] \[nvarchar\](10) NULL,  
	\[MaDTCS\] \[nvarchar\](10) NULL,  
	\[MaKV\] \[nvarchar\](10) NULL,  
	\[MaDCS\] \[nvarchar\](10) NULL,  
	\[MaTPGD\] \[nvarchar\](10) NULL,  
	\[MaDD\] \[nvarchar\](10) NULL,  
	\[MaL\] \[nvarchar\](10) NULL,  
	\[NgayDoanTN\] \[nvarchar\](12) NULL,  
	\[NgayDangCS\] \[nvarchar\](12) NULL,  
	\[NgayDangCSCT\] \[nvarchar\](50) NULL,  
	\[Tuoidoi\] \[int\] NULL,  
	\[Tuoidang\] \[int\] NULL,  
	\[Tuoidoan\] \[int\] NULL,  
	\[SoCMND\] \[nvarchar\](50) NULL,  
	\[NgaycapCMND\] \[datetime\] NULL,  
	\[NoicapCMND\] \[nvarchar\](100) NULL,  
	\[Khenthuong\] \[nvarchar\](50) NULL,  
	\[Sotaikhoan\] \[nvarchar\](200) NULL,  
	\[Ghichu\] \[nvarchar\](300) NULL,  
	\[Khoi\] \[nvarchar\](5) NULL,  
	\[SBDThiDH\] \[nvarchar\](10) NULL,  
	\[Mon1\] \[real\] NULL,  
	\[Mon2\] \[real\] NULL,  
	\[Mon3\] \[real\] NULL,  
	\[Tong\] \[real\] NULL,  
	\[Thuong\] \[real\] NULL,  
	\[DiemUt\] \[real\] NULL,  
	\[TrinhdoVH\] \[nvarchar\](30) NULL,  
	\[Hinh\_anh\] \[image\] NULL,  
	\[DiachiNoitru\] \[nvarchar\](250) NULL,  
	\[DiachiNgoaitru\] \[nvarchar\](250) NULL,  
	\[Ngaytamtru\] \[datetime\] NULL,  
	\[Hinhthuctamtru\] \[nvarchar\](50) NULL,  
	\[Diachitamtru\] \[nvarchar\](250) NULL,  
	\[Dienthoaitamtru\] \[nvarchar\](250) NULL,  
	\[Chunhatamtru\] \[nvarchar\](250) NULL,  
	\[Ghichutamtru\] \[nvarchar\](250) NULL,  
	\[HotenBo\] \[nvarchar\](200) NULL,  
	\[NghenghiepBo\] \[nvarchar\](200) NULL,  
	\[GhichuBo\] \[nvarchar\](200) NULL,  
	\[HotenMe\] \[nvarchar\](200) NULL,  
	\[NghenghiepMe\] \[nvarchar\](200) NULL,  
	\[GhichuMe\] \[nvarchar\](200) NULL,  
	\[Sovaoso\] \[nvarchar\](50) NULL,  
	\[Sohieu\] \[nvarchar\](50) NULL,  
	\[Nguoiky\] \[nvarchar\](100) NULL,  
	\[Ngayky\] \[datetime\] NULL,  
	\[QD\] \[nvarchar\](50) NULL,  
	\[NgaykyQD\] \[datetime\] NULL,  
	\[NguoikyQD\] \[nvarchar\](50) NULL,  
	\[Noilamviec\] \[nvarchar\](250) NULL,  
	\[Nhanxet\] \[nvarchar\](200) NULL,  
	\[Nguyenvong\] \[nvarchar\](200) NULL,  
	\[DTBTL\] \[real\] NULL,  
	\[DTBTLBon\] \[real\] NULL,  
	\[SotinchiTL\] \[real\] NULL,  
	\[DiemRLTL\] \[real\] NULL,  
	\[GhichuHV\] \[nvarchar\](200) NULL,  
	\[Totnghiep\] \[int\] NULL,  
	\[Hangtotnghiep\] \[nvarchar\](50) NULL,  
	\[ChangePass\] \[int\] NULL,  
	\[Email\] \[nvarchar\](200) NULL,  
	\[Fld01\] \[nvarchar\](250) NULL,  
	\[Fld02\] \[datetime\] NULL,  
	\[Fld03\] \[int\] NULL,  
	\[Fld04\] \[bit\] NULL,  
	\[Tinhtrang\] \[int\] NULL,  
	\[MaCNG\] \[nvarchar\](10) NULL,  
	\[TrinhdoNN\] \[nvarchar\](50) NULL,  
	\[Coquancongtac\] \[nvarchar\](200) NULL,  
	\[Chucvucongtac\] \[nvarchar\](100) NULL,  
	\[TruongdaotaoDH\] \[nvarchar\](200) NULL,  
	\[NganhdaotaoDH\] \[nvarchar\](100) NULL,  
	\[HedaotaoDH\] \[nvarchar\](100) NULL,  
	\[NamtotnghiepDH\] \[nvarchar\](50) NULL,  
	\[XeploaitotnghiepDH\] \[nvarchar\](50) NULL,  
	\[Fld05\] \[nvarchar\](250) NULL,  
	\[Fld06\] \[bit\] NULL,  
	\[QDTrungtuyen\] \[nvarchar\](200) NULL,  
	\[QDDetai\] \[nvarchar\](200) NULL,  
	\[NgayQDDetai\] \[datetime\] NULL,  
	\[TenDetai\] \[nvarchar\](500) NULL,  
	\[TenDetaiEN\] \[nvarchar\](500) NULL,  
	\[MaGVHD\] \[nvarchar\](10) NULL,  
	\[GhichuDetai\] \[nvarchar\](200) NULL,  
	\[BaoveLV\] \[int\] NULL,  
	\[GhichuBaoveLV\] \[nvarchar\](200) NULL,  
	\[MaQT\] \[nvarchar\](10) NULL,  
	\[MaHKTN\] \[nvarchar\](10) NULL,  
	\[MaQDTN\] \[nvarchar\](10) NULL,  
	\[GhichuDSTN\] \[nvarchar\](200) NULL,  
	\[Chuyennganh\] \[nvarchar\](200) NULL,  
	\[Dangnhap\] \[int\] NULL,  
	\[DkKehoach\] \[int\] NULL,  
	\[DkHoclai\] \[int\] NULL,  
	\[DkHoccaithien\] \[int\] NULL,  
	\[DkTudo\] \[int\] NULL,  
	\[GhichuTKSV\] \[nvarchar\](200) NULL,  
	\[Noibo\] \[bit\] NULL,  
	\[Fld07\] \[nvarchar\](250) NULL,  
	\[Fld08\] \[bit\] NULL,  
	\[Fld09\] \[bit\] NULL,  
	\[GhichuDieukienTN\] \[nvarchar\](200) NULL,  
	\[HabacTN\] \[nvarchar\](200) NULL,  
	\[KLTN\] \[bit\] NULL,  
	\[GhichuKLTNXet\] \[nvarchar\](200) NULL,  
	\[GhichuKLTNDetai\] \[nvarchar\](200) NULL,  
	\[MaSVgoc\] \[nvarchar\](12) NOT NULL,  
	\[MaTS\] \[nvarchar\](12) NULL,  
	\[GhichuDangkyCN\] \[nvarchar\](200) NULL,  
	\[TruongdaotaoTHS\] \[nvarchar\](200) NULL,  
	\[NganhdaotaoTHS\] \[nvarchar\](100) NULL,  
	\[HedaotaoTHS\] \[nvarchar\](100) NULL,  
	\[NamtotnghiepTHS\] \[nvarchar\](50) NULL,  
	\[XeploaitotnghiepTHS\] \[nvarchar\](50) NULL,  
	\[MaTSXT\] \[nvarchar\](12) NULL,  
	\[Fld10\] \[nvarchar\](250) NULL,  
	\[MaGVHD2\] \[nvarchar\](10) NULL,  
	\[BaoveLA\] \[int\] NULL,  
	\[GhichuBaoveLA\] \[nvarchar\](200) NULL,  
	\[Fld11\] \[nvarchar\](10) NULL,  
	\[XeploaiTL\] \[nvarchar\](50) NULL,  
	\[SoHPThilai\] \[int\] NULL,  
	\[SolanKLHabacXL\] \[int\] NULL,  
	\[GhichuTKTK\] \[nvarchar\](200) NULL,  
	\[DTB\] \[real\] NULL,  
	\[DTBBon\] \[real\] NULL,  
	\[Xeploai\] \[nvarchar\](50) NULL,  
	\[Miengiam\] \[real\] NULL,  
	\[Hocphithang\] \[int\] NULL,  
	\[TTN\] \[bit\] NULL,  
	\[GhichuTTNXet\] \[nvarchar\](200) NULL,  
	\[DiemKLTN\] \[real\] NULL,  
	\[GhichuKLTNDiem\] \[nvarchar\](200) NULL,  
	\[DTBTN\] \[real\] NULL,  
	\[XeploaiTN\] \[nvarchar\](50) NULL,  
	\[MaCVSV\] \[nvarchar\](10) NULL,  
 CONSTRAINT \[PK\_SinhVien\] PRIMARY KEY CLUSTERED   
(  
	\[MaSV\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\] TEXTIMAGE\_ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  CONSTRAINT \[DF\_Sinhvien\_Totnghiep\]  DEFAULT (0) FOR \[Totnghiep\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  CONSTRAINT \[DF\_Sinhvien\_ChangePass\]  DEFAULT (1) FOR \[ChangePass\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  CONSTRAINT \[DF\_\_Sinhvien\_\_Tinhtr\_\_16E43C86\]  DEFAULT (0) FOR \[Tinhtrang\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  CONSTRAINT \[DF\_\_Sinhvien\_\_BaoveL\_\_0D25C822\]  DEFAULT (0) FOR \[BaoveLV\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  CONSTRAINT \[DF\_\_Sinhvien\_\_Dangnh\_\_456A2145\]  DEFAULT (1) FOR \[Dangnhap\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  DEFAULT (0) FOR \[KLTN\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  DEFAULT ((0)) FOR \[BaoveLA\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] ADD  DEFAULT ((0)) FOR \[TTN\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_Chinhsach\] FOREIGN KEY(\[MaDCS\])  
REFERENCES \[dbo\].\[Chinhsach\] (\[MaDCS\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_Chinhsach\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_ChucvuSV\] FOREIGN KEY(\[MaCVSV\])  
REFERENCES \[dbo\].\[ChucvuSV\] (\[MaCVSV\])  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_ChucvuSV\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_Dantoc\] FOREIGN KEY(\[MaDT\])  
REFERENCES \[dbo\].\[Dantoc\] (\[MaDT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_Dantoc\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_DTCS\] FOREIGN KEY(\[MaDTCS\])  
REFERENCES \[dbo\].\[DTCS\] (\[MaDTCS\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_DTCS\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_Khuvuc\] FOREIGN KEY(\[MaKV\])  
REFERENCES \[dbo\].\[Khuvuc\] (\[MaKV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_Khuvuc\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_SinhVien\_Lop\] FOREIGN KEY(\[MaL\])  
REFERENCES \[dbo\].\[Lop\] (\[MaL\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_SinhVien\_Lop\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_SinhVien\_Quoctich\] FOREIGN KEY(\[MaQT\])  
REFERENCES \[dbo\].\[Quoctich\] (\[MaQT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_SinhVien\_Quoctich\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_SinhVien\_QuyetdinhTN\] FOREIGN KEY(\[MaQDTN\])  
REFERENCES \[dbo\].\[QuyetdinhTN\] (\[MaQDTN\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_SinhVien\_QuyetdinhTN\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH CHECK ADD  CONSTRAINT \[FK\_Sinhvien\_Tbl01\] FOREIGN KEY(\[Fld11\])  
REFERENCES \[dbo\].\[Tbl01\] (\[PKTbl01\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_Tbl01\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_TonGiao\] FOREIGN KEY(\[MaTG\])  
REFERENCES \[dbo\].\[Tongiao\] (\[MaTG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_TonGiao\]  
GO

ALTER TABLE \[dbo\].\[Sinhvien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Sinhvien\_TPGD\] FOREIGN KEY(\[MaTPGD\])  
REFERENCES \[dbo\].\[TPGD\] (\[MaTPGD\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Sinhvien\] CHECK CONSTRAINT \[FK\_Sinhvien\_TPGD\]  
GO

## \#2**.**/\* Table \[ThisinhXT\]    Script Date: 25/07/2025 2:48:05 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[ThisinhXT\](  
	\[MaTSXT\] \[nvarchar\](12) NOT NULL,  
	\[Maso\] \[nvarchar\](50) NULL,  
	\[Holot\] \[nvarchar\](100) NULL,  
	\[Ten\] \[nvarchar\](50) NULL,  
	\[Ngaysinh\] \[datetime\] NULL,  
	\[Noisinh\] \[nvarchar\](200) NULL,  
	\[Gioitinh\] \[bit\] NULL,  
	\[Hokhau\] \[nvarchar\](200) NULL,  
	\[NamTN\] \[int\] NULL,  
	\[MaTHPT\] \[nvarchar\](10) NULL,  
	\[Diachi\] \[nvarchar\](200) NULL,  
	\[Dienthoai\] \[nvarchar\](100) NULL,  
	\[Email\] \[nvarchar\](100) NULL,  
	\[SoCMND\] \[nvarchar\](50) NULL,  
	\[NgaycapCMND\] \[datetime\] NULL,  
	\[NoicapCMND\] \[nvarchar\](100) NULL,  
	\[TT\] \[int\] NULL,  
	\[Trungtuyen\] \[int\] NULL,  
	\[Nhaphoc\] \[int\] NULL,  
	\[Phanlop\] \[int\] NULL,  
	\[MaDT\] \[nvarchar\](10) NULL,  
	\[MaTG\] \[nvarchar\](10) NULL,  
	\[MaDTCS\] \[nvarchar\](10) NULL,  
	\[MaKV\] \[nvarchar\](10) NULL,  
	\[MaDXT\] \[nvarchar\](10) NULL,  
	\[Ghichu\] \[nvarchar\](200) NULL,  
	\[GhichuXettuyen\] \[nvarchar\](200) NULL,  
	\[GhichuNhaphoc\] \[nvarchar\](200) NULL,  
	\[Sotien\] \[int\] NULL,  
	\[MaKPXTs\] \[nvarchar\](200) NULL,  
	\[Miengiam\] \[int\] NULL,  
	\[MaNG\] \[nvarchar\](10) NULL,  
	\[MaTHXT\] \[nvarchar\](10) NULL,  
	\[MaTCXT\] \[nvarchar\](10) NULL,  
	\[TongDXT\] \[real\] NULL,  
	\[DTBXT\] \[real\] NULL,  
	\[Hinh\_anh\] \[image\] NULL,  
	\[DiemUT\] \[real\] NULL,  
	\[MaQDTT\] \[nvarchar\](10) NULL,  
	\[GhichuTrungtuyen\] \[nvarchar\](200) NULL,  
	\[ThongbaoTrungtuyen\] \[bit\] NULL,  
	\[ThoigianThongbaoTrungtuyen\] \[datetime\] NULL,  
	\[Fld01\] \[nvarchar\](250) NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTSXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\] TEXTIMAGE\_ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] ADD  DEFAULT (0) FOR \[ThongbaoTrungtuyen\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_Dantoc\] FOREIGN KEY(\[MaDT\])  
REFERENCES \[dbo\].\[Dantoc\] (\[MaDT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_Dantoc\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_DotXT\] FOREIGN KEY(\[MaDXT\])  
REFERENCES \[dbo\].\[DotXT\] (\[MaDXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_DotXT\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_DTCS\] FOREIGN KEY(\[MaDTCS\])  
REFERENCES \[dbo\].\[DTCS\] (\[MaDTCS\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_DTCS\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_Khuvuc\] FOREIGN KEY(\[MaKV\])  
REFERENCES \[dbo\].\[Khuvuc\] (\[MaKV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_Khuvuc\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_QuyetdinhTT\] FOREIGN KEY(\[MaQDTT\])  
REFERENCES \[dbo\].\[QuyetdinhTT\] (\[MaQDTT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_QuyetdinhTT\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_Tongiao\] FOREIGN KEY(\[MaTG\])  
REFERENCES \[dbo\].\[Tongiao\] (\[MaTG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_Tongiao\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_ThisinhXT\_TruongTHPT\] FOREIGN KEY(\[MaTHPT\])  
REFERENCES \[dbo\].\[TruongTHPT\] (\[MaTHPT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXT\] CHECK CONSTRAINT \[FK\_ThisinhXT\_TruongTHPT\]  
GO

## \#3**.**/\* Table \[db\_ThisinhXTnopHoso\]    Script Date: 03/08/2025 9:37:53 AM \*\*\*\*\*\***Phát sinh  mới \***/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[db\_ThisinhXTnopHoso\](  
	\[MaTSXT\] \[nvarchar\](12) NOT NULL,  
	\[hs1\] \[bit\] NULL,  
	\[hs2\] \[bit\] NULL,  
	\[hs3\] \[bit\] NULL,  
	\[hs4\] \[bit\] NULL,  
	\[hs5\] \[bit\] NULL,  
	\[hs6\] \[bit\] NULL,  
	\[hs7\] \[bit\] NULL,  
	\[hs8\] \[bit\] NULL,  
	\[hs9\] \[bit\] NULL,  
	\[hs10\] \[bit\] NULL,  
	\[hs11\] \[bit\] NULL,  
	\[hs12\] \[bit\] NULL,  
	\[hs13\] \[nvarchar\](100) NULL,  
	\[hs14\] \[bit\] NULL,  
	\[hs15\] \[bit\] NULL,  
	\[hs16\] \[bit\] NULL,  
	\[GhiChu\] \[nvarchar\](200) NULL,  
	\[NopOnline\] \[bit\] NULL,  
	\[MaTiepCan\] \[nvarchar\](4) NULL,  
	\[SoDT\] \[nvarchar\](50) NULL,  
	\[NguoiNhan\] \[nvarchar\](20) NULL,  
	\[NgayNhan\] \[datetime\] NULL,  
	\[NguoiSua\] \[nvarchar\](20) NULL,  
	\[NgaySua\] \[datetime\] NULL,  
	\[LPsochungtu\] \[int\] IDENTITY(1,1) NOT NULL,  
	\[LPsotien\] \[int\] NULL,  
	\[LPnoidungthu\] \[nvarchar\](100) NULL,  
	\[LPnguoinop\] \[nvarchar\](50) NULL,  
	\[LPnguoithu\] \[nvarchar\](100) NULL,  
	\[LPngaythu\] \[datetime\] NULL,  
	\[LPviettelPay\] \[bit\] NULL,  
	\[XLhanhkiem\] \[nchar\](1) NULL,  
	\[NguoiXT\] \[nvarchar\](20) NULL,  
	\[NgayXT\] \[datetime\] NULL,  
	\[RaSoat\] \[nchar\](1) NULL,  
	\[NguoiRasoat\] \[nvarchar\](20) NULL,  
	\[NgayRasoat\] \[datetime\] NULL,  
	\[Mon1\] \[real\] NULL,  
	\[Mon2\] \[real\] NULL,  
	\[Mon3\] \[real\] NULL,  
	\[DiemUT\] \[real\] NULL,  
	\[DiemXT\] \[real\] NULL,  
	\[Tuyenthang\] \[bit\] NULL,  
	\[DongPhuc\_SL\] \[tinyint\] NULL,  
	\[DongPhuc\_Tien\] \[int\] NULL,  
	\[DoGDTC\_SL\] \[tinyint\] NULL,  
	\[DoGDTC\_Tien\] \[int\] NULL,  
	\[BHtoandien\_Tien\] \[int\] NULL,  
	\[KhamSK\_Tien\] \[int\] NULL,  
	\[Nguoithu\_LPnhaphoc\] \[nvarchar\](200) NULL,  
	\[Ngaythu\_LPnhaphoc\] \[datetime\] NULL,  
	\[NoidungThu\_LPnhaphoc\] \[nvarchar\](300) NULL,  
	\[LinkHoso\] \[nvarchar\](max) NULL,  
 CONSTRAINT \[PK\_db\_ThisinhXTnopHoso\] PRIMARY KEY CLUSTERED   
(  
	\[MaTSXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[db\_ThisinhXTnopHoso\]  WITH CHECK ADD  CONSTRAINT \[FK\_db\_ThisinhXTnopHoso\_ThisinhXT\] FOREIGN KEY(\[MaTSXT\])  
REFERENCES \[dbo\].\[ThisinhXT\] (\[MaTSXT\])  
ON UPDATE CASCADE  
ON DELETE CASCADE  
GO

ALTER TABLE \[dbo\].\[db\_ThisinhXTnopHoso\] CHECK CONSTRAINT \[FK\_db\_ThisinhXTnopHoso\_ThisinhXT\]  
GO

## \#4./\* Table \[DotXT\]    Script Date: 07/10/2025 9:24:16 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[DotXT\](  
	\[MaDXT\] \[nvarchar\](10) NOT NULL,  
	\[DotXT\] \[nvarchar\](200) NOT NULL,  
	\[Ma\_DXT\] \[nvarchar\](50) NOT NULL,  
	\[Ghichu\] \[nvarchar\](200) NULL,  
	\[PhuongthucXT\] \[nvarchar\](200) NULL,  
	\[Ngayketthuc\] \[datetime\] NULL,  
	\[NgayXetTuyen\] \[datetime\] NULL,  
	\[NgayBDthutuc\] \[datetime\] NULL,  
	\[NgayKTthutuc\] \[datetime\] NULL,  
	\[NgayNhapHoc\] \[datetime\] NULL,  
	\[DiadiemNhaphoc\] \[nvarchar\](250) NULL,  
	\[DiadiemThutuc\] \[nvarchar\](250) NULL,  
	\[Lock\] \[bit\] NULL,  
	\[Hidden\] \[bit\] NULL,  
 CONSTRAINT \[PK\_\_DotXT\_\_786AA25E\] PRIMARY KEY CLUSTERED   
(  
	\[MaDXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[DotXT\] ADD  CONSTRAINT \[DF\_DotXT\_Lock\]  DEFAULT ((0)) FOR \[Lock\]  
GO

ALTER TABLE \[dbo\].\[DotXT\] ADD  CONSTRAINT \[DF\_DotXT\_Hidden\]  DEFAULT ((0)) FOR \[Hidden\]  
GO

## \#5**.**/\* Table \[ThisinhXTNguyenvongXT\]    Script Date: 03/08/2025 9:44:10 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[ThisinhXTNguyenvongXT\](  
	\[MaTSXT\] \[nvarchar\](12) NOT NULL,  
	\[MaNVXT\] \[int\] NOT NULL,  
	\[MaNG\] \[nvarchar\](10) NULL,  
	\[MaTHXT\] \[nvarchar\](10) NULL,  
	\[MaTCXT\] \[nvarchar\](10) NULL,  
	\[TongDXT\] \[real\] NULL,  
	\[DTBXT\] \[real\] NULL,  
	\[Trungtuyen\] \[int\] NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTSXT\] ASC,  
	\[MaNVXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_Nganhhoc\] FOREIGN KEY(\[MaNG\])  
REFERENCES \[dbo\].\[Nganhhoc\] (\[MaNG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\] CHECK CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_Nganhhoc\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_ThisinhXT\] FOREIGN KEY(\[MaTSXT\])  
REFERENCES \[dbo\].\[ThisinhXT\] (\[MaTSXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\] CHECK CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_ThisinhXT\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_TieuchiXT\] FOREIGN KEY(\[MaTCXT\])  
REFERENCES \[dbo\].\[TieuchiXT\] (\[MaTCXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\] CHECK CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_TieuchiXT\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_TohopXT\] FOREIGN KEY(\[MaTHXT\])  
REFERENCES \[dbo\].\[TohopXT\] (\[MaTHXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTNguyenvongXT\] CHECK CONSTRAINT \[FK\_ThisinhXTNguyenvongXT\_TohopXT\]  
GO

## \#6**.**/\* Table \[DotXTNganhhocTohopXT\]    Script Date: 03/08/2025 10:24:37 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[DotXTNganhhocTohopXT\](  
	\[MaDXT\] \[nvarchar\](10) NOT NULL,  
	\[MaNG\] \[nvarchar\](10) NOT NULL,  
	\[MaTHXT\] \[nvarchar\](10) NOT NULL,  
	\[TT\] \[int\] NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaDXT\] ASC,  
	\[MaNG\] ASC,  
	\[MaTHXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_DotXT\] FOREIGN KEY(\[MaDXT\])  
REFERENCES \[dbo\].\[DotXT\] (\[MaDXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\] CHECK CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_DotXT\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_Nganhhoc\] FOREIGN KEY(\[MaNG\])  
REFERENCES \[dbo\].\[Nganhhoc\] (\[MaNG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\] CHECK CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_Nganhhoc\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_TohopXT\] FOREIGN KEY(\[MaTHXT\])  
REFERENCES \[dbo\].\[TohopXT\] (\[MaTHXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocTohopXT\] CHECK CONSTRAINT \[FK\_DotXTNganhhocTohopXT\_TohopXT\]  
GO

## \#7**.**/\* Table \[TohopXT\]    Script Date: 03/08/2025 9:46:08 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[TohopXT\](  
	\[MaTHXT\] \[nvarchar\](10) NOT NULL,  
	\[TohopXT\] \[nvarchar\](200) NOT NULL,  
	\[Kyhieu\] \[nvarchar\](200) NOT NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTHXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#8**.**/\* Table \[DotXTNganhhocNguyenvongXT\]    Script Date: 03/08/2025 10:23:03 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[DotXTNganhhocNguyenvongXT\](  
	\[MaDXT\] \[nvarchar\](10) NOT NULL,  
	\[MaNG\] \[nvarchar\](10) NOT NULL,  
	\[MaNVXT\] \[int\] NOT NULL,  
	\[DiemchuanTongDXT\] \[real\] NULL,  
	\[SoluongTongDXT\] \[int\] NULL,  
	\[DiemchuanDTBXT\] \[real\] NULL,  
	\[SoluongDTBXT\] \[int\] NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaDXT\] ASC,  
	\[MaNG\] ASC,  
	\[MaNVXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocNguyenvongXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhocNguyenvongXT\_DotXT\] FOREIGN KEY(\[MaDXT\])  
REFERENCES \[dbo\].\[DotXT\] (\[MaDXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocNguyenvongXT\] CHECK CONSTRAINT \[FK\_DotXTNganhhocNguyenvongXT\_DotXT\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocNguyenvongXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhocNguyenvongXT\_Nganhhoc\] FOREIGN KEY(\[MaNG\])  
REFERENCES \[dbo\].\[Nganhhoc\] (\[MaNG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhocNguyenvongXT\] CHECK CONSTRAINT \[FK\_DotXTNganhhocNguyenvongXT\_Nganhhoc\]  
GO

## \#9**.**/\* Table \[TohopXTMonXT\]    Script Date: 03/08/2025 10:26:33 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[TohopXTMonXT\](  
	\[MaTHXT\] \[nvarchar\](10) NOT NULL,  
	\[MaMXT\] \[nvarchar\](10) NOT NULL,  
	\[Heso\] \[real\] NULL,  
	\[TT\] \[int\] NULL,  
	\[TTUTXT\] \[int\] NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTHXT\] ASC,  
	\[MaMXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[TohopXTMonXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_TohopXTMonXT\_MonXT\] FOREIGN KEY(\[MaMXT\])  
REFERENCES \[dbo\].\[MonXT\] (\[MaMXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[TohopXTMonXT\] CHECK CONSTRAINT \[FK\_TohopXTMonXT\_MonXT\]  
GO

ALTER TABLE \[dbo\].\[TohopXTMonXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_TohopXTMonXT\_TohopXT\] FOREIGN KEY(\[MaTHXT\])  
REFERENCES \[dbo\].\[TohopXT\] (\[MaTHXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[TohopXTMonXT\] CHECK CONSTRAINT \[FK\_TohopXTMonXT\_TohopXT\]  
GO

## \#10**.**/\* Table \[ThisinhXTMonXT\]    Script Date: 03/08/2025 9:40:30 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[ThisinhXTMonXT\](  
	\[MaTSXT\] \[nvarchar\](12) NOT NULL,  
	\[MaMXT\] \[nvarchar\](10) NOT NULL,  
	\[Diem\] \[real\] NULL,  
	\[Ghichu\] \[nvarchar\](200) NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTSXT\] ASC,  
	\[MaMXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTMonXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXTMonXT\_MonXT\] FOREIGN KEY(\[MaMXT\])  
REFERENCES \[dbo\].\[MonXT\] (\[MaMXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTMonXT\] CHECK CONSTRAINT \[FK\_ThisinhXTMonXT\_MonXT\]  
GO

ALTER TABLE \[dbo\].\[ThisinhXTMonXT\]  WITH CHECK ADD  CONSTRAINT \[FK\_ThisinhXTMonXT\_ThisinhXT\] FOREIGN KEY(\[MaTSXT\])  
REFERENCES \[dbo\].\[ThisinhXT\] (\[MaTSXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[ThisinhXTMonXT\] CHECK CONSTRAINT \[FK\_ThisinhXTMonXT\_ThisinhXT\]  
GO

## \#11**.**/\* Table \[DotXTNganhhoc\]    Script Date: 03/08/2025 10:23:53 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[DotXTNganhhoc\](  
	\[MaDXT\] \[nvarchar\](10) NOT NULL,  
	\[MaNG\] \[nvarchar\](10) NOT NULL,  
	\[Chitieu\] \[int\] NULL,  
	\[SoluongTongDXT\] \[int\] NULL,  
	\[Conthieu\] \[int\] NULL,  
	\[SoluongDTBXT\] \[int\] NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaDXT\] ASC,  
	\[MaNG\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhoc\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhoc\_DotXT\] FOREIGN KEY(\[MaDXT\])  
REFERENCES \[dbo\].\[DotXT\] (\[MaDXT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhoc\] CHECK CONSTRAINT \[FK\_DotXTNganhhoc\_DotXT\]  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhoc\]  WITH CHECK ADD  CONSTRAINT \[FK\_DotXTNganhhoc\_Nganhhoc\] FOREIGN KEY(\[MaNG\])  
REFERENCES \[dbo\].\[Nganhhoc\] (\[MaNG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[DotXTNganhhoc\] CHECK CONSTRAINT \[FK\_DotXTNganhhoc\_Nganhhoc\]  
GO

## 

## **\#12.**/\* Table **\[Nganhhoc\]**    Script Date: 27/06/2025 10:17:57 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Nganhhoc\](  
	\[MaNG\] \[nvarchar\](10) NOT NULL,  
	\[Tennganh\] \[nvarchar\](100) NULL,  
	\[Dacdiem\] \[nvarchar\](100) NULL,  
	\[BacDT\] \[nvarchar\](100) NULL,  
	\[BacDTViettat\] \[nvarchar\](100) NULL,  
	\[BacDTHienthi\] \[nvarchar\](100) NULL,  
	\[HeDT\] \[nvarchar\](5) NULL,  
	\[SoHK\] \[int\] NULL,  
	\[Chuyennganh\] \[bit\] NULL,  
	\[Thuocnganh\] \[nvarchar\](100) NULL,  
	\[DacdiemEN\] \[nvarchar\](200) NULL,  
	\[ThuocnganhEN\] \[nvarchar\](200) NULL,  
	\[Manganh\] \[nvarchar\](50) NULL,  
	\[MaDV\] \[nvarchar\](10) NULL,  
	\[NganhViettat\] \[nvarchar\](5) NULL,  
	\[DangkyXT\] \[int\] NULL,  
 CONSTRAINT \[PK\_NganhHoc\] PRIMARY KEY CLUSTERED   
(  
	\[MaNG\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Nganhhoc\] ADD  DEFAULT ((1)) FOR \[DangkyXT\]  
GO

## **\#13.**/\* Table \[Dantoc\]    Script Date: 15/07/2025 2:54:31 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Dantoc\](  
	\[MaDT\] \[nvarchar\](10) NOT NULL,  
	\[Dantoc\] \[nvarchar\](50) NOT NULL,  
	\[TT\] \[tinyint\] NULL,  
	\[Macdinh\] \[bit\] NOT NULL,  
 CONSTRAINT \[PK\_Dantoc\] PRIMARY KEY CLUSTERED   
(  
	\[MaDT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Dantoc\] ADD  CONSTRAINT \[DF\_Dantoc\_Macdinh\]  DEFAULT ((0)) FOR \[Macdinh\]  
GO

## **\#14.**/\* Table \[Tongiao\]    Script Date: 15/07/2025 3:06:55 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Tongiao\](  
	\[MaTG\] \[nvarchar\](10) NOT NULL,  
	\[Tongiao\] \[nvarchar\](15) NOT NULL,  
	\[TT\] \[tinyint\] NULL,  
	\[Macdinh\] \[bit\] NOT NULL,  
 CONSTRAINT \[PK\_TonGiao\] PRIMARY KEY CLUSTERED   
(  
	\[MaTG\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Tongiao\] ADD  CONSTRAINT \[DF\_TonGiao\_Macdinh\]  DEFAULT (0) FOR \[Macdinh\]  
GO

## **\#15.**/\* Table \[Khuvuc\]    Script Date: 15/07/2025 2:57:10 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Khuvuc\](  
	\[MaKV\] \[nvarchar\](10) NOT NULL,  
	\[Khuvuc\] \[nvarchar\](100) NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[Macdinh\] \[bit\] NOT NULL,  
	\[DiemUT\] \[real\] NULL,  
 CONSTRAINT \[PK\_Khuvuc\] PRIMARY KEY CLUSTERED   
(  
	\[MaKV\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Khuvuc\] ADD  CONSTRAINT \[DF\_Khuvuc\_Macdinh\]  DEFAULT ((0)) FOR \[Macdinh\]  
GO

## **\#16.**/\* Table \[DTCS\]    Script Date: 15/07/2025 2:57:10 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[DTCS\](  
	\[MaDTCS\] \[nvarchar\](10) NOT NULL,  
	\[DTCS\] \[nvarchar\](100) NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[Macdinh\] \[bit\] NOT NULL,  
	\[DiemUT\] \[real\] NULL,  
 CONSTRAINT \[PK\_DTCS\] PRIMARY KEY CLUSTERED   
(  
	\[MaDTCS\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[DTCS\] ADD  CONSTRAINT \[DF\_DTCS\_Macdinh\]  DEFAULT ((0)) FOR \[Macdinh\]  
GO

## **\#17.**/\* Table \[TruongTHPT\]    Script Date: 15/07/2025 3:08:24 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[TruongTHPT\](  
	\[MaTHPT\] \[nvarchar\](10) NOT NULL,  
	\[TruongTHPT\] \[nvarchar\](200) NOT NULL,  
	\[Diachi\] \[nvarchar\](200) NOT NULL,  
	\[Maso\] \[nvarchar\](10) NOT NULL,  
	\[MaKV\] \[nvarchar\](10) NULL,  
 CONSTRAINT \[PK\_\_TruongTHPT\_\_01F40C98\] PRIMARY KEY CLUSTERED   
(  
	\[MaTHPT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#18**.**/\* Table \[QuyetdinhTT\]    Script Date: 25/07/2025 2:52:45 PM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[QuyetdinhTT\](  
	\[MaQDTT\] \[nvarchar\](10) NOT NULL,  
	\[So\] \[nvarchar\](200) NOT NULL,  
	\[Ngayky\] \[datetime\] NOT NULL,  
	\[Nguoiky\] \[nvarchar\](200) NULL,  
	\[Noidung\] \[nvarchar\](200) NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaQDTT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#19**.**/\* Table \[Tinhthanh\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Tinhthanh\](  
	\[MaTTP\] \[nvarchar\](10) NOT NULL,  
	\[Maso\] \[nvarchar\](50) NOT NULL,  
	\[Tinhthanh\] \[nvarchar\](200) NOT NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTTP\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#20**.**/\* Table \[db\_NoicapCMND\]    Script Date: 05/08/2025 8:26:58 AM \*\*\*\*\*\***Phát sinh  mới \***/

CREATE TABLE \[dbo\].\[db\_NoicapCMND\](  
	\[NoicapCMND\] \[nvarchar\](100) NOT NULL,  
 CONSTRAINT \[PK\_db\_NoicapCMND\] PRIMARY KEY CLUSTERED   
(  
	\[NoicapCMND\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#21**.**/\* Table \[db\_TiepCan\]    Script Date: 05/08/2025 8:29:19 AM \*\*\*\*\*\***Phát sinh  mới \***/

CREATE TABLE \[dbo\].\[db\_TiepCan\](  
	\[MaTiepCan\] \[nvarchar\](4) NOT NULL,  
	\[TenTiepCan\] \[nvarchar\](50) NULL,  
 CONSTRAINT \[PK\_db\_TiepCan\] PRIMARY KEY CLUSTERED   
(  
	\[MaTiepCan\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#22**.**/\* Table \[db\_TrinhdoVanhoa\]    Script Date: 04/08/2025 11:28:34 AM \*\*\*\*\*\***Phát sinh  mới \***/

CREATE TABLE \[dbo\].\[db\_TrinhdoVanhoa\](  
	\[TrinhdoVH\] \[nvarchar\](50) NOT NULL,  
 CONSTRAINT \[PK\_db\_TrinhdoVanhoa\] PRIMARY KEY CLUSTERED   
(  
	\[TrinhdoVH\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## **\#24.**/\* Table **\[Hocphi\]    Script Date: 13/07/2025 6:25:09 AM \*\*\*\*\*\*/**

CREATE TABLE \[dbo\].\[Hocphi\](  
	\[MaSV\] \[nvarchar\](12) NOT NULL,  
	\[MaHK\] \[nvarchar\](10) NOT NULL,  
	\[MaKT\] \[nvarchar\](10) NOT NULL,  
	\[Lan\] \[int\] NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[Lydo\] \[nvarchar\](500) NULL,  
	\[SoCT\] \[int\] NULL,  
	\[Thue\] \[int\] NULL,  
	\[Sotien\] \[int\] NULL,  
	\[Sotienthu\] \[int\] NULL,  
	\[Ngaynop\] \[datetime\] NULL,  
	\[MaUser\] \[nvarchar\](10) NULL,  
	\[Ghichu\] \[nvarchar\](50) NULL,  
	\[MaLPT\] \[nvarchar\](10) NULL,  
	\[IDDST\] \[int\] NULL,  
	\[Hinhthucthanhtoan\] \[nvarchar\](100) NULL,  
	\[Lanthi\] \[int\] NULL,  
	\[ID\] \[int\] IDENTITY(1,1) NOT NULL,  
	\[MaKT01\] \[nvarchar\](10) NULL,  
	\[Sotienthu01\] \[int\] NULL,  
	\[MaKT02\] \[nvarchar\](10) NULL,  
	\[Sotienthu02\] \[int\] NULL,  
	\[MaKT03\] \[nvarchar\](10) NULL,  
	\[Sotienthu03\] \[int\] NULL,  
	\[MaKT04\] \[nvarchar\](10) NULL,  
	\[Sotienthu04\] \[int\] NULL,  
	\[MaKT05\] \[nvarchar\](10) NULL,  
	\[Sotienthu05\] \[int\] NULL,  
	\[Hoclai\] \[int\] NULL,  
 CONSTRAINT \[PK\_Hocphi\] PRIMARY KEY CLUSTERED   
(  
	\[MaSV\] ASC,  
	\[MaHK\] ASC,  
	\[MaKT\] ASC,  
	\[Lan\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Hocphi\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Hocphi\_Loaiphieuthu\] FOREIGN KEY(\[MaLPT\])  
REFERENCES \[dbo\].\[Loaiphieuthu\] (\[MaLPT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Hocphi\] CHECK CONSTRAINT \[FK\_Hocphi\_Loaiphieuthu\]  
GO

ALTER TABLE \[dbo\].\[Hocphi\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Hocphi\_Sinhvien\] FOREIGN KEY(\[MaSV\])  
REFERENCES \[dbo\].\[Sinhvien\] (\[MaSV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Hocphi\] CHECK CONSTRAINT \[FK\_Hocphi\_Sinhvien\]  
GO

ALTER TABLE \[dbo\].\[Hocphi\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Hocphi\_Users\] FOREIGN KEY(\[MaUser\])  
REFERENCES \[dbo\].\[Users\] (\[MaUser\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Hocphi\] CHECK CONSTRAINT \[FK\_Hocphi\_Users\]  
GO

## **\#25.**/\* Table **\[Khoanthu\]    Script Date: 13/07/2025 6:33:14 AM \*\*\*\*\*\*/**

CREATE TABLE \[dbo\].\[Khoanthu\](  
	\[MaKT\] \[nvarchar\](10) NOT NULL,  
	\[Khoanthu\] \[nvarchar\](200) NOT NULL,  
	\[Lydo\] \[nvarchar\](200) NOT NULL,  
	\[NoDelete\] \[int\] NULL,  
 CONSTRAINT \[PK\_Khoanthu\] PRIMARY KEY CLUSTERED   
(  
	\[MaKT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Khoanthu\] ADD  CONSTRAINT \[DF\_Khoanthu\_NoDelete\]  DEFAULT (0) FOR \[NoDelete\]

## \#26**.**/\* Table \[db\_DotXTCounters\]    Script Date: 03/08/2025 9:36:07 AM \*\*\*\*\* **Phát sinh  mới \***/

CREATE TABLE \[dbo\].\[db\_DotXTCounters\](  
	\[MaDXT\] \[nvarchar\](10) NOT NULL,  
	\[SoCuoi\] \[int\] NOT NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaDXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[db\_DotXTCounters\]  WITH CHECK ADD  CONSTRAINT \[FK\_db\_DotXTCounters\_DotXT\] FOREIGN KEY(\[MaDXT\])  
REFERENCES \[dbo\].\[DotXT\] (\[MaDXT\])  
ON UPDATE CASCADE  
ON DELETE CASCADE  
GO

ALTER TABLE \[dbo\].\[db\_DotXTCounters\] CHECK CONSTRAINT \[FK\_db\_DotXTCounters\_DotXT\]  
GO

## \#27**.**/\* Table \[TieuchiXT\]    Script Date: 03/08/2025 9:45:51 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[TieuchiXT\](  
	\[MaTCXT\] \[nvarchar\](10) NOT NULL,  
	\[TieuchiXT\] \[nvarchar\](200) NOT NULL,  
	\[Ghichu\] \[nvarchar\](200) NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaTCXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#28**.**/\* Table \[MonXT\]    Script Date: 03/08/2025 9:43:26 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[MonXT\](  
	\[MaMXT\] \[nvarchar\](10) NOT NULL,  
	\[MonXT\] \[nvarchar\](200) NOT NULL,  
	\[Viettat\] \[nvarchar\](200) NOT NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaMXT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#29**.**/\* Table \[Giaovien\]    Script Date: 05/07/2025 7:28:08 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Giaovien\](  
	\[MaGV\] \[nvarchar\](10) NOT NULL,  
	\[Maso\] \[nvarchar\](50) NULL,  
	\[Matkhau\] \[nvarchar\](50) NULL,  
	\[TT\] \[int\] NULL,  
	\[Holot\] \[nvarchar\](100) NULL,  
	\[Ten\] \[nvarchar\](50) NULL,  
	\[Hoten\] \[nvarchar\](200) NULL,  
	\[Viettat\] \[nvarchar\](50) NULL,  
	\[Ngaysinh\] \[datetime\] NULL,  
	\[Noisinh\] \[nvarchar\](200) NULL,  
	\[Gioitinh\] \[bit\] NULL,  
	\[Nguyenquan\] \[nvarchar\](200) NULL,  
	\[Hokhau\] \[nvarchar\](200) NULL,  
	\[Diachi\] \[nvarchar\](200) NULL,  
	\[Dienthoai\] \[nvarchar\](100) NULL,  
	\[Email\] \[nvarchar\](100) NULL,  
	\[Chuyennganh\] \[nvarchar\](100) NULL,  
	\[MaDT\] \[nvarchar\](10) NULL,  
	\[MaTG\] \[nvarchar\](10) NULL,  
	\[MaHH\] \[nvarchar\](10) NULL,  
	\[MaHV\] \[nvarchar\](10) NULL,  
	\[MaDV\] \[nvarchar\](10) NULL,  
	\[MaCV\] \[nvarchar\](10) NULL,  
	\[MaDCS\] \[nvarchar\](10) NULL,  
	\[MaTPGD\] \[nvarchar\](10) NULL,  
	\[Pass\] \[nvarchar\](50) NULL,  
	\[DoanTN\] \[nvarchar\](12) NULL,  
	\[DangCS\] \[nvarchar\](12) NULL,  
	\[DangCSCT\] \[nvarchar\](50) NULL,  
	\[SoCMND\] \[nvarchar\](50) NULL,  
	\[NgaycapCMND\] \[datetime\] NULL,  
	\[NoicapCMND\] \[nvarchar\](100) NULL,  
	\[Sotaikhoan\] \[nvarchar\](200) NULL,  
	\[Khenthuong\] \[nvarchar\](50) NULL,  
	\[Hinh\_anh\] \[image\] NULL,  
	\[Ghichu\] \[nvarchar\](200) NULL,  
	\[ChangePass\] \[int\] NULL,  
	\[Coquancongtac\] \[nvarchar\](200) NULL,  
	\[Dangnhap\] \[int\] NULL,  
	\[Thongbao\] \[int\] NULL,  
	\[Nhapdiem\] \[int\] NULL,  
	\[GhichuTKGV\] \[nvarchar\](200) NULL,  
	\[MaQT\] \[nvarchar\](10) NULL,  
	**\[isAdmin\] \[int\] NULL,**  
	**\[isXepTKB\] \[int\] NULL,**  
	**\[isKhaothi\] \[int\] NULL,**  
	**\[isHssv\] \[int\] NULL,**  
	**\[isTuyensinh\] \[int\] NULL,**  
	**\[isKetoan\] \[int\] NULL,**  
	**\[isVC\] \[int\] NULL,**  
	**\[MaUser\] \[nvarchar\](10) NULL,**  
 CONSTRAINT \[PK\_Giaovien\] PRIMARY KEY CLUSTERED   
(  
	\[MaGV\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\] TEXTIMAGE\_ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\] ADD  CONSTRAINT \[DF\_Giaovien\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\] ADD  CONSTRAINT \[DF\_Giaovien\_ChangePass\]  DEFAULT (1) FOR \[ChangePass\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\] ADD  DEFAULT (1) FOR \[Dangnhap\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Chinhsach\] FOREIGN KEY(\[MaDCS\])  
REFERENCES \[dbo\].\[Chinhsach\] (\[MaDCS\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Chinhsach\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Chucvu\] FOREIGN KEY(\[MaCV\])  
REFERENCES \[dbo\].\[Chucvu\] (\[MaCV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Chucvu\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Dantoc\] FOREIGN KEY(\[MaDT\])  
REFERENCES \[dbo\].\[Dantoc\] (\[MaDT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Dantoc\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Donvi\] FOREIGN KEY(\[MaDV\])  
REFERENCES \[dbo\].\[Donvi\] (\[MaDV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Donvi\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Hocham\] FOREIGN KEY(\[MaHH\])  
REFERENCES \[dbo\].\[Hocham\] (\[MaHH\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Hocham\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_Hocvi\] FOREIGN KEY(\[MaHV\])  
REFERENCES \[dbo\].\[Hocvi\] (\[MaHV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_Hocvi\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH CHECK ADD  CONSTRAINT \[FK\_GiaoVien\_Quoctich\] FOREIGN KEY(\[MaQT\])  
REFERENCES \[dbo\].\[Quoctich\] (\[MaQT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_GiaoVien\_Quoctich\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_TonGiao\] FOREIGN KEY(\[MaTG\])  
REFERENCES \[dbo\].\[Tongiao\] (\[MaTG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_TonGiao\]  
GO

ALTER TABLE \[dbo\].\[Giaovien\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Giaovien\_TPGD\] FOREIGN KEY(\[MaTPGD\])  
REFERENCES \[dbo\].\[TPGD\] (\[MaTPGD\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Giaovien\] CHECK CONSTRAINT \[FK\_Giaovien\_TPGD\]  
GO

## \#30**.**/\* Table \[Users\]    Script Date: 03/04/2026 7:28:08 AM \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[Users\](  
	\[MaUser\] \[nvarchar\](10) NOT NULL,  
	\[Pass\] \[nvarchar\](20) NULL,  
	\[Name\] \[nvarchar\](100) NULL,  
	\[Quantri\] \[bit\] NULL,  
	\[Doichung\] \[bit\] NULL,  
	\[Giaovien\] \[bit\] NULL,  
 CONSTRAINT \[PK\_Users\] PRIMARY KEY CLUSTERED   
(  
	\[MaUser\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Users\] ADD  CONSTRAINT \[DF\_Users\_Quantri\]  DEFAULT (0) FOR \[Quantri\]  
GO

ALTER TABLE \[dbo\].\[Users\] ADD  CONSTRAINT \[DF\_Users\_Doichung\]  DEFAULT (0) FOR \[Doichung\]  
GO

ALTER TABLE \[dbo\].\[Users\] ADD  CONSTRAINT \[DF\_Users\_Giaovien\]  DEFAULT (0) FOR \[Giaovien\]  
GO

