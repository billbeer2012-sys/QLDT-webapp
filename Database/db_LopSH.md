# Table Components

## *ClassManagementPage.jsx, class-management.js*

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

## **\#2.**/\* Table **\[Lop\]**    Script Date: 27/06/2025 10:17:57 AM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[Lop\](  
	\[MaL\] \[nvarchar\](10) NOT NULL,  
	\[Tenlop\] \[nvarchar\](50) NULL,  
	\[GVCN\] \[nvarchar\](50) NULL,  
	\[TT\] \[tinyint\] NULL,  
	\[Lock\] \[bit\] NULL,  
	\[MaNG\] \[nvarchar\](10) NULL,  
	\[Ma\_L\] \[nvarchar\](50) NULL,  
	\[MaGV\] \[nvarchar\](10) NULL,  
	\[Soluong\] \[int\] NULL,  
	\[Tuyensinh\] \[bit\] NULL,  
	\[DangkyCN\] \[int\] NULL,  
	\[DieukienTNs\] \[nvarchar\](100) NULL,  
	\[Khoahoc\] \[nvarchar\](50) NULL,  
	\[Hidden\] \[bit\] NULL,  
 CONSTRAINT \[PK\_Lop\] PRIMARY KEY CLUSTERED   
(  
	\[MaL\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Lop\] ADD  CONSTRAINT \[DF\_Lop\_Soluong\]  DEFAULT (0) FOR \[Soluong\]  
GO

ALTER TABLE \[dbo\].\[Lop\] ADD  CONSTRAINT \[DF\_Lop\_Tuyensinh\]  DEFAULT (0) FOR \[Tuyensinh\]  
GO

ALTER TABLE \[dbo\].\[Lop\] ADD  DEFAULT (0) FOR \[DangkyCN\]  
GO

ALTER TABLE \[dbo\].\[Lop\] ADD  DEFAULT ((0)) FOR \[Hidden\]  
GO

ALTER TABLE \[dbo\].\[Lop\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_Lop\_NganhHoc\] FOREIGN KEY(\[MaNG\])  
REFERENCES \[dbo\].\[Nganhhoc\] (\[MaNG\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[Lop\] CHECK CONSTRAINT \[FK\_Lop\_NganhHoc\]  
GO

## **\#3.**/\* Table **\[Nganhhoc\]**    Script Date: 27/06/2025 10:17:57 AM \*\*\*\*\*\*/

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

## **\#4.**/\* Table \[Dantoc\]    Script Date: 15/07/2025 2:54:31 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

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

## **\#5.**/\* Table \[Tongiao\]    Script Date: 15/07/2025 3:06:55 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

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

## **\#6.**/\* Table \[TPGD\]    Script Date: 15/07/2025 3:07:43 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[TPGD\](  
	\[MaTPGD\] \[nvarchar\](10) NOT NULL,  
	\[TPGD\] \[nvarchar\](20) NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[Macdinh\] \[bit\] NOT NULL,  
 CONSTRAINT \[PK\_TPGD\] PRIMARY KEY CLUSTERED   
(  
	\[MaTPGD\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[TPGD\] ADD  CONSTRAINT \[DF\_TPGD\_Macdinh\]  DEFAULT (0) FOR \[Macdinh\]  
GO

## **\#7.**/\* Table \[Khuvuc\]    Script Date: 15/07/2025 2:57:10 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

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

## **\#8.**/\* Table \[DTCS\]    Script Date: 15/07/2025 2:57:10 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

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

## \#9**.**/\* Table \[Giaovien\]    Script Date: 05/07/2025 7:28:08 AM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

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

## \#10**.**/\* Table \[HinhthucTT\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[HinhthucTT\](  
	\[MaHTTT\] \[nvarchar\](10) NOT NULL,  
	\[HinhthucTT\] \[nvarchar\](200) NOT NULL,  
	\[TT\] \[int\] NULL,  
 CONSTRAINT \[PK\_HinhthucTT\] PRIMARY KEY CLUSTERED   
(  
	\[MaHTTT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[HinhthucTT\] ADD  CONSTRAINT \[DF\_HinhthucTT\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

## \#11**.**/\* Table \[QTKyluat\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[QTKyluat\](  
	\[ID\] \[int\] IDENTITY(1,1) NOT NULL,  
	\[MaSV\] \[nvarchar\](12) NOT NULL,  
	\[MaHK\] \[nvarchar\](10) NOT NULL,  
	\[MaHTKL\] \[nvarchar\](10) NULL,  
	\[Lydo\] \[nvarchar\](200) NULL,  
	\[Quyetdinh\] \[nvarchar\](100) NULL,  
	\[Tungay\] \[datetime\] NULL,  
	\[Denngay\] \[datetime\] NULL,  
	\[Ghichu\] \[nvarchar\](100) NULL,  
	\[TT\] \[int\] NOT NULL,  
 CONSTRAINT \[PK\_QTKyluat\] PRIMARY KEY CLUSTERED   
(  
	\[ID\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[QTKyluat\] ADD  CONSTRAINT \[DF\_QTKyluat\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

ALTER TABLE \[dbo\].\[QTKyluat\]  WITH CHECK ADD  CONSTRAINT \[FK\_QTKyluat\_HinhthucKL\] FOREIGN KEY(\[MaHTKL\])  
REFERENCES \[dbo\].\[HinhthucKL\] (\[MaHTKL\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[QTKyluat\] CHECK CONSTRAINT \[FK\_QTKyluat\_HinhthucKL\]  
GO

ALTER TABLE \[dbo\].\[QTKyluat\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_QTKyluat\_Sinhvien\] FOREIGN KEY(\[MaSV\])  
REFERENCES \[dbo\].\[Sinhvien\] (\[MaSV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[QTKyluat\] CHECK CONSTRAINT \[FK\_QTKyluat\_Sinhvien\]  
GO

## 

## \#12**.**/\* Table \[HinhthucKL\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[HinhthucKL\](  
	\[MaHTKL\] \[nvarchar\](10) NOT NULL,  
	\[HinhthucKL\] \[nvarchar\](100) NOT NULL,  
	\[XetHV\] \[bit\] NOT NULL,  
	\[XetTN\] \[bit\] NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[HabacXL\] \[bit\] NULL,  
 CONSTRAINT \[PK\_HinhthucKL\] PRIMARY KEY CLUSTERED   
(  
	\[MaHTKL\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[HinhthucKL\] ADD  CONSTRAINT \[DF\_HinhthucKL\_XetHV\]  DEFAULT (0) FOR \[XetHV\]  
GO

ALTER TABLE \[dbo\].\[HinhthucKL\] ADD  CONSTRAINT \[DF\_HinhthucKL\_Mucdo\]  DEFAULT (0) FOR \[XetTN\]  
GO

ALTER TABLE \[dbo\].\[HinhthucKL\] ADD  CONSTRAINT \[DF\_HinhthucKL\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

ALTER TABLE \[dbo\].\[HinhthucKL\] ADD  DEFAULT ((0)) FOR \[HabacXL\]  
GO

## \#13**.**/\* Table \[QTKhenthuong\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[QTKhenthuong\](  
	\[ID\] \[int\] IDENTITY(1,1) NOT NULL,  
	\[MaSV\] \[nvarchar\](12) NOT NULL,  
	\[MaHK\] \[nvarchar\](10) NOT NULL,  
	\[MaHTKT\] \[nvarchar\](10) NULL,  
	\[Lydo\] \[nvarchar\](200) NULL,  
	\[Quyetdinh\] \[nvarchar\](100) NULL,  
	\[Ngay\] \[datetime\] NULL,  
	\[Ghichu\] \[nvarchar\](100) NULL,  
	\[TT\] \[int\] NOT NULL,  
 CONSTRAINT \[PK\_QTKhenthuong\] PRIMARY KEY CLUSTERED   
(  
	\[ID\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[QTKhenthuong\] ADD  CONSTRAINT \[DF\_QTKhenthuong\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

ALTER TABLE \[dbo\].\[QTKhenthuong\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_QTKhenthuong\_HinhthucKT\] FOREIGN KEY(\[MaHTKT\])  
REFERENCES \[dbo\].\[HinhthucKT\] (\[MaHTKT\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[QTKhenthuong\] CHECK CONSTRAINT \[FK\_QTKhenthuong\_HinhthucKT\]  
GO

ALTER TABLE \[dbo\].\[QTKhenthuong\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_QTKhenthuong\_Sinhvien\] FOREIGN KEY(\[MaSV\])  
REFERENCES \[dbo\].\[Sinhvien\] (\[MaSV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[QTKhenthuong\] CHECK CONSTRAINT \[FK\_QTKhenthuong\_Sinhvien\]  
GO

## \#14**.**/\* Table \[HinhthucKT\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[HinhthucKT\](  
	\[MaHTKT\] \[nvarchar\](10) NOT NULL,  
	\[HinhthucKT\] \[nvarchar\](100) NOT NULL,  
	\[TT\] \[int\] NULL,  
 CONSTRAINT \[PK\_HinhthucKT\] PRIMARY KEY CLUSTERED   
(  
	\[MaHTKT\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[HinhthucKT\] ADD  CONSTRAINT \[DF\_HinhthucKT\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

## \#15**.**/\* Table \[db\_NoicapCMND\]    Script Date: 05/08/2025 8:26:58 AM \*\*\*\*\*\***Phát sinh  mới \***/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[db\_NoicapCMND\](  
	\[NoicapCMND\] \[nvarchar\](100) NOT NULL,  
 CONSTRAINT \[PK\_db\_NoicapCMND\] PRIMARY KEY CLUSTERED   
(  
	\[NoicapCMND\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#16**.**/\* Table \[db\_TrinhdoVanhoa\]    Script Date: 04/08/2025 11:28:34 AM \*\*\*\*\*\***Phát sinh  mới \***/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[db\_TrinhdoVanhoa\](  
	\[TrinhdoVH\] \[nvarchar\](50) NOT NULL,  
 CONSTRAINT \[PK\_db\_TrinhdoVanhoa\] PRIMARY KEY CLUSTERED   
(  
	\[TrinhdoVH\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#17**.**/\* Table \[Tinhthanh\]   \*\*\*\*\*\*/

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

## **\#18.**/\* Table **\[db\_HocphiLopHocky\]    Script Date: 18/08/2025 8:10:43 AM \*\*\*\*\*\*Phát sinh  mới \*/**

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[db\_HocphiLopHocky\](  
	\[MaL\] \[nvarchar\](10) NOT NULL,  
	\[MaHK\] \[nvarchar\](10) NOT NULL,  
	\[HocphiThang\] \[int\] NULL,  
	\[MaKT\] \[nvarchar\](50) NULL,  
 CONSTRAINT \[PK\_db\_HocphiLopHocky\] PRIMARY KEY CLUSTERED   
(  
	\[MaL\] ASC,  
	\[MaHK\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[db\_HocphiLopHocky\]  WITH CHECK ADD  CONSTRAINT \[FK\_db\_HocphiLopHocky\_Hocky\] FOREIGN KEY(\[MaHK\])  
REFERENCES \[dbo\].\[Hocky\] (\[MaHK\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[db\_HocphiLopHocky\] CHECK CONSTRAINT \[FK\_db\_HocphiLopHocky\_Hocky\]  
GO

ALTER TABLE \[dbo\].\[db\_HocphiLopHocky\]  WITH CHECK ADD  CONSTRAINT \[FK\_db\_HocphiLopHocky\_Lop\] FOREIGN KEY(\[MaL\])  
REFERENCES \[dbo\].\[Lop\] (\[MaL\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[db\_HocphiLopHocky\] CHECK CONSTRAINT \[FK\_db\_HocphiLopHocky\_Lop\]  
GO

## **\#19.**/\* Table \[CTDTLop\]    Script Date: 15/07/2025 2:53:47 PM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[CTDTLop\](  
	\[MaL\] \[nvarchar\](10) NOT NULL,  
	\[MaHP\] \[nvarchar\](10) NOT NULL,  
	\[MaCN\] \[nvarchar\](10) NOT NULL,  
	\[MaHK\] \[nvarchar\](10) NULL,  
	\[Hocky\] \[int\] NULL,  
	\[Sotiet\] \[int\] NULL,  
	\[Sotinchi\] \[real\] NULL,  
	\[SotinchiLT\] \[real\] NULL,  
	\[SotinchiTH\] \[real\] NULL,  
	\[Dieukien\] \[bit\] NULL,  
	\[MaNHPTC\] \[nvarchar\](10) NULL,  
	\[Tienquyet\] \[nvarchar\](200) NULL,  
	\[Hoctruoc\] \[nvarchar\](200) NULL,  
	\[Songhanh\] \[nvarchar\](200) NULL,  
	\[Thaythe\] \[nvarchar\](200) NULL,  
	\[ID\] \[int\] NULL,  
	\[Khongtinhdiem\] \[bit\] NULL,  
	\[Giaidoan2\] \[bit\] NULL,  
	\[KhongtinhdiemHB\] \[bit\] NULL,  
	\[Khonghiendiem\] \[bit\] NULL,  
	\[MasoHP\] \[nvarchar\](20) NULL,  
	\[DaybangtiengViet\] \[bit\] NULL,  
	\[KhongxetHocvu\] \[bit\] NULL,  
 CONSTRAINT \[PK\_\_CTDTLop\_\_1E505424\] PRIMARY KEY CLUSTERED   
(  
	\[MaL\] ASC,  
	\[MaHP\] ASC,  
	\[MaCN\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  CONSTRAINT \[DF\_\_CTDTLop\_\_MaCN\_\_1D5C2FEB\]  DEFAULT ('000') FOR \[MaCN\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  CONSTRAINT \[DF\_CTDT\_Dieukien\]  DEFAULT (0) FOR \[Dieukien\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  CONSTRAINT \[DF\_CTDTLop\_ID\]  DEFAULT (0) FOR \[ID\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  CONSTRAINT \[DF\_\_CTDTLop\_\_Khongti\_\_18977ACE\]  DEFAULT (0) FOR \[Khongtinhdiem\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  DEFAULT (0) FOR \[Giaidoan2\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  DEFAULT (0) FOR \[KhongtinhdiemHB\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  DEFAULT (0) FOR \[Khonghiendiem\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  DEFAULT ((0)) FOR \[DaybangtiengViet\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] ADD  DEFAULT ((0)) FOR \[KhongxetHocvu\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_CTDTCT\_Hocphan\] FOREIGN KEY(\[MaHP\])  
REFERENCES \[dbo\].\[Hocphan\] (\[MaHP\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] CHECK CONSTRAINT \[FK\_CTDTCT\_Hocphan\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_CTDTLop\_Lop\] FOREIGN KEY(\[MaL\])  
REFERENCES \[dbo\].\[Lop\] (\[MaL\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] CHECK CONSTRAINT \[FK\_CTDTLop\_Lop\]  
GO

ALTER TABLE \[dbo\].\[CTDTLop\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_CTDTLop\_NhomHPTC\] FOREIGN KEY(\[MaNHPTC\])  
REFERENCES \[dbo\].\[NhomHPTC\] (\[MaNHPTC\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[CTDTLop\] CHECK CONSTRAINT \[FK\_CTDTLop\_NhomHPTC\]  
GO

## \#20**.**/\* Table \[Hocky\]    Script Date: 27/06/2025 10:17:22 AM \*\*\*\*\*\*/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[Hocky\](  
	\[MaHK\] \[nvarchar\](10) NOT NULL,  
	\[Hocky\] \[nvarchar\](50) NULL,  
	\[Ngaybatdau\] \[datetime\] NULL,  
	\[Sotuan\] \[int\] NULL,  
	\[Ngayketthuc\] \[datetime\] NULL,  
	\[DkKehoach\_tu\] \[datetime\] NULL,  
	\[DkKehoach\_den\] \[datetime\] NULL,  
	\[DkHoclai\_tu\] \[datetime\] NULL,  
	\[DkHoclai\_den\] \[datetime\] NULL,  
	\[DkHoccaithien\_tu\] \[datetime\] NULL,  
	\[DkHoccaithien\_den\] \[datetime\] NULL,  
	\[DkTudo\_tu\] \[datetime\] NULL,  
	\[DkTudo\_den\] \[datetime\] NULL,  
	\[Dangkyhoc\] \[int\] NULL,  
	\[NgaybatdauT\] \[datetime\] NULL,  
	\[SotuanT\] \[int\] NULL,  
	\[NgayketthucT\] \[datetime\] NULL,  
	\[DkKehoach\_tuT\] \[datetime\] NULL,  
	\[DkKehoach\_denT\] \[datetime\] NULL,  
	\[DkHoclai\_tuT\] \[datetime\] NULL,  
	\[DkHoclai\_denT\] \[datetime\] NULL,  
	\[DkHoccaithien\_tuT\] \[datetime\] NULL,  
	\[DkHoccaithien\_denT\] \[datetime\] NULL,  
	\[DkTudo\_tuT\] \[datetime\] NULL,  
	\[DkTudo\_denT\] \[datetime\] NULL,  
	\[DangkyhocT\] \[int\] NULL,  
	\[NgaybatdauB\] \[datetime\] NULL,  
	\[SotuanB\] \[int\] NULL,  
	\[NgayketthucB\] \[datetime\] NULL,  
	\[DkKehoach\_tuB\] \[datetime\] NULL,  
	\[DkKehoach\_denB\] \[datetime\] NULL,  
	\[DkHoclai\_tuB\] \[datetime\] NULL,  
	\[DkHoclai\_denB\] \[datetime\] NULL,  
	\[DkHoccaithien\_tuB\] \[datetime\] NULL,  
	\[DkHoccaithien\_denB\] \[datetime\] NULL,  
	\[DkTudo\_tuB\] \[datetime\] NULL,  
	\[DkTudo\_denB\] \[datetime\] NULL,  
	\[DangkyhocB\] \[int\] NULL,  
	\[NgaybatdauM\] \[datetime\] NULL,  
	\[SotuanM\] \[int\] NULL,  
	\[NgayketthucM\] \[datetime\] NULL,  
	\[DkKehoach\_tuM\] \[datetime\] NULL,  
	\[DkKehoach\_denM\] \[datetime\] NULL,  
	\[DkHoclai\_tuM\] \[datetime\] NULL,  
	\[DkHoclai\_denM\] \[datetime\] NULL,  
	\[DkHoccaithien\_tuM\] \[datetime\] NULL,  
	\[DkHoccaithien\_denM\] \[datetime\] NULL,  
	\[DkTudo\_tuM\] \[datetime\] NULL,  
	\[DkTudo\_denM\] \[datetime\] NULL,  
	\[DangkyhocM\] \[int\] NULL,  
	\[NgaybatdauP\] \[datetime\] NULL,  
	\[SotuanP\] \[int\] NULL,  
	\[NgayketthucP\] \[datetime\] NULL,  
	\[DkKehoach\_tuP\] \[datetime\] NULL,  
	\[DkKehoach\_denP\] \[datetime\] NULL,  
	\[DkHoclai\_tuP\] \[datetime\] NULL,  
	\[DkHoclai\_denP\] \[datetime\] NULL,  
	\[DkHoccaithien\_tuP\] \[datetime\] NULL,  
	\[DkHoccaithien\_denP\] \[datetime\] NULL,  
	\[DkTudo\_tuP\] \[datetime\] NULL,  
	\[DkTudo\_denP\] \[datetime\] NULL,  
	\[DangkyhocP\] \[int\] NULL,  
	\[NgaybatdauD\] \[datetime\] NULL,  
	\[SotuanD\] \[int\] NULL,  
	\[NgayketthucD\] \[datetime\] NULL,  
	\[DkKehoach\_tuD\] \[datetime\] NULL,  
	\[DkKehoach\_denD\] \[datetime\] NULL,  
	\[DkHoclai\_tuD\] \[datetime\] NULL,  
	\[DkHoclai\_denD\] \[datetime\] NULL,  
	\[DkHoccaithien\_tuD\] \[datetime\] NULL,  
	\[DkHoccaithien\_denD\] \[datetime\] NULL,  
	\[DkTudo\_tuD\] \[datetime\] NULL,  
	\[DkTudo\_denD\] \[datetime\] NULL,  
	\[DangkyhocD\] \[int\] NULL,  
 CONSTRAINT \[PK\_Hocky\] PRIMARY KEY CLUSTERED   
(  
	\[MaHK\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[Hocky\] ADD  CONSTRAINT \[DF\_Hocky\_Dangdangky\]  DEFAULT (0) FOR \[Dangkyhoc\]  
GO

## **\#21.**/\* Table **\[ChucvuSV\]    Script Date: 03/09/2025 3:00:59 PM \*\*\*\*\*\*/**

**SET ANSI\_NULLS ON**  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE TABLE \[dbo\].\[ChucvuSV\](  
	\[MaCVSV\] \[nvarchar\](10) NOT NULL,  
	\[ChucvuSV\] \[nvarchar\](100) NOT NULL,  
	\[TT\] \[int\] NULL,  
	\[Macdinh\] \[bit\] NULL,  
 CONSTRAINT \[PK\_ChucvuSV\] PRIMARY KEY CLUSTERED   
(  
	\[MaCVSV\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[ChucvuSV\] ADD  CONSTRAINT \[DF\_ChucvuSV\_TT\]  DEFAULT (0) FOR \[TT\]  
GO

ALTER TABLE \[dbo\].\[ChucvuSV\] ADD  CONSTRAINT \[DF\_ChucvuSV\_Macdinh\]  DEFAULT (0) FOR \[Macdinh\]  
GO

## \#22**.**/\* Table \[QTHoctap\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[QTHoctap\](  
	\[MaSV\] \[nvarchar\](12) NOT NULL,  
	\[Thoigian\] \[datetime\] NOT NULL,  
	\[Noidung\] \[nvarchar\](200) NOT NULL,  
	\[Lop\] \[nvarchar\](100) NOT NULL,  
	\[Ghichu\] \[nvarchar\](255) NULL,  
	\[Quyetdinh\] \[nvarchar\](200) NULL,  
	\[Ngaybatdau\] \[datetime\] NULL,  
	\[MaHKbatdau\] \[nvarchar\](10) NULL,  
	\[Ngayketthuc\] \[datetime\] NULL,  
	\[MaHKketthuc\] \[nvarchar\](10) NULL,  
	\[Lydo\] \[nvarchar\](200) NULL,  
	\[Ghithem\] \[nvarchar\](200) NULL,  
	\[Ngayhoctiep\] \[datetime\] NULL,  
	\[MaHKhoctiep\] \[nvarchar\](10) NULL,  
	\[MaSVcu\] \[nvarchar\](12) NULL,  
	\[Quyetdinhhoctiep\] \[nvarchar\](200) NULL,  
 CONSTRAINT \[PK\_QTHoctap\] PRIMARY KEY CLUSTERED   
(  
	\[MaSV\] ASC,  
	\[Thoigian\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

ALTER TABLE \[dbo\].\[QTHoctap\]  WITH NOCHECK ADD  CONSTRAINT \[FK\_QTHoctap\_Sinhvien\] FOREIGN KEY(\[MaSV\])  
REFERENCES \[dbo\].\[Sinhvien\] (\[MaSV\])  
ON UPDATE CASCADE  
GO

ALTER TABLE \[dbo\].\[QTHoctap\] CHECK CONSTRAINT \[FK\_QTHoctap\_Sinhvien\]  
GO

## \#23**.**/\* Table \[QuyetdinhTN\]   \*\*\*\*\*\*/

CREATE TABLE \[dbo\].\[QuyetdinhTN\](  
	\[MaQDTN\] \[nvarchar\](10) NOT NULL,  
	\[So\] \[nvarchar\](200) NOT NULL,  
	\[Ngayky\] \[datetime\] NOT NULL,  
	\[Nguoiky\] \[nvarchar\](200) NULL,  
	\[Noidung\] \[nvarchar\](200) NULL,  
PRIMARY KEY CLUSTERED   
(  
	\[MaQDTN\] ASC  
)WITH (PAD\_INDEX \= OFF, STATISTICS\_NORECOMPUTE \= OFF, IGNORE\_DUP\_KEY \= OFF, ALLOW\_ROW\_LOCKS \= ON, ALLOW\_PAGE\_LOCKS \= ON, OPTIMIZE\_FOR\_SEQUENTIAL\_KEY \= OFF) ON \[PRIMARY\]  
) ON \[PRIMARY\]  
GO

## \#24./\* View \[dbo\].\[web\_SinhvienTinhtrang\]    Script Date: 30/09/2025 7:49:52 AM \*\*\*\*\***Phát sinh  mới \***/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE VIEW \[dbo\].\[web\_SinhvienTinhtrang\]  
AS  
SELECT        MaSV, Quyetdinh, Ngaybatdau, Ngayketthuc, (CASE WHEN Noidung \= N'Chuyển học tiếp' THEN N'Chuyển học tiếp' ELSE Lydo END) AS Lydo, Quyetdinhhoctiep  
FROM            dbo.QTHoctap  
WHERE        (Noidung \= N'Bảo lưu') AND (MaSVcu IS NULL) OR  
                         (Noidung \= N'Thôi học') OR  
                         (Noidung \= N'Chuyển học tiếp')  
UNION  
SELECT        dbo.Sinhvien.MaSV, dbo.QuyetdinhTN.So, dbo.QuyetdinhTN.Ngayky, NULL AS Ngaykt, dbo.QuyetdinhTN.Noidung, '' AS Ghithem  
FROM            dbo.Sinhvien INNER JOIN  
                         dbo.QuyetdinhTN ON dbo.Sinhvien.MaQDTN \= dbo.QuyetdinhTN.MaQDTN  
GO

EXEC sys.sp\_addextendedproperty @name=N'MS\_DiagramPane1', @value=N'\[0E232FF0-B466-11cf-A24F-00AA00A3EFFF, 1.00\]  
Begin DesignProperties \=   
   Begin PaneConfigurations \=   
      Begin PaneConfiguration \= 0  
         NumPanes \= 4  
         Configuration \= "(H (1\[22\] 4\[8\] 2\[33\] 3\) )"  
      End  
      Begin PaneConfiguration \= 1  
         NumPanes \= 3  
         Configuration \= "(H (1 \[50\] 4 \[25\] 3))"  
      End  
      Begin PaneConfiguration \= 2  
         NumPanes \= 3  
         Configuration \= "(H (1 \[50\] 2 \[25\] 3))"  
      End  
      Begin PaneConfiguration \= 3  
         NumPanes \= 3  
         Configuration \= "(H (4 \[30\] 2 \[40\] 3))"  
      End  
      Begin PaneConfiguration \= 4  
         NumPanes \= 2  
         Configuration \= "(H (1 \[56\] 3))"  
      End  
      Begin PaneConfiguration \= 5  
         NumPanes \= 2  
         Configuration \= "(H (2 \[66\] 3))"  
      End  
      Begin PaneConfiguration \= 6  
         NumPanes \= 2  
         Configuration \= "(H (4 \[50\] 3))"  
      End  
      Begin PaneConfiguration \= 7  
         NumPanes \= 1  
         Configuration \= "(V (3))"  
      End  
      Begin PaneConfiguration \= 8  
         NumPanes \= 3  
         Configuration \= "(H (1\[56\] 4\[18\] 2\) )"  
      End  
      Begin PaneConfiguration \= 9  
         NumPanes \= 2  
         Configuration \= "(H (1 \[75\] 4))"  
      End  
      Begin PaneConfiguration \= 10  
         NumPanes \= 2  
         Configuration \= "(H (1\[66\] 2\) )"  
      End  
      Begin PaneConfiguration \= 11  
         NumPanes \= 2  
         Configuration \= "(H (4 \[60\] 2))"  
      End  
      Begin PaneConfiguration \= 12  
         NumPanes \= 1  
         Configuration \= "(H (1) )"  
      End  
      Begin PaneConfiguration \= 13  
         NumPanes \= 1  
         Configuration \= "(V (4))"  
      End  
      Begin PaneConfiguration \= 14  
         NumPanes \= 1  
         Configuration \= "(V (2))"  
      End  
      ActivePaneConfig \= 0  
   End  
   Begin DiagramPane \=   
      Begin Origin \=   
         Top \= 0  
         Left \= \-952  
      End  
      Begin Tables \=   
      End  
   End  
   Begin SQLPane \=   
   End  
   Begin DataPane \=   
      Begin ParameterDefaults \= ""  
      End  
      Begin ColumnWidths \= 9  
         Width \= 284  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 2175  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
      End  
   End  
   Begin CriteriaPane \=   
      Begin ColumnWidths \= 11  
         Column \= 1440  
         Alias \= 900  
         Table \= 1170  
         Output \= 720  
         Append \= 1400  
         NewValue \= 1170  
         SortType \= 1350  
         SortOrder \= 1410  
         GroupBy \= 1350  
         Filter \= 1350  
         Or \= 1350  
         Or \= 1350  
         Or \= 1350  
      End  
   End  
End  
' , @level0type=N'SCHEMA',@level0name=N'dbo', @level1type=N'VIEW',@level1name=N'web\_SinhvienTinhtrang'  
GO

EXEC sys.sp\_addextendedproperty @name=N'MS\_DiagramPaneCount', @value=1 , @level0type=N'SCHEMA',@level0name=N'dbo', @level1type=N'VIEW',@level1name=N'web\_SinhvienTinhtrang'  
GO

## \#25./\* View \[dbo\].\[web\_SinhvienTN\]    Script Date: 30/08/2025 2:47:33 PM \*\*\*\*\*\***Phát sinh  mới \***/

SET ANSI\_NULLS ON  
GO

SET QUOTED\_IDENTIFIER ON  
GO

CREATE VIEW \[dbo\].\[web\_SinhvienTN\]  
AS  
SELECT        sv.MaL, sv.Tinhtrang, sv.MaSV, sv.Maso, sv.Holot, sv.Ten, sv.Gioitinh, sv.Ngaysinh, sv.Noisinh, sv.SoCMND, sv.Hokhau, sv.Diachi, sv.MaDT, sv.MaTG, sv.Sovaoso, sv.Sohieu, sv.Nguoiky, sv.Ngayky, sv.MaQDTN, sv.Dienthoai, sv.Email, sv.Noilamviec,   
                         sv.DiemRLTL, CASE WHEN sv.DiemRLTL \>= 90 THEN N'Xuất sắc' WHEN sv.DiemRLTL \>= 80 THEN N'Tốt' WHEN sv.DiemRLTL \>= 70 THEN N'Khá' WHEN sv.DiemRLTL \>= 50 THEN N'Trung bình' ELSE N'Yếu' END AS XeploaiRL,   
                         sv.DTBTL AS DiemTN10, sv.DTBTLBon AS DiemTN4, sv.Hangtotnghiep AS XeploaiTN  
FROM            EdumanUni\_CamauVKC.dbo.Sinhvien AS sv  
WHERE        sv.MaL IS NOT NULL  
UNION  
SELECT        svg.MaL\_goc, svg.Tinhtrang, svg.MaSV, svg.Maso, svg.Holot, svg.Ten, svg.Gioitinh, svg.Ngaysinh, svg.Noisinh, svg.SoCMND, svg.Hokhau, svg.Diachi,  svg.MaDT, svg.MaTG, svg.Sovaoso, svg.Sohieu, svg.Nguoiky, TRY\_CONVERT(datetime, svg.Ngayky, 103),   
                         svg.MaQDTN, svg.Dienthoai, svg.Email, svg.Noilamviec, svg.DiemHanhkiem,   
                         CASE WHEN svg.DiemHanhkiem \>= 90 THEN N'Xuất sắc' WHEN svg.DiemHanhkiem \>= 80 THEN N'Tốt' WHEN svg.DiemHanhkiem \>= 70 THEN N'Khá' WHEN svg.DiemHanhkiem \>= 50 THEN N'Trung bình' ELSE N'Yếu' END,   
                         CASE WHEN svg.DTBHTBon IS NULL THEN svg.DTBTK ELSE svg.DTBHT END, svg.DTBHTBon, CASE WHEN svg.DTBHTBon IS NULL THEN svg.XLTK ELSE svg.XLHTBon END  
FROM            Daotao\_CamauVKC.dbo.Sinhvien AS svg  
WHERE        svg.MaL\_goc IS NOT NULL;  
GO

EXEC sys.sp\_addextendedproperty @name=N'MS\_DiagramPane1', @value=N'\[0E232FF0-B466-11cf-A24F-00AA00A3EFFF, 1.00\]  
Begin DesignProperties \=   
   Begin PaneConfigurations \=   
      Begin PaneConfiguration \= 0  
         NumPanes \= 4  
         Configuration \= "(H (1\[24\] 4\[12\] 2\[19\] 3\) )"  
      End  
      Begin PaneConfiguration \= 1  
         NumPanes \= 3  
         Configuration \= "(H (1 \[50\] 4 \[25\] 3))"  
      End  
      Begin PaneConfiguration \= 2  
         NumPanes \= 3  
         Configuration \= "(H (1 \[50\] 2 \[25\] 3))"  
      End  
      Begin PaneConfiguration \= 3  
         NumPanes \= 3  
         Configuration \= "(H (4 \[30\] 2 \[40\] 3))"  
      End  
      Begin PaneConfiguration \= 4  
         NumPanes \= 2  
         Configuration \= "(H (1 \[56\] 3))"  
      End  
      Begin PaneConfiguration \= 5  
         NumPanes \= 2  
         Configuration \= "(H (2 \[66\] 3))"  
      End  
      Begin PaneConfiguration \= 6  
         NumPanes \= 2  
         Configuration \= "(H (4 \[50\] 3))"  
      End  
      Begin PaneConfiguration \= 7  
         NumPanes \= 1  
         Configuration \= "(V (3))"  
      End  
      Begin PaneConfiguration \= 8  
         NumPanes \= 3  
         Configuration \= "(H (1\[56\] 4\[18\] 2\) )"  
      End  
      Begin PaneConfiguration \= 9  
         NumPanes \= 2  
         Configuration \= "(H (1 \[75\] 4))"  
      End  
      Begin PaneConfiguration \= 10  
         NumPanes \= 2  
         Configuration \= "(H (1\[66\] 2\) )"  
      End  
      Begin PaneConfiguration \= 11  
         NumPanes \= 2  
         Configuration \= "(H (4 \[60\] 2))"  
      End  
      Begin PaneConfiguration \= 12  
         NumPanes \= 1  
         Configuration \= "(H (1) )"  
      End  
      Begin PaneConfiguration \= 13  
         NumPanes \= 1  
         Configuration \= "(V (4))"  
      End  
      Begin PaneConfiguration \= 14  
         NumPanes \= 1  
         Configuration \= "(V (2))"  
      End  
      ActivePaneConfig \= 0  
   End  
   Begin DiagramPane \=   
      Begin Origin \=   
         Top \= 0  
         Left \= 0  
      End  
      Begin Tables \=   
      End  
   End  
   Begin SQLPane \=   
   End  
   Begin DataPane \=   
      Begin ParameterDefaults \= ""  
      End  
      Begin ColumnWidths \= 24  
         Width \= 284  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
         Width \= 1500  
      End  
   End  
   Begin CriteriaPane \=   
      Begin ColumnWidths \= 11  
         Column \= 1440  
         Alias \= 900  
         Table \= 1170  
         Output \= 720  
         Append \= 1400  
         NewValue \= 1170  
         SortType \= 1350  
         SortOrder \= 1410  
         GroupBy \= 1350  
         Filter \= 1350  
         Or \= 1350  
         Or \= 1350  
         Or \= 1350  
      End  
   End  
End  
' , @level0type=N'SCHEMA',@level0name=N'dbo', @level1type=N'VIEW',@level1name=N'web\_SinhvienTN'  
GO

EXEC sys.sp\_addextendedproperty @name=N'MS\_DiagramPaneCount', @value=1 , @level0type=N'SCHEMA',@level0name=N'dbo', @level1type=N'VIEW',@level1name=N'web\_SinhvienTN'  
GO

