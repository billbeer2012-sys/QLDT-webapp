/*
 * dangkyxettuyen.js - Logic cho trang đăng ký xét tuyển trực tuyến
 * Thời gian tạo: 14/04/2026
 * bổ sung Mã nghề vào bảng nguyện vọng
 */

// === CẤU HÌNH ===
const _host = window.location.hostname;
const _isLocal = !_host || _host === 'localhost' || _host === '127.0.0.1' || _host.startsWith('192.168.') || window.location.protocol === 'file:';
const API_BASE = _isLocal
    ? 'https://localhost:3000/api/public'
    : 'https://camauvkc.edu.vn:3000/api/public';

// === STATE ===
let lookups = {};
let selectedPeriod = null;
let aspirations = [{ MaNVXT: 1, MaNG: '', MaTHXT: '003' }];
let uploadedFiles = {}; // { hs2: File, hs12: File, ... }
let currentStep = 1;
let logoBase64 = null; // Pre-loaded logo cho PDF

// === KHỞI TẠO ===
document.getElementById('currentYear').textContent = new Date().getFullYear();
document.getElementById('fNamTN').value = new Date().getFullYear();

// Dark mode
const dmToggle = document.getElementById('dark-mode-toggle');
const dmIcon = dmToggle.querySelector('i');
function updateDM() { dmIcon.className = document.documentElement.classList.contains('dark') ? 'fas fa-sun' : 'fas fa-moon'; }
dmToggle.addEventListener('click', () => { const d = document.documentElement.classList.toggle('dark'); localStorage.theme = d ? 'dark' : 'light'; updateDM(); });
updateDM();

// Pre-load logo cho PDF (non-blocking)
(function preloadLogo() {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = function () {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext('2d').drawImage(img, 0, 0);
            logoBase64 = canvas.toDataURL('image/jpeg');
        } catch (e) { console.warn('Logo preload failed:', e); }
    };
    img.src = 'https://camauvkc.edu.vn/img/Logo.jpg';
})();

// Load dữ liệu
(async function init() {
    try {
        const res = await axios.get(`${API_BASE}/admission-lookups`);
        lookups = res.data;
        populateDropdowns();
        document.getElementById('loadingSection').classList.add('hidden');
        document.getElementById('step1').classList.remove('hidden');
    } catch (err) {
        document.getElementById('loadingSection').innerHTML = `<div class="text-red-500 text-center"><i class="fas fa-exclamation-triangle text-3xl mb-2"></i><p class="font-semibold">Lỗi kết nối server</p><p class="text-sm mt-1">${err.message}</p></div>`;
    }
})();

function populateDropdowns() {
    const d = lookups;
    // Đợt xét tuyển
    const cbo = document.getElementById('cboPeriod');
    d.periods.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.MaDXT;
        opt.textContent = p.Ghichu;
        opt.dataset.json = JSON.stringify(p);
        cbo.appendChild(opt);
    });
    // Nơi sinh
    fillSelect('fNoisinh', d.noiSinhList.map(v => ({ value: v, label: v })), 'Tỉnh Cà Mau');
    // Dân tộc
    fillSelect('fDantoc', d.danTocList.map(v => ({ value: v.MaDT, label: v.Dantoc })), d.danTocList[0]?.MaDT);
    // Tôn giáo
    fillSelect('fTongiao', d.tonGiaoList.map(v => ({ value: v.MaTG, label: v.Tongiao })), d.tonGiaoList[0]?.MaTG);
    // ĐTCS
    fillSelect('fDTCS', d.dtcsList.map(v => ({ value: v.MaDTCS, label: v.DTCS })), d.dtcsList[0]?.MaDTCS);
    // Trình độ VH
    d.trinhDoList.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; document.getElementById('fTrinhdoVH').appendChild(o); });
    d.truongPTList.forEach(v => { const o = document.createElement('option'); o.value = v.MaTHPT; o.textContent = v.TruongTHPT; document.getElementById('fTruongPT').appendChild(o); });
    document.getElementById('fTruongPT').value = '000';
    onTruongPTChange();
    // Nơi cấp
    d.noiCapList.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; document.getElementById('fNoicap').appendChild(o); });
}

