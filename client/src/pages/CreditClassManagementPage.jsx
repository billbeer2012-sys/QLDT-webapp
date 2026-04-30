/*
 * Đường dẫn file: client/src/pages/CreditClassManagementPage.jsx
 * Cập nhật: 05/03/2026
 * Tóm tắt:
 * - Chức năng 1: Xử lý lựa chọn bên khung trái (cây cấp 1 - cấp 5)
 * - Gọi CreditClassList (chức năng 2) và StudentList (chức năng 3)
 * - UI/UX mobile
 */
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axiosInstance from '../api/axios';
import { toast } from 'react-hot-toast';
import { Resizable } from 're-resizable';
import {
    Search, ChevronDown, ChevronRight, Folder, Calendar, Users, BookOpen, Library,
    Loader, ChevronsDown, ChevronsUp, PanelLeftClose, PanelLeftOpen,
    Save, Ban,
    ArrowLeft, Menu, X as XIcon,
} from 'lucide-react';
import { useDebounce } from 'use-debounce';
import moment from 'moment';
import { cn } from '../lib/utils';
import useAuthStore from '../store/authStore';
import { usePageLogger } from '../hooks/usePageLogger';
import useTabStore from '../store/tabStore';
import ExamRoomScoreModal from '../features/exam-room-management/ExamRoomScoreModal';
import ClassScoreModal from '../features/class-score-management/ClassScoreModal';
import ExamConditionModal from '../features/class-score-management/ExamConditionModal';
import StudentAttendanceModal from '../features/class-score-management/StudentAttendanceModal';
import ExamRoomAndScheduleModal from '../features/exam-room-management/ExamRoomAndScheduleModal';
// BỔ SUNG 01/03/2026: Import CreditClassList và StudentList
import CreditClassList, { classColumnsConfig, classColumnPresets } from '../features/credit-class-management/CreditClassList';
import StudentList, { studentColumnsConfig } from '../features/credit-class-management/StudentList';

// --- HELPERS (dùng chung) ---
const NumberCell = ({ value, fixed = 1 }) => (typeof value === 'number' ? value.toFixed(fixed) : '');

const LevelIcon = ({ level, isCollapsed }) => {
    const icons = { 1: Folder, 2: Calendar, 3: Users, 4: BookOpen, 5: Library };
    const colors = {
        1: 'text-red-600',
        2: 'text-amber-600',
        3: 'text-purple-900',
        4: 'text-blue-600',
        5: 'text-rose-500'
        //1: 'text-amber-500',
        //2: 'text-blue-500',
        //3: 'text-emerald-500',
        //4: 'text-purple-500',
        //5: 'text-rose-500'
    };
    const Icon = icons[level] || Folder;
    return <Icon className={cn(
        "w-5 h-5 flex-shrink-0 transition-colors",
        isCollapsed ? 'mx-auto' : 'mr-2',
        colors[level] || 'text-gray-500'
    )} />;
};

const levelTextColors = {
    1: 'text-red-600 dark:text-amber-400 font-bold',
    2: 'text-amber-600 dark:text-blue-400 font-semibold',
    3: 'text-purple-900 dark:text-emerald-400 font-medium',
    4: 'text-blue-600 dark:text-purple-400',
    5: 'text-rose-600 dark:text-rose-400',
    //1: 'text-amber-600 dark:text-amber-400 font-bold',
    //2: 'text-blue-600 dark:text-blue-400 font-semibold',
    //3: 'text-emerald-600 dark:text-emerald-400 font-medium',
    //4: 'text-purple-600 dark:text-purple-400',
    //5: 'text-rose-600 dark:text-rose-400',
};

