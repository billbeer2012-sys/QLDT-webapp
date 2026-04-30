/*
 * Đường dẫn file: server/utils/googleDrive.js
 * Thời gian tạo: 05/04/2026
 * Mô tả: Module tiện ích tương tác Google Drive API
 * - Tạo thư mục theo cấu trúc: {parentFolderName}/{Maso}/
 * - Upload file hồ sơ thí sinh
 * - Cấp quyền xem công khai cho folder
 */
const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

let driveClient = null;

/**
 * Khởi tạo Google Drive client từ Service Account credentials
 */
function initDriveClient() {
    if (driveClient) return driveClient;

    const credentialsPath = process.env.GOOGLE_DRIVE_CREDENTIALS_PATH || './google-credentials.json';
    const absolutePath = path.resolve(__dirname, '..', credentialsPath);

    if (!fs.existsSync(absolutePath)) {
        console.warn('[GoogleDrive] Credentials file not found:', absolutePath);
        console.warn('[GoogleDrive] Google Drive upload will be DISABLED.');
        return null;
    }

    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: absolutePath,
            scopes: ['https://www.googleapis.com/auth/drive'],
        });
        driveClient = google.drive({ version: 'v3', auth });
        console.log('[OK] Google Drive client initialized.');
        return driveClient;
    } catch (error) {
        console.error('[GoogleDrive] Failed to initialize:', error.message);
        return null;
    }
}

/**
 * Tìm hoặc tạo thư mục trong Google Drive
 * @param {string} parentId - ID thư mục cha
 * @param {string} folderName - Tên thư mục cần tạo
 * @returns {string} ID của thư mục đã tìm/tạo
 */
async function findOrCreateFolder(parentId, folderName) {
    const drive = initDriveClient();
    if (!drive) throw new Error('Google Drive not configured');

    // Tìm folder đã tồn tại
    console.log(`[GoogleDrive] Finding/creating folder "${folderName}" in parent: ${parentId}`);
    const searchRes = await drive.files.list({
        q: `name='${folderName}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
        spaces: 'drive',
        supportsAllDrives: true,
        includeItemsFromAllDrives: true
    });

    if (searchRes.data.files.length > 0) {
        return searchRes.data.files[0].id;
    }

    // Tạo folder mới
    const folderMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentId]
    };
    const folder = await drive.files.create({
        resource: folderMetadata,
        fields: 'id',
        supportsAllDrives: true
    });
    console.log(`[GoogleDrive] Created folder "${folderName}" with ID: ${folder.data.id}`);

    return folder.data.id;
}

/**
 * Upload file lên Google Drive
 * @param {string} folderId - ID thư mục đích
 * @param {string} fileName - Tên file
 * @param {Buffer} fileBuffer - Nội dung file
 * @param {string} mimeType - MIME type của file
 * @returns {Object} { id, webViewLink }
 */
async function uploadFile(folderId, fileName, fileBuffer, mimeType) {
    const drive = initDriveClient();
    if (!drive) throw new Error('Google Drive not configured');

    const { Readable } = require('stream');
    const bufferStream = new Readable();
    bufferStream.push(fileBuffer);
    bufferStream.push(null);

    const fileMetadata = {
        name: fileName,
        parents: [folderId]
    };

    const media = {
        mimeType: mimeType,
        body: bufferStream
    };

    const file = await drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, webViewLink',
        supportsAllDrives: true
    });
    console.log(`[GoogleDrive] Uploaded file "${fileName}" with ID: ${file.data.id}`);

    return file.data;
}

/**
 * Cấp quyền "Anyone with the link can view" cho file/folder
 * @param {string} fileId - ID file hoặc folder
 */
async function setPublicPermission(fileId) {
    const drive = initDriveClient();
    if (!drive) throw new Error('Google Drive not configured');

    await drive.permissions.create({
        fileId: fileId,
        requestBody: {
            role: 'reader',
            type: 'anyone'
        },
        supportsAllDrives: true
    });
}

/**
 * Lấy webViewLink của folder
 * @param {string} folderId - ID folder
 * @returns {string} webViewLink
 */
async function getFolderLink(folderId) {
    const drive = initDriveClient();
    if (!drive) throw new Error('Google Drive not configured');

    const file = await drive.files.get({
        fileId: folderId,
        fields: 'webViewLink',
        supportsAllDrives: true
    });

    return file.data.webViewLink;
}

/**
 * Upload tất cả file hồ sơ thí sinh lên Google Drive
 * @param {Array} files - Danh sách file từ multer (req.files)
 * @param {string} maso - Mã thí sinh (VD: D01003)
 * @param {string} parentFolderName - Tên thư mục cha (VD: "D01-Đợt 1 CĐ")
 * @returns {string|null} - WebViewLink của folder thí sinh hoặc null
 */
async function uploadApplicantFiles(files, maso, parentFolderName) {
    if (!files || files.length === 0) return null;
    
    const drive = initDriveClient();
    if (!drive) {
        console.warn('[GoogleDrive] Skipping upload - Drive not configured');
        return null;
    }

    const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
    if (!rootFolderId) {
        console.warn('[GoogleDrive] Skipping upload - GOOGLE_DRIVE_ROOT_FOLDER_ID not set');
        return null;
    }

    try {
        // Tìm/tạo folder theo đợt xét tuyển: VD "D01-Đợt 1 CĐ"
        const parentFolderId = await findOrCreateFolder(rootFolderId, parentFolderName);

        // Tìm/tạo folder theo mã thí sinh: D01003
        const applicantFolderId = await findOrCreateFolder(parentFolderId, maso);

        // Upload song song tất cả file
        const uploadPromises = files.map(file => {
            const safeFileName = `${file.fieldname}_${file.originalname}`;
            return uploadFile(applicantFolderId, safeFileName, file.buffer, file.mimetype);
        });
        await Promise.all(uploadPromises);

        // Cấp quyền xem cho folder thí sinh (có thể bị Workspace chặn - không critical)
        try {
            await setPublicPermission(applicantFolderId);
        } catch (permErr) {
            console.warn('[GoogleDrive] setPublicPermission skipped (Workspace may restrict):', permErr.message);
        }

        // Lấy link folder
        const folderLink = await getFolderLink(applicantFolderId);
        console.log('[GoogleDrive] Upload completed. Folder link:', folderLink);
        return folderLink;

    } catch (error) {
        console.error('[GoogleDrive] Upload failed:', error.message);
        if (error.errors) console.error('[GoogleDrive] Details:', JSON.stringify(error.errors));
        // Không throw lỗi - cho phép flow tiếp tục dù upload thất bại
        return null;
    }
}

module.exports = {
    initDriveClient,
    findOrCreateFolder,
    uploadFile,
    setPublicPermission,
    getFolderLink,
    uploadApplicantFiles
};
