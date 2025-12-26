'use client';

import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Shield } from 'lucide-react';
import styles from './ValidationResults.module.css';

interface ValidationRule {
    rule: string;
    passed: boolean;
    message: string;
}

interface ValidationResultsProps {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    rules?: ValidationRule[];
}

export default function ValidationResults({
    isValid,
    errors = [],
    warnings = [],
    rules = []
}: ValidationResultsProps) {
    const passedRules = rules.filter(r => r.passed).length;
    const totalRules = rules.length;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Shield size={24} className={styles.icon} />
                <h2>Doğrulama Sonuçları</h2>
            </div>

            {/* Overall Status */}
            <div className={`${styles.statusCard} ${isValid ? styles.success : styles.error}`}>
                {isValid ? (
                    <>
                        <CheckCircle size={32} />
                        <div>
                            <h3>Doğrulama Başarılı!</h3>
                            <p>Workflow tüm akademik kurallara uygun.</p>
                        </div>
                    </>
                ) : (
                    <>
                        <XCircle size={32} />
                        <div>
                            <h3>Doğrulama Başarısız</h3>
                            <p>{errors.length} hata ve {warnings.length} uyarı bulundu.</p>
                        </div>
                    </>
                )}
            </div>

            {/* Rules Progress */}
            {totalRules > 0 && (
                <div className={styles.progressSection}>
                    <div className={styles.progressHeader}>
                        <span>Akademik Kurallar</span>
                        <span className={styles.progressText}>
                            {passedRules}/{totalRules} Geçti
                        </span>
                    </div>
                    <div className={styles.progressBar}>
                        <div
                            className={styles.progressFill}
                            style={{ width: `${(passedRules / totalRules) * 100}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Errors */}
            {errors.length > 0 && (
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <XCircle size={20} className={styles.errorIcon} />
                        <h3>Hatalar ({errors.length})</h3>
                    </div>
                    <div className={styles.list}>
                        {errors.map((error, index) => (
                            <div key={index} className={`${styles.item} ${styles.errorItem}`}>
                                <XCircle size={16} />
                                <span>{error}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Warnings */}
            {warnings.length > 0 && (
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <AlertTriangle size={20} className={styles.warningIcon} />
                        <h3>Uyarılar ({warnings.length})</h3>
                    </div>
                    <div className={styles.list}>
                        {warnings.map((warning, index) => (
                            <div key={index} className={`${styles.item} ${styles.warningItem}`}>
                                <AlertTriangle size={16} />
                                <span>{warning}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Detailed Rules */}
            {rules.length > 0 && (
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Shield size={20} />
                        <h3>Detaylı Kural Kontrolü</h3>
                    </div>
                    <div className={styles.rulesList}>
                        {rules.map((rule, index) => (
                            <div
                                key={index}
                                className={`${styles.ruleItem} ${rule.passed ? styles.rulePassed : styles.ruleFailed}`}
                            >
                                <div className={styles.ruleIcon}>
                                    {rule.passed ? (
                                        <CheckCircle size={18} />
                                    ) : (
                                        <XCircle size={18} />
                                    )}
                                </div>
                                <div className={styles.ruleContent}>
                                    <strong>{rule.rule}</strong>
                                    <p>{rule.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