const TreeView = ({ nodes, onNodeSelect, searchTerm, highlightedNodeIds, expandedNodes, toggleNode, isCollapsed, selectedNode }) => {
    const nodeRef = useRef(null);
    useEffect(() => { if (selectedNode && nodeRef.current) { nodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, [selectedNode]);

    const filterNodes = (nodesToFilter) => {
        if (!searchTerm) return nodesToFilter;
        return nodesToFilter.reduce((acc, node) => {
            const children = node.children ? filterNodes(node.children) : [];
            if (node.name.toLowerCase().includes(searchTerm.toLowerCase()) || children.length > 0) { acc.push({ ...node, children }); }
            return acc;
        }, []);
    };

    const flattenVisibleNodes = (nodesToFlatten) => {
        const result = [];
        const traverse = (nodeList) => {
            for (const node of nodeList) {
                result.push(node);
                if (node.children && node.children.length > 0 && expandedNodes[node.id]) {
                    traverse(node.children);
                }
            }
        };
        traverse(nodesToFlatten);
        return result;
    };

    const filteredNodes = filterNodes(nodes);
    const visibleNodes = flattenVisibleNodes(filteredNodes);

    return (
        <div className="p-3 space-y-0.5">
            {visibleNodes.map((node) => {
                const isHighlighted = highlightedNodeIds.has(node.id);
                const isSelected = selectedNode?.id === node.id;
                const hasChildren = node.children && node.children.length > 0;
                const isExpanded = expandedNodes[node.id];
                const colorClass = levelTextColors[node.level] || 'text-gray-700 dark:text-gray-300';

                return (
                    <div
                        key={node.id}
                        ref={isSelected ? nodeRef : null}
                        onClick={() => onNodeSelect(node)}
                        className={cn(
                            "flex items-center px-3 py-2 rounded-xl cursor-pointer transition-all duration-200 animate-fade-in",
                            isHighlighted && !isSelected
                                ? "bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30"
                                : "hover:bg-gray-100 dark:hover:bg-gray-700/50",
                            isSelected && "bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-800/30 shadow-sm border-l-4 border-blue-500"
                        )}
                    >
                        {hasChildren ? (
                            <button
                                onClick={(e) => { e.stopPropagation(); toggleNode(node.id); }}
                                className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors mr-1 flex-shrink-0"
                            >
                                <ChevronDown className={cn(
                                    "w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200",
                                    !isExpanded && "-rotate-90"
                                )} />
                            </button>
                        ) : <div className="w-6 flex-shrink-0" />}
                        <LevelIcon level={node.level} isCollapsed={isCollapsed} />
                        {!isCollapsed && (
                            <span className={cn("truncate text-sm", isSelected ? "text-blue-700 dark:text-blue-300 font-semibold" : colorClass)} title={node.name}>
                                {node.name}
                            </span>
                        )}
                        {!isCollapsed && typeof node.count !== 'undefined' && (
                            <span className="ml-auto text-xs px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded-full text-gray-600 dark:text-gray-300 flex-shrink-0">
                                {node.count}
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

// --- MAIN PAGE COMPONENT ---
const CreditClassManagementPage = () => {
    usePageLogger(open ? 'QL Lớp học phần' : null);

    const [treeData, setTreeData] = useState([]);
    const [isLoadingTree, setIsLoadingTree] = useState(true);
    const [isLoadingContent, setIsLoadingContent] = useState(false);
    const [contentData, setContentData] = useState({ type: null, data: [], title: 'QUẢN LÝ LỚP HỌC PHẦN' });
    const [selectedNode, setSelectedNode] = useState(null);
    const [treeSearchTerm, setTreeSearchTerm] = useState('');
    const [debouncedTreeSearchTerm] = useDebounce(treeSearchTerm, 300);
    const [highlightedNodeIds, setHighlightedNodeIds] = useState(new Set());
    const [sidebarWidth, setSidebarWidth] = useState(350);
    const lastSidebarWidth = useRef(350);
    const isSidebarCollapsed = sidebarWidth <= 56;
    const [expandedNodes, setExpandedNodes] = useState({});
    const [sortConfig, setSortConfig] = useState({ key: 'DonviQuanLy', direction: 'asc' });
    const [classPendingChanges, setClassPendingChanges] = useState({});
    const [studentPendingChanges, setStudentPendingChanges] = useState({});
    const [evaluationForms, setEvaluationForms] = useState([]);
    const [studentPositions, setStudentPositions] = useState([]);
    const [classVisibleColumns, setClassVisibleColumns] = useState(classColumnsConfig.filter(c => c.defaultVisible).map(c => c.accessor));
    const [studentVisibleColumns, setStudentVisibleColumns] = useState(studentColumnsConfig.filter(c => c.defaultVisible).map(c => c.accessor));

    const [activeClassPreset, setActiveClassPreset] = useState('default');

    const [viewMode, setViewMode] = useState('list');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [classScoreModalOpen, setClassScoreModalOpen] = useState(false);
    const [classScoreModalProps, setClassScoreModalProps] = useState(null);

    const [examConditionModalOpen, setExamConditionModalOpen] = useState(false);
    const [examConditionModalProps, setExamConditionModalProps] = useState(null);

    const [studentAttendanceModalOpen, setStudentAttendanceModalOpen] = useState(false);
    const [studentAttendanceModalProps, setStudentAttendanceModalProps] = useState(null);

    const [examRoomScheduleModalOpen, setExamRoomScheduleModalOpen] = useState(false);

    const columns = useMemo(() => {
        if (contentData.type === 'classes') return classColumnsConfig;
        if (contentData.type === 'students') {
            const dynamicColumns = [...studentColumnsConfig];
            const firstStudent = contentData.data[0];
            if (firstStudent && firstStudent.MaCT2) {
                const scoreColumns = [];
                const scoreMap = {
                    "002": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }],
                    "003": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }],
                    "004": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }],
                    "005": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }, { accessor: "C24", header: "KTr 24" }],
                    "006": [{ accessor: "C11", header: "KTr 11" }, { accessor: "C21", header: "KTr 21" }, { accessor: "C22", header: "KTr 22" }, { accessor: "C23", header: "KTr 23" }, { accessor: "C24", header: "KTr 24" }, { accessor: "C25", header: "KTr 25" }],
                };
                if (scoreMap[firstStudent.MaCT2]) {
                    scoreMap[firstStudent.MaCT2].forEach(col => { scoreColumns.push({ ...col, defaultVisible: false, cell: NumberCell, className: 'text-center' }); });
                }
                const insertIndex = dynamicColumns.findIndex(col => col.accessor === 'TBHS');
                if (insertIndex !== -1) { dynamicColumns.splice(insertIndex, 0, ...scoreColumns); }
            }
            return dynamicColumns;
        }
        return [];
    }, [contentData.type, contentData.data]);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setIsLoadingTree(true);
                const [treeRes, formsRes, positionsRes] = await Promise.all([
                    axiosInstance.get('/credit-class-management/tree'),
                    axiosInstance.get('/credit-class-management/evaluation-forms'),
                    axiosInstance.get('/credit-class-management/student-positions')
                ]);
                setTreeData(treeRes.data);
                setEvaluationForms(formsRes.data);
                setStudentPositions(positionsRes.data);
            } catch (error) {
                toast.error('Không thể tải dữ liệu khởi tạo cho module.');
            } finally {
                setIsLoadingTree(false);
            }
        };
        fetchInitialData();
    }, []);

    const getAncestorIds = useCallback((nodes, nodeId) => {
        for (const node of nodes) {
            if (node.id === nodeId) return [nodeId];
            if (node.children) {
                const path = getAncestorIds(node.children, nodeId);
                if (path.length > 0) return [node.id, ...path];
            }
        }
        return [];
    }, []);

    const handleVisibleColumnsChange = (accessor, forceSet = false) => {
        const updater = (prev) => {
            if (forceSet) return accessor;
            if (contentData.type === 'classes') setActiveClassPreset(null);
            return prev.includes(accessor) ? prev.filter(c => c !== accessor) : [...prev, accessor];
        }
        if (contentData.type === 'classes') {
            setClassVisibleColumns(updater);
        } else if (contentData.type === 'students') {
            setStudentVisibleColumns(updater);
        }
    };

    const handleClassPresetChange = (presetName) => {
        setActiveClassPreset(presetName);
        setClassVisibleColumns(classColumnPresets[presetName]);
    };

    const handleToggleSidebar = () => {
        if (!isSidebarCollapsed) { lastSidebarWidth.current = sidebarWidth; setSidebarWidth(56); }
        else { setSidebarWidth(lastSidebarWidth.current); }
    };

    const [examRoomScoreModalOpen, setExamRoomScoreModalOpen] = useState(false);

    const handleOpenExamRoomBuilder = useCallback((mode) => {
        if (!selectedNode || selectedNode.level !== 4) return;
        if (mode === 'exam-room-schedule') {
            setExamRoomScheduleModalOpen(true);
        } else if (mode === 'exam-score') {
            setExamRoomScoreModalOpen(true);
        }
    }, [selectedNode]);

    const handleBackToList = useCallback(() => {
        setViewMode('list');
    }, []);

    const { user, isAdmin, isKhaothi } = useAuthStore();
    const handleOpenClassScore = useCallback(async () => {
        if (!selectedNode || selectedNode.level !== 5) return;
        const maLHP = selectedNode.params?.maLHP;
        if (!maLHP) return;

        try {
            const response = await axiosInstance.get(`/class-score/class-info/${maLHP}`);
            const info = response.data;

            if (info.MaKND && info.MaKND !== '2' && info.MaKND !== 2) {
                toast.error('Kiểu nhập điểm này chưa được xây dựng/không hỗ trợ.');
                return;
            }

            const userGV = user?.maGV || user?.MaGV;
            const isTeacher = !!(userGV && info.MaGV && String(userGV).trim() === String(info.MaGV).trim());
            const isAdminOrKT = isAdmin || isKhaothi;

            let disableEdit = false;
            if (info.LockND === 1 || info.LockND === true) {
                toast('Lớp HP đã bị khóa nhập điểm. Chỉ xem.', { icon: '🔒' });
                disableEdit = true;
            }

            if (!isTeacher && !isAdminOrKT) {
                disableEdit = true;
            }

            let disableConfirm = false;
            if (info.Daxacnhan === 1 || info.Daxacnhan === true) {
                disableConfirm = true;
            }
            if (!isTeacher && !isAdminOrKT) {
                disableConfirm = true;
            }

            if (isAdminOrKT && !isTeacher) {
                if (!(info.Daxacnhan === 1 || info.Daxacnhan === true)) {
                    window.alert('Giảng viên chưa xác nhận điểm. Hãy yêu cầu họ xác nhận điểm để tiến hành nhập điểm thi!');
                    disableEdit = true;
                    disableConfirm = true;
                } else {
                    disableConfirm = true;
                }
            }

            setClassScoreModalProps({
                maLHP,
                tenLopHP: info.Tenlop || selectedNode.name,
                tenHP: info.TenHP || '',
                classInfo: info,
                disableEdit,
                disableConfirm,
                isTeacher,
                isAdminOrKhaothi: isAdminOrKT,
            });
            setClassScoreModalOpen(true);
        } catch (error) {
            toast.error('Không thể lấy thông tin lớp học phần.');
        }
    }, [selectedNode, user, isAdmin, isKhaothi]);

    const handleOpenExamCondition = useCallback(async () => {
        if (!selectedNode || selectedNode.level !== 5) return;

        const maLHP = selectedNode.params?.maLHP;
        if (!maLHP) return;

        try {
            const response = await axiosInstance.get(`/class-score/class-info/${maLHP}`);
            const info = response.data;

            const userGV = user?.maGV || user?.MaGV;
            const isUserTeacher = !!(userGV && info.MaGV && String(userGV).trim() === String(info.MaGV).trim());
            const isLocked = info.LockXetthi === 1 || info.LockXetthi === true;
            const isDaxacnhan = info.Daxacnhan === 1 || info.Daxacnhan === true;

            let disableButtons = false;

            if (isLocked) {
                alert('Đã khóa xét điều kiện dự thi của sinh viên đối với lớp học phần này!');
                disableButtons = true;
            }
            else if (isUserTeacher) {
                if (!isDaxacnhan) {
                    alert('Thầy cô cần "Xác nhận điểm" trước khi thực hiện "Xét điều kiện dự thi" cho sinh viên!');
                    disableButtons = true;
                } else {
                    disableButtons = false;
                }
            } else {
                disableButtons = true;
            }

            const props = {
                maLHP,
                tenLopHP: info.Tenlop || selectedNode.name,
                tenHP: info.TenHP || selectedNode.params.viettatHP || '',
                disableButtons,
                isTeacher: isUserTeacher,
                isAdminOrKhaothi: isAdmin || isKhaothi
            };

            setExamConditionModalProps(props);
            setExamConditionModalOpen(true);
        } catch (error) {
            toast.error('Không thể lấy thông tin lớp học phần.');
        }
    }, [selectedNode, user, isAdmin, isKhaothi]);

    const handleOpenStudentAttendance = useCallback(async () => {
        if (!selectedNode || selectedNode.level !== 5) return;

        const maLHP = selectedNode.params?.maLHP;
        if (!maLHP) return;

        try {
            const response = await axiosInstance.get(`/class-score/class-info/${maLHP}`);
            const info = response.data;

            const userGV = user?.maGV || user?.MaGV;
            const isUserTeacher = !!(userGV && info.MaGV && String(userGV).trim() === String(info.MaGV).trim());
            const isAdminOrKT = isAdmin || isKhaothi;
            const isDacongbo = info.Dacongbo === 1 || info.Dacongbo === true;

            const isLocked = (info.LockDiemdanh === 1 || info.LockDiemdanh === true) ||
                (info.LockXetthi === 1 || info.LockXetthi === true) ||
                isDacongbo;

            let disableButtons = false;

            if (isLocked) {
                disableButtons = true;
                if (!isAdminOrKT && !isUserTeacher) {
                    toast('Bạn đang xem Điểm danh sinh viên ở chế độ Chỉ xem.', { icon: 'ℹ️' });
                }
            } else if (isUserTeacher) {
                disableButtons = false;
            } else {
                disableButtons = true;
            }

            const props = {
                maLHP,
                tenLopHP: info.Tenlop || selectedNode.name,
                tenHP: info.TenHP || selectedNode.params.viettatHP || '',
                disableButtons,
                isTeacher: isUserTeacher,
                isAdminOrKhaothi: isAdminOrKT,
                classInfo: info
            };

            setStudentAttendanceModalProps(props);
            setStudentAttendanceModalOpen(true);
        } catch (error) {
            toast.error('Không thể lấy thông tin lớp học phần.');
        }
    }, [selectedNode, user, isAdmin, isKhaothi]);

    const fetchClassData = useCallback(async (node, currentSortConfig) => {
        if (!node || node.level < 2 || node.level > 4) return;
        setIsLoadingContent(true);
        try {
            const params = { ...node.params, sortBy: currentSortConfig.key, sortOrder: currentSortConfig.direction };
            const response = await axiosInstance.get('/credit-class-management/classes', { params });

            const title = (
                <>
                    Danh sách Lớp HP:
                    <span className="text-blue-600 uppercase">
                        {` ${node.name}`}
                    </span>
                </>
            );
            setContentData({ type: 'classes', data: response.data, title: title });
        } catch (error) {
            toast.error(`Không thể tải dữ liệu cho ${node.name}.`);
            setContentData({ type: 'classes', data: [], title: 'Đã có lỗi xảy ra.' });
        } finally {
            setIsLoadingContent(false);
        }
    }, []);

    const handleNodeSelect = useCallback(async (node, keepSort = false) => {
        setClassPendingChanges({});
        setStudentPendingChanges({});

        setSelectedNode(node);
        const ancestorIds = getAncestorIds(treeData, node.id);

        const newExpanded = { ...expandedNodes };
        ancestorIds.forEach(id => newExpanded[id] = true);
        setExpandedNodes(newExpanded);

        setHighlightedNodeIds(new Set(ancestorIds));

        if (node.level < 2) { setContentData({ type: null, data: [], title: 'QUẢN LÝ LỚP HỌC PHẦN' }); return; }

        if (node.level >= 2 && node.level <= 4) {
            const newSortConfig = keepSort ? sortConfig : { key: 'DonviQuanLy', direction: 'asc' };
            if (!keepSort) setSortConfig(newSortConfig);
            await fetchClassData(node, newSortConfig);
        }
        else if (node.level === 5) {
            setIsLoadingContent(true);
            try {
                const response = await axiosInstance.get(`/credit-class-management/students/${node.params.maLHP}`);

                const titleString = `${node.name} (${node.params.viettatHP || 'N/A'}) - GV: ${node.params.viettatGV || 'N/A'}`;
                const title = (
                    <>
                        Danh sách SV:
                        <span className="text-red-600 uppercase">
                            {` ${titleString}`}
                        </span>
                    </>
                );
                setContentData({ type: 'students', data: response.data, title });
            } catch (error) {
                toast.error(`Không thể tải dữ liệu cho ${node.name}.`);
            } finally {
                setIsLoadingContent(false);
            }
        }
    }, [treeData, getAncestorIds, fetchClassData, sortConfig, expandedNodes]);

    const handleClassRowDoubleClick = useCallback((classRow) => {
        const findNodeByIdRecursive = (nodes, targetIdWithPrefix) => {
            for (const node of nodes) {
                if (node.id === targetIdWithPrefix) return node;
                if (node.children) {
                    const found = findNodeByIdRecursive(node.children, targetIdWithPrefix);
                    if (found) return found;
                }
            }
            return null;
        };
        const targetNodeId = `lhp_${classRow.MaLHP}`;
        const classNode = findNodeByIdRecursive(treeData, targetNodeId);
        if (classNode) {
            // Tự động expand tất cả cha để node hiện ra trong Sidebar
            const ancestorIds = getAncestorIds(treeData, classNode.id);
            const newExpanded = { ...expandedNodes };
            ancestorIds.forEach(id => newExpanded[id] = true);
            setExpandedNodes(newExpanded);
            // Select node và load dữ liệu
            handleNodeSelect(classNode);
            setMobileSidebarOpen(false);
        } else {
            toast.error("Không tìm thấy lớp học phần tương ứng trong cây thư mục.");
        }
    }, [treeData, handleNodeSelect, getAncestorIds, expandedNodes]);

    const handleSort = useCallback((columnKey) => {
        if (contentData.type !== 'classes') return;
        let direction = 'asc';
        if (sortConfig.key === columnKey && sortConfig.direction === 'asc') { direction = 'desc'; }
        const newSortConfig = { key: columnKey, direction };
        setSortConfig(newSortConfig);
        if (selectedNode) { fetchClassData(selectedNode, newSortConfig); }
    }, [sortConfig, selectedNode, contentData.type, fetchClassData]);


    const handleStudentsSort = async (studentOrder) => {
        if (!selectedNode || studentOrder.length === 0) { toast.error("Không có danh sách để sắp xếp."); return; }
        const maLHP = selectedNode.params.maLHP;
        const tenLopHP = selectedNode.name || '';
        const tenHP = selectedNode.params?.viettatHP || '';
        const loadingToast = toast.loading("Đang cập nhật thứ tự...");
        try {
            const response = await axiosInstance.put('/credit-class-management/students/order', { studentOrder, maLHP, tenLopHP, tenHP });
            toast.success(response.data.message, { id: loadingToast });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Cập nhật thứ tự thất bại.', { id: loadingToast });
        }
    };

    const handleSaveClassChanges = async () => {
        const updates = Object.entries(classPendingChanges).map(([maLHP, fields]) => ({ MaLHP: maLHP, ...fields }));
        if (updates.length === 0) return;

        const loadingToast = toast.loading("Đang lưu thay đổi...");
        try {
            await axiosInstance.put('/credit-class-management/classes', {
                updates,
                context: selectedNode?.name
            });
            toast.success("Lưu thay đổi thành công!", { id: loadingToast });
            setClassPendingChanges({});
            if (selectedNode) {
                await handleNodeSelect(selectedNode, true);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu thất bại.', { id: loadingToast });
        }
    };

    const handleSaveStudentChanges = async () => {
        const updates = Object.entries(studentPendingChanges).map(([maSV, fields]) => ({
            MaSV: maSV,
            MaCVSV: fields.ChucvuSV,
            MaLHP: selectedNode.params.maLHP
        }));

        if (updates.length === 0) return;

        const loadingToast = toast.loading("Đang lưu thay đổi chức vụ...");
        try {
            const response = await axiosInstance.put('/credit-class-management/students/update-positions', { updates });
            toast.success(response.data.message || "Lưu thay đổi thành công!", { id: loadingToast });
            setStudentPendingChanges({});
            if (selectedNode) {
                await handleNodeSelect(selectedNode, true);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lưu thất bại.', { id: loadingToast });
        }
    };


    const getDescendantIds = useCallback((nodeId, data) => { const ids = {}; const findNode = (nodes, id) => { for (const node of nodes) { if (node.id === id) return node; if (node.children) { const found = findNode(node.children, id); if (found) return found; } } return null; }; const startNode = findNode(data, nodeId); if (!startNode) return ids; const traverse = (node) => { if (node.children && node.children.length > 0) { ids[node.id] = true; node.children.forEach(traverse); } }; traverse(startNode); return ids; }, []);
    const handleExpandSubTree = useCallback(() => { if (!selectedNode) return; const descendantIds = getDescendantIds(selectedNode.id, treeData); setExpandedNodes(prev => ({ ...prev, ...descendantIds, [selectedNode.id]: true })); }, [selectedNode, treeData, getDescendantIds]);
    const handleCollapseSubTree = useCallback(() => { if (!selectedNode) return; const descendantIds = getDescendantIds(selectedNode.id, treeData); const newExpanded = { ...expandedNodes }; Object.keys(descendantIds).forEach(id => { delete newExpanded[id]; }); delete newExpanded[selectedNode.id]; setExpandedNodes(newExpanded); }, [selectedNode, expandedNodes, treeData, getDescendantIds]);

    const breadcrumbs = useMemo(() => {
        if (!selectedNode) return ['Quản lý lớp HP'];
        const crumbs = ['Quản lý lớp HP'];
        const findPath = (nodes, targetId, path = []) => {
            for (const node of nodes) {
                const newPath = [...path, node];
                if (node.id === targetId) return newPath;
                if (node.children) {
                    const found = findPath(node.children, targetId, newPath);
                    if (found) return found;
                }
            }
            return null;
        };
        const nodePath = findPath(treeData, selectedNode.id);
        if (nodePath) {
            nodePath.forEach(n => {
                let label = n.name;
                if (n.level === 5 && n.params?.viettatGV) {
                    label = `${n.name} (GV: ${n.params.viettatGV})`;
                }
                crumbs.push(label);
            });
        }
        return crumbs;
    }, [selectedNode, treeData, viewMode]);

    // --- Nút "Trở về" cấp cha ---
    const handleGoUp = useCallback(() => {
        if (!selectedNode || selectedNode.level <= 1) return;
        // Tìm đường dẫn đến node hiện tại
        const findPath = (nodes, targetId, path = []) => {
            for (const node of nodes) {
                const newPath = [...path, node];
                if (node.id === targetId) return newPath;
                if (node.children) {
                    const found = findPath(node.children, targetId, newPath);
                    if (found) return found;
                }
            }
            return null;
        };
        const nodePath = findPath(treeData, selectedNode.id);
        if (nodePath && nodePath.length >= 2) {
            const parentNode = nodePath[nodePath.length - 2];
            handleNodeSelect(parentNode);
        }
    }, [selectedNode, treeData, handleNodeSelect]);


    const renderContent = () => {

        if (isLoadingContent) { return <div className="flex items-center justify-center h-full"><Loader className="w-8 h-8 animate-spin text-blue-600" /></div>; }

        if (contentData.type === null) {
            return (
                <div className="flex flex-col h-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/80 dark:border-gray-700/60">
                    <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200/80 dark:border-gray-700/60">
                        <h1 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 uppercase">
                            QUẢN LÝ LỚP HỌC PHẦN
                        </h1>
                    </div>
                    <div className="flex-grow overflow-y-auto p-6 sm:p-8">
                        <div className="max-w-3xl mx-auto space-y-6">

                            <div className="rounded-xl border border-blue-200/80 dark:border-blue-700/40 bg-gradient-to-br from-blue-50/80 to-white dark:from-blue-900/20 dark:to-gray-800/50 p-5 space-y-2.5 shadow-sm">
                                <h3 className="text-base font-bold text-blue-700 dark:text-blue-300 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                                    CBQL Phòng/Khoa:
                                    <span className="font-normal text-gray-600 dark:text-gray-400 text-sm">Xem được toàn bộ các thuộc tính và số liệu đào tạo liên quan Lớp HP thuộc đơn vị quản lý.</span>
                                </h3>
                                <ul className="space-y-1.5 pl-5">
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-blue-500 mt-0.5 flex-shrink-0">—</span>
                                        Tổng hợp, thống kê các số liệu liên quan đến Lớp HP
                                    </li>
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-blue-500 mt-0.5 flex-shrink-0">—</span>
                                        Tình hình sinh viên: Điểm số, điểm danh, được thi,…
                                    </li>
                                </ul>
                            </div>

                            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-700/40 bg-gradient-to-br from-emerald-50/80 to-white dark:from-emerald-900/20 dark:to-gray-800/50 p-5 space-y-2.5 shadow-sm">
                                <h3 className="text-base font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                                    Khảo thí /Giáo vụ:
                                    <span className="font-normal text-gray-600 dark:text-gray-400 text-sm">Xử lý toàn bộ các nghiệp vụ liên quan đến các Lớp HP trong toàn trường.</span>
                                </h3>
                                <ul className="space-y-1.5 pl-5">
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-emerald-500 mt-0.5 flex-shrink-0">—</span>
                                        Xử lý các nghiệp vụ liên quan đến Lớp HP: Tạo phòng thi, Xếp lịch thi, Nhập điểm phòng thi, Khóa/mở khóa các chức năng…
                                    </li>
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-emerald-500 mt-0.5 flex-shrink-0">—</span>
                                        Nghiệp vụ về sinh viên: Nhập điểm thi theo Lớp HP, In/xuất các bảng biểu, số liệu.
                                    </li>
                                </ul>
                            </div>

                            <div className="rounded-xl border border-purple-200/80 dark:border-purple-700/40 bg-gradient-to-br from-purple-50/80 to-white dark:from-purple-900/20 dark:to-gray-800/50 p-5 space-y-2.5 shadow-sm">
                                <h3 className="text-base font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
                                    Giảng viên:
                                    <span className="font-normal text-gray-600 dark:text-gray-400 text-sm">Xử lý các nghiệp vụ liên quan Lớp HP đang giảng dạy.</span>
                                </h3>
                                <ul className="space-y-1.5 pl-5">
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-purple-500 mt-0.5 flex-shrink-0">—</span>
                                        Điểm danh sinh viên, Nhập điểm, Xét điều kiện dự thi.
                                    </li>
                                    <li className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                        <span className="text-purple-500 mt-0.5 flex-shrink-0">—</span>
                                        Xem, in, xuất tất cả các bảng biểu liên quan đến lớp.
                                    </li>
                                </ul>
                            </div>

                            <div className="pt-2 text-center">
                                <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                                    Vui lòng chọn cấp "Học kỳ"/"Đơn vị"/"Học phần" để xem "DM Lớp HP"; chọn "Tên lớp HP" để xem "DS Sinh viên".
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        const isClassChanges = contentData.type === 'classes' && Object.keys(classPendingChanges).length > 0;
        const isStudentChanges = contentData.type === 'students' && Object.keys(studentPendingChanges).length > 0;
        const currentSetPendingChanges = contentData.type === 'classes' ? setClassPendingChanges : setStudentPendingChanges;

        return (
            <div className="flex flex-col h-full">
                {(isClassChanges || isStudentChanges) && (
                    <div className="flex-shrink-0 bg-amber-50 dark:bg-amber-900/20 p-3 flex flex-wrap items-center justify-center gap-3 border-b border-amber-200 dark:border-amber-800 rounded-t-xl">
                        <span className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            Bạn có thay đổi chưa được lưu.
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={isClassChanges ? handleSaveClassChanges : handleSaveStudentChanges}
                                className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 shadow-sm flex items-center gap-1.5 cursor-pointer transition-all"
                            >
                                <Save className="w-4 h-4" /> Lưu thay đổi
                            </button>
                            <button
                                onClick={() => currentSetPendingChanges({})}
                                className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center gap-1.5 cursor-pointer transition-all"
                            >
                                <Ban className="w-4 h-4" /> Hủy bỏ
                            </button>
                        </div>
                    </div>
                )}

                {/* CẬP NHẬT 01/03/2026: Sử dụng CreditClassList hoặc StudentList thay cho DataTable */}
                <div className="flex-grow overflow-hidden">
                    {contentData.type === 'classes' && (
                        <CreditClassList
                            data={contentData.data}
                            title={contentData.title}
                            sortConfig={sortConfig}
                            onSort={handleSort}
                            pendingChanges={classPendingChanges}
                            setPendingChanges={setClassPendingChanges}
                            visibleColumns={classVisibleColumns}
                            onVisibleColumnsChange={handleVisibleColumnsChange}
                            evaluationForms={evaluationForms}
                            activePreset={activeClassPreset}
                            onPresetChange={handleClassPresetChange}
                            selectedNode={selectedNode}
                            onOpenExamRoomBuilder={handleOpenExamRoomBuilder}
                            onRowDoubleClick={handleClassRowDoubleClick}
                            breadcrumbs={breadcrumbs}
                        />
                    )}
                    {contentData.type === 'students' && (
                        <StudentList
                            data={contentData.data}
                            title={contentData.title}
                            columns={columns}
                            sortConfig={sortConfig}
                            onSort={handleSort}
                            pendingChanges={studentPendingChanges}
                            setPendingChanges={setStudentPendingChanges}
                            visibleColumns={studentVisibleColumns}
                            onVisibleColumnsChange={handleVisibleColumnsChange}
                            studentPositions={studentPositions}
                            selectedNode={selectedNode}

                            onStudentsSort={handleStudentsSort}
                            onOpenClassScore={handleOpenClassScore}
                            onOpenExamCondition={handleOpenExamCondition}
                            onOpenStudentAttendance={handleOpenStudentAttendance}
                            onRefreshData={() => selectedNode && handleNodeSelect(selectedNode)}
                        />
                    )}
                </div>
            </div>
        );
    };

    const sidebarContent = (
        <>
            <div className="p-3 border-b border-gray-200/80 dark:border-gray-700/60 flex-shrink-0 bg-gradient-to-r from-gray-50/90 to-white dark:from-gray-800 dark:to-gray-800">
                <div className="flex items-center justify-between gap-2">
                    <button
                        onClick={handleToggleSidebar}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors hidden lg:flex"
                        title={isSidebarCollapsed ? "Mở rộng" : "Thu gọn"}
                    >
                        {isSidebarCollapsed ? <PanelLeftOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <PanelLeftClose className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
                    </button>
                    <button
                        onClick={() => setMobileSidebarOpen(false)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors lg:hidden"
                        title="Đóng"
                    >
                        <XIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                    {!isSidebarCollapsed && (<>
                        <button
                            onClick={handleExpandSubTree}
                            disabled={!selectedNode || !selectedNode.children}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            title="Mở rộng mục con"
                        >
                            <ChevronsDown className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                        <button
                            onClick={handleCollapseSubTree}
                            disabled={!selectedNode || !selectedNode.children}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            title="Thu gọn mục con"
                        >
                            <ChevronsUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                    </>)}
                </div>
                {!isSidebarCollapsed && (
                    <div className="relative mt-3 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm trong cây..."
                            value={treeSearchTerm}
                            onChange={(e) => setTreeSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                    </div>
                )}
            </div>
            <div className={cn("flex-grow overflow-y-auto", isSidebarCollapsed ? 'overflow-x-hidden' : 'overflow-x-auto')}>
                {isLoadingTree
                    ? <div className="flex items-center justify-center h-full"><Loader className="w-8 h-8 animate-spin text-blue-600" /></div>
                    : <TreeView nodes={treeData} onNodeSelect={(node) => { handleNodeSelect(node); setMobileSidebarOpen(false); setViewMode('list'); }} searchTerm={debouncedTreeSearchTerm} highlightedNodeIds={highlightedNodeIds} expandedNodes={expandedNodes} toggleNode={(nodeId) => setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }))} isCollapsed={isSidebarCollapsed} selectedNode={selectedNode} />
                }
            </div>
        </>
    );

    return (
        <div className="flex flex-col h-[calc(100vh-116px)] w-full bg-gray-100 dark:bg-gray-900">
            <div className="flex-shrink-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-b border-gray-200/80 dark:border-gray-700/60 px-4 py-2.5">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            onClick={() => setMobileSidebarOpen(true)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors lg:hidden flex-shrink-0"
                            title="Mở danh mục"
                        >
                            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>

                        {/* Nút Trở về cấp cha */}
                        {selectedNode && selectedNode.level >= 2 && (
                            <button
                                onClick={handleGoUp}
                                className="flex items-center gap-1 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-colors flex-shrink-0"
                                title="Trở về cấp trên"
                            >
                                <ArrowLeft className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </button>
                        )}

                        {viewMode !== 'list' && (
                            <button
                                onClick={handleBackToList}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors flex-shrink-0"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span className="hidden sm:inline">Quay lại</span>
                            </button>
                        )}

                        <nav className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 min-w-0 overflow-hidden">
                            {breadcrumbs.map((crumb, idx) => (
                                <React.Fragment key={idx}>
                                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />}
                                    <span className={cn(
                                        "truncate",
                                        idx === breadcrumbs.length - 1
                                            ? "font-semibold text-gray-700 dark:text-gray-300"
                                            : "hidden sm:inline"
                                    )}>
                                        {crumb}
                                    </span>
                                </React.Fragment>
                            ))}
                        </nav>
                    </div>

                    {viewMode === 'list' && contentData.data.length > 0 && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full font-medium border border-blue-200 dark:border-blue-800">
                                {contentData.data.length} {contentData.type === 'classes' ? 'lớp' : 'SV'}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex-grow flex overflow-hidden px-2 sm:px-4 pb-4 pt-2 gap-4">
                <Resizable
                    size={{ width: sidebarWidth, height: '100%' }} minWidth={isSidebarCollapsed ? 56 : 250} maxWidth="50%"
                    enable={{ right: !isSidebarCollapsed }}
                    className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/80 dark:border-gray-700/60 flex-col overflow-hidden hidden lg:flex"
                    onResizeStop={(e, direction, ref, d) => {
                        const newWidth = sidebarWidth + d.width;
                        setSidebarWidth(newWidth);
                        if (!isSidebarCollapsed) { lastSidebarWidth.current = newWidth; }
                    }}
                >
                    {sidebarContent}
                </Resizable>

                {mobileSidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                            onClick={() => setMobileSidebarOpen(false)}
                        />
                        <div className="absolute inset-y-0 left-0 w-[85vw] max-w-[380px] bg-white dark:bg-gray-800 shadow-2xl flex flex-col animate-slide-in-left">
                            {sidebarContent}
                        </div>
                    </div>
                )}

                <main className="flex-1 overflow-hidden bg-transparent">{renderContent()}</main>
            </div>

            {classScoreModalOpen && classScoreModalProps && (
                <ClassScoreModal
                    isOpen={classScoreModalOpen}
                    onClose={() => { setClassScoreModalOpen(false); setClassScoreModalProps(null); }}
                    {...classScoreModalProps}
                    onScoresSaved={() => {
                        if (selectedNode && selectedNode.level === 5) {
                            handleNodeSelect(selectedNode, true);
                        }
                    }}
                />
            )}

            {examConditionModalOpen && examConditionModalProps && (
                <ExamConditionModal
                    isOpen={examConditionModalOpen}
                    onClose={() => { setExamConditionModalOpen(false); setExamConditionModalProps(null); }}
                    {...examConditionModalProps}
                    onScoresSaved={() => {
                        if (selectedNode && selectedNode.level === 5) {
                            handleNodeSelect(selectedNode, true);
                        }
                    }}
                />
            )}

            {studentAttendanceModalOpen && studentAttendanceModalProps && (
                <StudentAttendanceModal
                    isOpen={studentAttendanceModalOpen}
                    onClose={() => { setStudentAttendanceModalOpen(false); setStudentAttendanceModalProps(null); }}
                    {...studentAttendanceModalProps}
                    onScoresSaved={() => {
                        if (selectedNode && selectedNode.level === 5) {
                            handleNodeSelect(selectedNode, true);
                        }
                    }}
                />
            )}

            {examRoomScheduleModalOpen && selectedNode && selectedNode.level === 4 && (() => {
                const findPath = (nodes, targetId, path = []) => {
                    for (const node of nodes) {
                        const newPath = [...path, node];
                        if (node.id === targetId) return newPath;
                        if (node.children) {
                            const found = findPath(node.children, targetId, newPath);
                            if (found) return found;
                        }
                    }
                    return null;
                };
                const nodePath = findPath(treeData, selectedNode.id);
                const namHoc = nodePath?.find(n => n.level === 1)?.name || '';
                const tenHK = nodePath?.find(n => n.level === 2)?.name || '';

                return (
                    <ExamRoomAndScheduleModal
                        isOpen={examRoomScheduleModalOpen}
                        onClose={() => setExamRoomScheduleModalOpen(false)}
                        maHK={selectedNode.params.maHK}
                        maDV={selectedNode.params.maDV}
                        maHP={selectedNode.params.maHP}
                        tenHP={selectedNode.name}
                        tenHK={tenHK}
                        namHoc={namHoc}
                    />
                );
            })()}

            {examRoomScoreModalOpen && selectedNode && selectedNode.level === 4 && (() => {
                const findPath2 = (nodes, targetId, path = []) => {
                    for (const node of nodes) {
                        const newPath = [...path, node];
                        if (node.id === targetId) return newPath;
                        if (node.children) {
                            const found = findPath2(node.children, targetId, newPath);
                            if (found) return found;
                        }
                    }
                    return null;
                };
                const nodePath2 = findPath2(treeData, selectedNode.id);
                const namHoc2 = nodePath2?.find(n => n.level === 1)?.name || '';
                const tenHK2 = nodePath2?.find(n => n.level === 2)?.name || '';

                return (
                    <ExamRoomScoreModal
                        isOpen={examRoomScoreModalOpen}
                        onClose={() => setExamRoomScoreModalOpen(false)}
                        maHK={selectedNode.params.maHK}
                        maDV={selectedNode.params.maDV}
                        maHP={selectedNode.params.maHP}
                        tenHP={selectedNode.name}
                        tenHK={tenHK2}
                        namHoc={namHoc2}
                    />
                );
            })()}
        </div>
    );
};

export default CreditClassManagementPage;