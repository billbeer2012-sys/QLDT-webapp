/*
 * Đường dẫn file: D:\QLDT-app\client\src\features\dot-xet-tuyen\DeleteDotXetTuyenDialog.jsx
 * Cập nhật: 10/02/2026
 * Phase 2: UI/UX Improvement - Premium styling
 * - Gradient header, backdrop blur overlay
 * - Rounded-2xl container, gradient buttons
 * - Warning icon, animations
 */
import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, AlertTriangle, Trash2 } from 'lucide-react';

const DeleteDotXetTuyenDialog = ({ isOpen, onClose, onConfirm, dotXetTuyen }) => {
    if (!dotXetTuyen) return null;
    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 animate-scale-in">
                    {/* Gradient header */}
                    <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5" />
                                Xác nhận Xóa
                            </Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </Dialog.Close>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                            </div>
                            <Dialog.Description className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                Bạn có chắc chắn muốn xóa Đợt xét tuyển: <strong className="text-gray-900 dark:text-white">{dotXetTuyen.DotXT}</strong> (ID: {dotXetTuyen.MaDXT})?
                                <br /><span className="text-red-500 font-medium">Hành động này không thể được hoàn tác.</span>
                            </Dialog.Description>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        <Dialog.Close asChild>
                            <button type="button" className="px-5 py-2.5 bg-white text-gray-800 rounded-xl hover:bg-gray-100 border-2 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:border-gray-600 text-sm font-semibold transition-all duration-200">Hủy</button>
                        </Dialog.Close>
                        <button type="button" onClick={onConfirm} className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 text-sm font-semibold shadow-sm flex items-center gap-2 transition-all duration-200">
                            <Trash2 className="w-4 h-4" /> Xóa
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
export default DeleteDotXetTuyenDialog;