function fillSelect(id, items, defaultVal) {
    const sel = document.getElementById(id);
    items.forEach(i => { const o = document.createElement('option'); o.value = i.value; o.textContent = i.label; sel.appendChild(o); });
    if (defaultVal) sel.value = defaultVal;
}

// === STEP 1: Đợt xét tuyển & Nguyện vọng ===
function onPeriodChange() {
    const cbo = document.getElementById('cboPeriod');
    const opt = cbo.options[cbo.selectedIndex];
    if (!opt.value) {
        selectedPeriod = null;
        document.getElementById('periodInfoBox').classList.add('hidden');
        document.getElementById('aspirationSection').classList.add('hidden');
        checkStep1();
        return;
    }
    selectedPeriod = JSON.parse(opt.dataset.json);
    document.getElementById('infoDotXT').textContent = selectedPeriod.DotXT;
    document.getElementById('infoNgayKT').textContent = moment(selectedPeriod.Ngayketthuc).format('DD/MM/YYYY');
    document.getElementById('infoNgayXT').textContent = selectedPeriod.NgayXetTuyen ? moment(selectedPeriod.NgayXetTuyen).format('DD/MM/YYYY') : 'Chưa xác định';
    document.getElementById('periodInfoBox').classList.remove('hidden');
    document.getElementById('aspirationSection').classList.remove('hidden');
    aspirations = [{ MaNVXT: 1, MaNG: '', MaTHXT: '003' }];
    renderAspirations();
    renderHoSoTrinhDo();
    checkStep1();
}

function renderAspirations() {
    const container = document.getElementById('aspirationList');
    const nganhForPeriod = lookups.nganhHocList.filter(n => n.MaDXT === selectedPeriod.MaDXT);
    container.innerHTML = '';
    aspirations.forEach((asp, idx) => {
        const selectedMaNGs = aspirations.filter((_, i) => i !== idx).map(a => a.MaNG).filter(Boolean);
        const div = document.createElement('div');
        div.className = 'flex items-center gap-3';
        let optionsHtml = '<option value="">-- Chọn ngành học --</option>';
        nganhForPeriod.forEach(n => {
            if (!selectedMaNGs.includes(n.MaNG)) {
                const sel = n.MaNG === asp.MaNG ? 'selected' : '';
                optionsHtml += `<option value="${n.MaNG}" ${sel}>${n.Dacdiem || n.Tennganh} (${n.BacDTHienthi || ''})</option>`;
            }
        });
        div.innerHTML = `
            <span class="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold shrink-0">${asp.MaNVXT}</span>
            <select class="form-input form-select flex-grow" onchange="onAspirationChange(${idx}, this.value)">${optionsHtml}</select>
            ${idx > 0 ? `<button type="button" onclick="removeAspiration(${idx})" class="text-red-400 hover:text-red-600"><i class="fas fa-trash-alt"></i></button>` : ''}
        `;
        container.appendChild(div);
    });
    document.getElementById('btnAddNV').classList.toggle('hidden', aspirations.length >= 3 || !selectedPeriod);
}

function onAspirationChange(idx, val) {
    aspirations[idx].MaNG = val;
    const mapping = lookups.nganhToHopMapping.find(m => m.MaNG === val && m.MaDXT === selectedPeriod.MaDXT);
    aspirations[idx].MaTHXT = mapping ? mapping.MaTHXT : '003';
    renderAspirations();
    checkStep1();
}
function addAspiration() {
    if (aspirations.length < 3) { aspirations.push({ MaNVXT: aspirations.length + 1, MaNG: '', MaTHXT: '003' }); renderAspirations(); }
}
function removeAspiration(idx) {
    aspirations.splice(idx, 1);
    aspirations.forEach((a, i) => a.MaNVXT = i + 1);
    renderAspirations(); checkStep1();
}
function checkStep1() {
    document.getElementById('btnNext1').disabled = !(selectedPeriod && aspirations[0]?.MaNG);
}

