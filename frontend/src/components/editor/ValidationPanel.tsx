'use client';

import React from 'react';
import { XCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import styles from '@/app/editor/editor.module.css';
import { ValidationResult } from '@/types';

interface ValidationPanelProps {
    result: ValidationResult | null;
    onClose: () => void;
}

export default function ValidationPanel({ result, onClose }: ValidationPanelProps) {
    if (!result) return null;

    return (
        <div className={styles.validationPanel}>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    {result.isValid ? (
                        <span className="text-success flex items-center gap-2">
                            <CheckCircle size={20} />
                            Doğrulama Başarılı
                        </span>
                    ) : (
                        <span className="text-error flex items-center gap-2">
                            <XCircle size={20} />
                            Doğrulama Hataları
                        </span>
                    )}
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <XCircle size={18} />
                </button>
            </div>

            <div className="space-y-2">
                {result.errors?.map((error, index) => (
                    <div key={`err-${index}`} className={`${styles.validationItem} ${styles.validationItemError}`}>
                        <XCircle size={16} className="mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                ))}
                {result.warnings?.map((warning, index) => (
                    <div key={`warn-${index}`} className={`${styles.validationItem} bg-warning/10 text-warning`}>
                        <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
                        <span>{warning}</span>
                    </div>
                ))}
                {result.isValid && (!result.errors || result.errors.length === 0) && (
                    <p className="text-gray-400 text-sm">
                        Akışınız tüm akademik kurallara uygundur. Simülasyonu başlatabilirsiniz.
                    </p>
                )}
            </div>
        </div>
    );
}
