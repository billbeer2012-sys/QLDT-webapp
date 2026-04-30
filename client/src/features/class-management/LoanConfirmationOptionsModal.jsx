/*
* D:\QLDT-app\client\src\features\class-management\LoanConfirmationOptionsModal.jsx
* Cập nhật: 10/02/2026
* Phase 2: UI/UX Improvement - Premium styling
* - Upgraded overlay với backdrop blur
* - Rounded-2xl container với shadow-2xl
* - Card-style radio buttons
* - Section dividers with labels
* - Gradient buttons
* - Animations
*/
import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Printer, Wallet } from 'lucide-react';
import { cn } from '../../lib/utils';

const RadioGroup = ({ name, options, value, onChange }) => (
    <div className="space-y-2">
        {options.map(opt => (
            <label
                key={opt.id}
                htmlFor={opt.id}
                className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-200",
                    value === opt.value
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400 shadow-sm"
                        : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-gray-50 dark:hover:bg-gray-750"
                )}
            >
                <input
                    id={opt.id}
                    name={name}
                    type="radio"
                    value={opt.value}
                    checked={value === opt.value}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className={cn(
                    "text-sm font-medium transition-colors",
                    value === opt.value
                        ? "text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                )}>
                    {opt.label}
                </span>
            </label>
        ))}
    </div>
);

const LoanConfirmationOptionsModal = ({ isOpen, onClose, onConfirm }) => {
    const [exemptionStatus, setExemptionStatus] = useState('khong');
    const [orphanStatus, setOrphanStatus] = useState('khong');
    const [signer, setSigner] = useState('truongphong');

    const handleConfirm = () => {
        onConfirm({ exemptionStatus, orphanStatus, signer });
        onClose();
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in" />
                <Dialog.Content className={cn(
                    "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
                    "w-[90vw] max-w-md",
                    "bg-white dark:bg-gray-800 rounded-2xl shadow-2xl",
                    "p-0 animate-scale-in focus:outline-none"
                )}>
                    {/* Header with gradient */}
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-t-2xl px-6 py-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2 bg-white/15 rounded-xl">
                                <Wallet className="w-5 h-5 text-white" />
                            </div>
                            <Dialog.Title className="text-lg font-bold text-white">
                                Chọn nội dung GXN Vay vốn
                            </Dialog.Title>
                        </div>
                    </div>

                    {/* Close button */}
                    <Dialog.Close asChild>
                        <button className="absolute top-3 right-3 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </Dialog.Close>

                    {/* Body */}
                    <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                        {/* Section 1: Thuộc diện */}
                        <div>
                            <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></div>
                                Thuộc diện
                            </label>
                            <RadioGroup
                                name="exemptionStatus"
                                value={exemptionStatus}
                                onChange={setExemptionStatus}
                                options={[
                                    { id: 'exemption-khong', value: 'khong', label: 'Không miễn giảm' },
                                    { id: 'exemption-giam', value: 'giam', label: 'Giảm học phí' },
                                    { id: 'exemption-mien', value: 'mien', label: 'Miễn học phí' },
                                ]}
                            />
                        </div>

                        {/* Section divider */}
                        <div className="border-t border-gray-200 dark:border-gray-700" />

                        {/* Section 2: Thuộc đối tượng */}
                        <div>
                            <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full"></div>
                                Thuộc đối tượng
                            </label>
                            <RadioGroup
                                name="orphanStatus"
                                value={orphanStatus}
                                onChange={setOrphanStatus}
                                options={[
                                    { id: 'orphan-co', value: 'co', label: 'Mồ côi' },
                                    { id: 'orphan-khong', value: 'khong', label: 'Không mồ côi' },
                                ]}
                            />
                        </div>

                        {/* Section divider */}
                        <div className="border-t border-gray-200 dark:border-gray-700" />

                        {/* Section 3: Người ký */}
                        <div>
                            <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-gradient-to-b from-purple-500 to-violet-500 rounded-full"></div>
                                Người ký
                            </label>
                            <RadioGroup
                                name="signer"
                                value={signer}
                                onChange={setSigner}
                                options={[
                                    { id: 'loan-signer-ht', value: 'hieutruong', label: 'Hiệu trưởng' },
                                    { id: 'loan-signer-pht', value: 'phohieutruong', label: 'Phó Hiệu trưởng' },
                                    { id: 'loan-signer-tp', value: 'truongphong', label: 'Trưởng phòng' },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 px-6 py-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
                        <Dialog.Close asChild>
                            <button
                                type="button"
                                className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200"
                            >
                                Đóng
                            </button>
                        </Dialog.Close>
                        <button
                            type="button"
                            onClick={handleConfirm}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl hover:from-emerald-700 hover:to-teal-700 shadow-md transition-all duration-200"
                        >
                            <Printer className="w-4 h-4" />
                            In GXN
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default LoanConfirmationOptionsModal;