// === HỒ SƠ NỘP ===
const hosoChungConfig = [
    { key: 'hs1', label: '1. Phiếu đăng ký dự tuyển', disabled: true, defaultVal: true, hasUpload: false },
    { key: 'hs2', label: '2. Sơ yếu lý lịch (theo mẫu)', hasUpload: true },
    { key: 'hs12', label: '3. Căn cước công dân (2 mặt)', hasUpload: true },
    { key: 'hs11', label: '4. Ảnh màu (chân dung)', hasUpload: true },
    { key: 'hs13', label: '5. Giấy ưu tiên', isText: true, hasUpload: true },
];
const hosoTrinhDoConfig = {
    'Trung cấp': [
        { key: 'hs6', label: 'Bằng tốt nghiệp THCS', hasUpload: true },
        { key: 'hs7', label: '(hoặc) GCN tốt nghiệp THCS', hasUpload: true },
        { key: 'hs9', label: 'Học bạ THCS', hasUpload: true },
    ],
    'Cao đẳng': [
        { key: 'hs4', label: 'Bằng tốt nghiệp THPT', hasUpload: true },
        { key: 'hs5', label: '(hoặc) GCN Tốt nghiệp THPT', hasUpload: true },
        { key: 'hs8', label: 'Học bạ THPT', hasUpload: true },
    ],
    'Liên thông': [
        { key: 'hs15', label: 'Bằng Trung cấp', hasUpload: true },
        { key: 'hs16', label: 'Bảng điểm THPT', hasUpload: true },
        { key: 'hs14', label: 'Học bạ THPT', hasUpload: true },
    ]
};

function renderHoSoChung() {
    const container = document.getElementById('hosoChungList');
    container.innerHTML = '';
    hosoChungConfig.forEach(hs => {
        container.appendChild(createHosoItem(hs));
    });
}
renderHoSoChung();

function renderHoSoTrinhDo() {
    const container = document.getElementById('hosoTrinhDoList');
    container.innerHTML = '';
    if (!selectedPeriod) { container.innerHTML = '<p class="text-sm text-gray-400 italic">Vui lòng chọn Trình độ - Địa điểm trước</p>'; return; }
    const ghichu = selectedPeriod.Ghichu || '';
    let matched = false;
    for (const [key, items] of Object.entries(hosoTrinhDoConfig)) {
        const isLT = key === 'Liên thông' && (ghichu.includes('Liên thông') || ghichu.includes('LT'));
        if (ghichu.includes(key) || isLT) {
            matched = true;
            const h4 = document.createElement('h4'); h4.className = 'font-semibold text-gray-600 dark:text-gray-300 text-sm'; h4.textContent = key;
            container.appendChild(h4);
            items.forEach(hs => container.appendChild(createHosoItem(hs)));
        }
    }
    if (!matched) container.innerHTML = '<p class="text-sm text-gray-400 italic">Không có hồ sơ theo trình độ</p>';
}

function createHosoItem(hs) {
    const div = document.createElement('div');
    div.className = 'flex flex-wrap items-center gap-2';
    if (hs.isText) {
        div.innerHTML = `
            <input id="input_${hs.key}" class="form-input flex-grow" style="max-width:220px" placeholder="${hs.label}" oninput="toggleUploadBtn('${hs.key}', this.value)">
            <label id="uploadBtn_${hs.key}" class="file-upload-btn hidden"><i class="fas fa-upload"></i> Tải lên<input type="file" accept="image/*,application/pdf" class="hidden" onchange="onFileSelect('${hs.key}', this)"></label>
            <span id="fileName_${hs.key}" class="text-xs text-green-600 hidden"><i class="fas fa-check-circle mr-1"></i><span></span></span>`;
    } else {
        const checked = hs.defaultVal ? 'checked' : '';
        const disabled = hs.disabled ? 'disabled' : '';
        const opacity = hs.disabled ? 'opacity-60' : '';
        div.innerHTML = `
            <label class="flex items-center gap-2 cursor-pointer ${opacity}">
                <input type="checkbox" id="cb_${hs.key}" ${checked} ${disabled} class="h-4 w-4 rounded" onchange="onHosoCheck('${hs.key}', this.checked)">
                <span class="text-sm">${hs.label}</span>
            </label>
            ${hs.hasUpload ? `
                <label id="uploadBtn_${hs.key}" class="file-upload-btn hidden"><i class="fas fa-upload"></i> Tải lên<input type="file" accept="image/*,application/pdf" class="hidden" onchange="onFileSelect('${hs.key}', this)"></label>
                <span id="fileName_${hs.key}" class="text-xs text-green-600 hidden"><i class="fas fa-check-circle mr-1"></i><span></span></span>
            ` : ''}`;
    }
    return div;
}

