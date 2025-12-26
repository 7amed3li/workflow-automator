'use client';

import React from 'react';
import { X, Play, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import styles from './SimulationTimeline.module.css';

interface TimelineStep {
    id: string;
    ad: string;
    type?: 'start' | 'normal' | 'end';
}

interface SimulationTimelineProps {
    isOpen: boolean;
    onClose: () => void;
    timeline: TimelineStep[];
    events: string[];
    success: boolean;
    errorMessage?: string;
}

export default function SimulationTimeline({
    isOpen,
    onClose,
    timeline,
    events,
    success,
    errorMessage
}: SimulationTimelineProps) {
    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.headerContent}>
                        <Play size={24} className={styles.icon} />
                        <h2>Simülasyon Zaman Çizelgesi</h2>
                    </div>
                    <button onClick={onClose} className={styles.closeButton}>
                        <X size={20} />
                    </button>
                </div>

                <div className={styles.content}>
                    {/* Status Banner */}
                    <div className={`${styles.statusBanner} ${success ? styles.success : styles.error}`}>
                        {success ? (
                            <>
                                <CheckCircle size={20} />
                                <span>Simülasyon başarıyla tamamlandı!</span>
                            </>
                        ) : (
                            <>
                                <XCircle size={20} />
                                <span>Simülasyon başarısız oldu</span>
                            </>
                        )}
                    </div>

                    {/* Error Message */}
                    {errorMessage && (
                        <div className={styles.errorBox}>
                            <strong>Hata Detayı:</strong>
                            <p>{errorMessage}</p>
                        </div>
                    )}

                    {/* Timeline */}
                    <div className={styles.timeline}>
                        {timeline.length === 0 ? (
                            <div className={styles.emptyState}>
                                <p>Henüz simülasyon yapılmamış</p>
                            </div>
                        ) : (
                            timeline.map((step, index) => (
                                <div key={step.id} className={styles.timelineItem}>
                                    <div className={styles.stepNumber}>{index + 1}</div>
                                    <div className={styles.stepContent}>
                                        <div className={styles.stepHeader}>
                                            <span className={`${styles.stepBadge} ${styles[step.type || 'normal']}`}>
                                                {step.type === 'start' ? 'Başlangıç' :
                                                    step.type === 'end' ? 'Bitiş' : 'Ara Durum'}
                                            </span>
                                            <h3>{step.ad}</h3>
                                        </div>
                                        {events[index] && (
                                            <div className={styles.event}>
                                                <ArrowRight size={16} />
                                                <span>Olay: {events[index]}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Summary */}
                    <div className={styles.summary}>
                        <div className={styles.summaryItem}>
                            <strong>Toplam Adım:</strong>
                            <span>{timeline.length}</span>
                        </div>
                        <div className={styles.summaryItem}>
                            <strong>Kullanılan Olaylar:</strong>
                            <span>{events.length}</span>
                        </div>
                        <div className={styles.summaryItem}>
                            <strong>Durum:</strong>
                            <span className={success ? styles.successText : styles.errorText}>
                                {success ? 'Başarılı' : 'Başarısız'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