function onHosoCheck(key, checked) {
    const btn = document.getElementById(`uploadBtn_${key}`);
    if (btn) btn.classList.toggle('hidden', !checked);
    if (!checked) { delete uploadedFiles[key]; const fn = document.getElementById(`fileName_${key}`); if (fn) fn.classList.add('hidden'); }
}
function toggleUploadBtn(key, val) {
    const btn = document.getElementById(`uploadBtn_${key}`);
    if (btn) btn.classList.toggle('hidden', !val.trim());
    if (!val.trim()) { delete uploadedFiles[key]; const fn = document.getElementById(`fileName_${key}`); if (fn) fn.classList.add('hidden'); }
}
function onFileSelect(key, input) {
    if (input.files[0]) {
        uploadedFiles[key] = input.files[0];
        const nameEl = document.getElementById(`fileName_${key}`);
        nameEl.querySelector('span').textContent = input.files[0].name;
        nameEl.classList.remove('hidden');
        const btn = document.getElementById(`uploadBtn_${key}`);
        btn.classList.add('file-uploaded');
    }
}

// === TRƯỜNG PT → KHU VỰC ===
function onTruongPTChange() {
    const val = document.getElementById('fTruongPT').value;
    const truong = lookups.truongPTList.find(t => t.MaTHPT === val);
    document.getElementById('fKhuVuc').value = truong ? truong.MaKV : 'KV3';
}

// === NAVIGATION ===
function goToStep(step) {
    if (step === 2 && currentStep === 1) {
        if (!selectedPeriod || !aspirations[0]?.MaNG) return;
    }
    if (step === 3 && currentStep === 2) {
        if (!validateStep2()) return;
        buildReview();
    }
    document.getElementById('step1').classList.add('hidden');
    document.getElementById('step2').classList.add('hidden');
    document.getElementById('step3').classList.add('hidden');
    document.getElementById(`step${step}`).classList.remove('hidden');
    [1, 2, 3].forEach(i => {
        const ind = document.getElementById(`stepInd${i}`);
        ind.className = 'step-indicator w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm';
        if (i < step) ind.classList.add('completed', 'shadow');
        else if (i === step) ind.classList.add('active', 'shadow');
        else { ind.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-500'); }
    });
    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep2() {
    const required = [
        { id: 'fHolot', name: 'Họ lót' }, { id: 'fTen', name: 'Tên' },
        { id: 'fNgaysinh', name: 'Ngày sinh' }, { id: 'fCCCD', name: 'Số CCCD' },
        { id: 'fDienthoai', name: 'Điện thoại' },
        { id: 'fEmail', name: 'Email' }, { id: 'fDiachi', name: 'Địa chỉ' },
        { id: 'fTrinhdoVH', name: 'Trình độ VH' }, { id: 'fNamTN', name: 'Năm TN' }
    ];
    for (const f of required) {
        if (!document.getElementById(f.id).value.trim()) {
            alert(`Vui lòng nhập: ${f.name}`);
            document.getElementById(f.id).focus();
            return false;
        }
    }
    const email = document.getElementById('fEmail').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('emailWarning').classList.remove('hidden');
        document.getElementById('fEmail').focus();
        return false;
    }
    document.getElementById('emailWarning').classList.add('hidden');
    return true;
}

// === REVIEW ===
function capitalizeWords(str) {
    return str ? str.toLowerCase().replace(/(^|\s)\S/g, l => l.toUpperCase()) : '';
}

function buildReview() {
    const nganhList = aspirations.filter(a => a.MaNG).map(a => {
        const n = lookups.nganhHocList.find(ng => ng.MaNG === a.MaNG);
        return `NV${a.MaNVXT}: ${n ? (n.Dacdiem || n.Tennganh) : 'N/A'}`;
    }).join('<br>');
    const hoTen = `${capitalizeWords(document.getElementById('fHolot').value)} ${capitalizeWords(document.getElementById('fTen').value)}`;
    const truong = lookups.truongPTList.find(t => t.MaTHPT === document.getElementById('fTruongPT').value);

    document.getElementById('reviewContent').innerHTML = `
        <table class="review-table w-full"><tbody>
            <tr><th>Đợt xét tuyển</th><td>${selectedPeriod.DotXT} (${selectedPeriod.Ghichu})</td></tr>
            <tr><th>Nguyện vọng</th><td>${nganhList}</td></tr>
            <tr><th>Họ và tên</th><td class="font-bold">${hoTen}</td></tr>
            <tr><th>Giới tính</th><td>${document.querySelector('input[name="gioitinh"]:checked').value === 'true' ? 'Nữ' : 'Nam'}</td></tr>
            <tr><th>Ngày sinh</th><td>${moment(document.getElementById('fNgaysinh').value).format('DD/MM/YYYY')}</td></tr>
            <tr><th>Số CCCD</th><td>${document.getElementById('fCCCD').value}</td></tr>
            <tr><th>Email</th><td class="text-blue-600">${document.getElementById('fEmail').value}</td></tr>
            <tr><th>Điện thoại</th><td>${document.getElementById('fDienthoai').value || '-'}</td></tr>
            <tr><th>Địa chỉ</th><td>${document.getElementById('fDiachi').value}</td></tr>
            <tr><th>Trường PT</th><td>${truong ? truong.TruongTHPT : '-'}</td></tr>
            <tr><th>Ghi chú</th><td>${document.getElementById('fGhichu').value || '-'}</td></tr>
            <tr><th>Hồ sơ đính kèm</th><td>${Object.keys(uploadedFiles).length > 0 ? Object.entries(uploadedFiles).map(([k, f]) => `<span class="text-green-600 text-xs"><i class="fas fa-file mr-1"></i>${f.name}</span>`).join('<br>') : '<span class="text-gray-400">Không có</span>'}</td></tr>
        </tbody></table>`;
    document.getElementById('reviewEmail').textContent = document.getElementById('fEmail').value;
}

// === SUBMIT ===
async function submitForm() {
    const btn = document.getElementById('btnSubmit');
    btn.disabled = true;
    document.getElementById('submitOverlay').classList.remove('hidden');

    try {
        // Build applicantData
        const applicantData = {
            MaDXT: selectedPeriod.MaDXT,
            Holot: capitalizeWords(document.getElementById('fHolot').value),
            Ten: capitalizeWords(document.getElementById('fTen').value),
            Gioitinh: document.querySelector('input[name="gioitinh"]:checked').value === 'true',
            Ngaysinh: document.getElementById('fNgaysinh').value || null,
            Noisinh: document.getElementById('fNoisinh').value,
            MaDT: document.getElementById('fDantoc').value,
            MaTG: document.getElementById('fTongiao').value,
            MaDTCS: document.getElementById('fDTCS').value,
            SoCMND: document.getElementById('fCCCD').value,
            NgaycapCMND: document.getElementById('fNgaycapCMND').value || null,
            NoicapCMND: document.getElementById('fNoicap').value,
            Dienthoai: document.getElementById('fDienthoai').value,
            Email: document.getElementById('fEmail').value,
            Diachi: document.getElementById('fDiachi').value,
            Hokhau: document.getElementById('fHokhau').value,
            Fld01: document.getElementById('fTrinhdoVH').value,
            NamTN: parseInt(document.getElementById('fNamTN').value) || null,
            MaTHPT: document.getElementById('fTruongPT').value,
            MaKV: document.getElementById('fKhuVuc').value,
            Ghichu: document.getElementById('fGhichu').value,
            // Hồ sơ chung
            hs1: true,
            hs2: !!(document.getElementById('cb_hs2')?.checked && uploadedFiles['hs2']),
            hs12: !!(document.getElementById('cb_hs12')?.checked && uploadedFiles['hs12']),
            hs11: !!(document.getElementById('cb_hs11')?.checked && uploadedFiles['hs11']),
            hs13: uploadedFiles['hs13'] ? document.getElementById('input_hs13')?.value : '',
            // Hồ sơ trình độ
            hs4: !!(document.getElementById('cb_hs4')?.checked && uploadedFiles['hs4']),
            hs5: !!(document.getElementById('cb_hs5')?.checked && uploadedFiles['hs5']),
            hs8: !!(document.getElementById('cb_hs8')?.checked && uploadedFiles['hs8']),
            hs6: !!(document.getElementById('cb_hs6')?.checked && uploadedFiles['hs6']),
            hs7: !!(document.getElementById('cb_hs7')?.checked && uploadedFiles['hs7']),
            hs9: !!(document.getElementById('cb_hs9')?.checked && uploadedFiles['hs9']),
            hs15: !!(document.getElementById('cb_hs15')?.checked && uploadedFiles['hs15']),
            hs16: !!(document.getElementById('cb_hs16')?.checked && uploadedFiles['hs16']),
            hs14: !!(document.getElementById('cb_hs14')?.checked && uploadedFiles['hs14']),
        };

        // Build FormData
        const formData = new FormData();
        formData.append('applicantData', JSON.stringify(applicantData));
        formData.append('aspirations', JSON.stringify(aspirations.filter(a => a.MaNG)));
        Object.entries(uploadedFiles).forEach(([key, file]) => {
            formData.append(key, file, file.name);
        });

        document.getElementById('overlayText').textContent = 'Đang lưu dữ liệu...';
        const res = await axios.post(`${API_BASE}/register-admission`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000
        });

        const result = res.data;
        document.getElementById('successMaso').textContent = result.Maso;

        // Gửi email (non-blocking)
        document.getElementById('overlayText').textContent = 'Đang gửi email xác nhận...';
        try {
            // Tạo PDF đơn giản
            const pdfBase64 = generateSimplePDF(result, applicantData);
            if (pdfBase64) {
                // Build thông tin review để backend xây dựng email body
                const truong = lookups.truongPTList.find(t => t.MaTHPT === applicantData.MaTHPT);
                const nganhInfo = aspirations.filter(a => a.MaNG).map(a => {
                    const n = lookups.nganhHocList.find(ng => ng.MaNG === a.MaNG);
                    return { NV: a.MaNVXT, Tennganh: n ? (n.Dacdiem || n.Tennganh) : 'N/A', BacDT: n ? (n.BacDTHienthi || '') : '' };
                });

                await axios.post(`${API_BASE}/send-receipt`, {
                    email: applicantData.Email,
                    pdfBase64: pdfBase64,
                    maso: result.Maso,
                    namXetTuyen: new Date().getFullYear(),
                    applicantInfo: {
                        Holot: applicantData.Holot,
                        Ten: applicantData.Ten,
                        Gioitinh: applicantData.Gioitinh ? 'Nữ' : 'Nam',
                        Ngaysinh: applicantData.Ngaysinh ? moment(applicantData.Ngaysinh).format('DD/MM/YYYY') : '',
                        SoCMND: applicantData.SoCMND,
                        Dienthoai: applicantData.Dienthoai,
                        Email: applicantData.Email,
                        Diachi: applicantData.Diachi,
                        Hokhau: applicantData.Hokhau,
                        TruongPT: truong ? truong.TruongTHPT : '',
                        NamTN: applicantData.NamTN,
                        DotXT: selectedPeriod.DotXT + ' (' + selectedPeriod.Ghichu + ')',
                        NganhHoc: nganhInfo,
                        HoSo: Object.keys(uploadedFiles).length
                    }
                });
            }
        } catch (emailErr) {
            console.warn('Email sending failed:', emailErr);
        }

        // Show success
        document.getElementById('submitOverlay').classList.add('hidden');
        document.getElementById('step3').classList.add('hidden');
        document.getElementById('successSection').classList.remove('hidden');
        [1, 2, 3].forEach(i => document.getElementById(`stepInd${i}`).classList.add('completed'));

    } catch (err) {
        document.getElementById('submitOverlay').classList.add('hidden');
        btn.disabled = false;
        const msg = err.response?.data?.error || err.message || 'Lỗi không xác định';
        alert('❌ Đăng ký thất bại!\n\n' + msg);
    }
}

// === PDF GENERATION (Simple version using jsPDF) ===
function generateSimplePDF(result, applicantData) {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

        // --- NHÚNG FONT TIMES NEW ROMAN (hỗ trợ tiếng Việt) ---
        if (typeof timesNewRomanNormal !== 'undefined') {
            doc.addFileToVFS('Times-New-Roman-Normal.ttf', timesNewRomanNormal);
            doc.addFileToVFS('Times-New-Roman-Bold.ttf', timesNewRomanBold);
            doc.addFileToVFS('Times-New-Roman-Italic.ttf', timesNewRomanItalic);
            doc.addFont('Times-New-Roman-Normal.ttf', 'Times-New-Roman', 'normal');
            doc.addFont('Times-New-Roman-Bold.ttf', 'Times-New-Roman', 'bold');
            doc.addFont('Times-New-Roman-Italic.ttf', 'Times-New-Roman', 'italic');
            doc.setFont('Times-New-Roman', 'normal');
        }

        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 40;
        let y = 50;

        // --- LOGO (1cm từ lề trái, 1cm từ lề trên) ---
        if (logoBase64) {
            try {
                const logoX = 28; // ~1cm
                const logoY = 28; // ~1cm
                const logoSize = 60; // ~2cm
                doc.addImage(logoBase64, 'JPEG', logoX, logoY, logoSize, logoSize);
            } catch (logoErr) { console.warn('Logo insert failed:', logoErr); }
        }
        doc.setFont('Times-New-Roman', 'bold');
        doc.setFontSize(13);
        doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', pageWidth / 2, y, { align: 'center' });
        y += 15;
        doc.text('Độc lập - Tự do - Hạnh phúc', pageWidth / 2, y, { align: 'center' });
        y += 10;
        doc.setLineWidth(0.5);
        doc.line(margin + 160, y, pageWidth - margin - 160, y);
        y += 40;

        doc.setFontSize(14);
        doc.text('PHIẾU ĐĂNG KÝ DỰ TUYỂN VÀO GIÁO DỤC NGHỀ NGHIỆP', pageWidth / 2, y, { align: 'center' });
        y += 20;
        // doc.setFontSize(11);
        // doc.setFont('Times-New-Roman', 'normal');
        doc.text(`Năm: ${new Date().getFullYear()}`, pageWidth / 2, y, { align: 'center' });
        y += 30;

        doc.setFont('Times-New-Roman', 'bold');
        doc.setFontSize(12);
        doc.text('I. THÔNG TIN THÍ SINH', margin, y);
        y += 20;
        doc.setFont('Times-New-Roman', 'normal');
        doc.setFontSize(11);
        const gioiTinh = applicantData.Gioitinh === true || applicantData.Gioitinh === 'true' ? 'Nữ' : 'Nam';
        const trinhdoVH = document.getElementById('fTrinhdoVH')?.options[document.getElementById('fTrinhdoVH').selectedIndex]?.text || applicantData.Fld01 || '';
        const info = [
            ['Mã thí sinh:', result.Maso],
            ['Họ và tên:', `${applicantData.Holot} ${applicantData.Ten}`],
            ['Ngày sinh:', applicantData.Ngaysinh ? moment(applicantData.Ngaysinh).format('DD/MM/YYYY') : ''],
            ['Giới tính:', gioiTinh],
            ['Trình độ văn hóa:', trinhdoVH],
            ['Năm tốt nghiệp:', String(applicantData.NamTN || '')],
            ['Số CCCD:', applicantData.SoCMND],
            ['Điện thoại:', applicantData.Dienthoai || ''],
            ['Email:', applicantData.Email],
            ['Địa chỉ:', applicantData.Diachi || ''],
        ];
        info.forEach(([label, val]) => {
            doc.setFont('Times-New-Roman', 'normal');
            doc.text(`- ${label}`, margin + 10, y);
            doc.setFont('Times-New-Roman', 'bold');
            doc.text(val || '', margin + 100, y);
            y += 18;
        });
        y += 18;
        doc.setFont('Times-New-Roman', 'bold');
        doc.setFontSize(12);
        doc.text('II. THÔNG TIN ĐĂNG KÝ', margin, y);
        y += 18;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('- Tên trường:', margin + 10, y);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('TRƯỜNG CĐN VIỆT NAM - HÀN QUỐC CÀ MAU', margin + 80, y);
        y += 18;
        doc.setFont('Times-New-Roman', 'normal');
        doc.text('- Mã trường:', margin + 10, y);
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('D99', margin + 80, y);
        y += 18;
        doc.text('- Nguyện vọng đăng ký:', margin + 10, y);
        y += 18;
        const aspBody = aspirations.filter(a => a.MaNG).map(a => {
            const n = lookups.nganhHocList.find(ng => ng.MaNG === a.MaNG);
            return [String(a.MaNVXT), n ? (n.Dacdiem || n.Tennganh) : 'N/A', n ? (n.BacDTHienthi || '') : '', n ? (n.Manganh || '') : ''];
        });
        doc.autoTable({
            startY: y, head: [['NV', 'Nghề đăng ký xét tuyển', 'Trình độ', 'Mã nghề']], body: aspBody, theme: 'grid',
            headStyles: { fillColor: [230, 230, 230], textColor: 0, halign: 'center', fontStyle: 'bold', fontSize: 11, font: 'Times-New-Roman' },
            bodyStyles: { fontSize: 11, textColor: 0, font: 'Times-New-Roman' },
            columnStyles: { 0: { halign: 'center', cellWidth: 30 }, 2: { halign: 'center', cellWidth: 65 }, 3: { halign: 'center', cellWidth: 65 } },
            margin: { left: margin, right: margin }
        });
        y = doc.lastAutoTable.finalY + 20;

        doc.setFont('Times-New-Roman', 'italic');
        doc.setFontSize(10);
        doc.text('Hình thức nộp: Trực tuyến (Online)', margin, y);
        doc.setFont('Times-New-Roman', 'italic');
        doc.setFontSize(12);
        y += 15;
        doc.text(`Ngày nộp ${moment().format('DD/MM/YYYY HH:mm')}`, margin + 400, y, { align: 'center' });
        y += 15;
        doc.setFont('Times-New-Roman', 'bold');
        doc.text('Người nộp', margin + 400, y, { align: 'center' });
        y += 70;
        doc.text(`${applicantData.Holot} ${applicantData.Ten}`, margin + 400, y, { align: 'center' });


        // Footer
        doc.setFont('Times-New-Roman', 'normal');
        const finalY = doc.internal.pageSize.getHeight() - 10;
        doc.setLineWidth(0.5);
        doc.line(margin, finalY - 35, pageWidth - margin, finalY - 35);
        doc.setFontSize(8);
        doc.text('ĐT: (02903) 592 101 - (02903) 592 102 | Website: https://camauvkc.edu.vn', margin, finalY - 20);
        doc.text(moment().format('DD/MM/YYYY HH:mm:ss'), pageWidth - margin, finalY - 20, { align: 'right' });

        return doc.output('datauristring');
    } catch (err) {
        console.error('PDF generation error:', err);
        return null;
    }
}
