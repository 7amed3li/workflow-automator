'use client';

import React, { useEffect, useState } from 'react';
import { Play, CheckCircle, XCircle, Clock } from 'lucide-react';
import api from '@/lib/api';
import styles from './SimulationHistory.module.css';

interface SimulationLog {
    id: string;
    basarili: boolean;
    baslangicDurumu: string;
    bitisDurumu: string | null;
    olaylar: string[];
    sureMilisaniye: number;
    tarih: string;
}

interface SimulationHistoryProps {
    workflowId?: string;
    limit?: number;
}

export default function SimulationHistory({ workflowId, limit = 5 }: SimulationHistoryProps) {
    const [logs, setLogs] = useState<SimulationLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (workflowId) {
            fetchHistory();
        }
    }, [workflowId]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const url = workflowId
                ? `/simulasyon/${workflowId}/gecmis`
                : '/simulasyon/gecmis';

            const response = await api.get(url);
            const data = response.data.veri || [];
            setLogs(data.slice(0, limit));
        } catch (error) {
            console.error('Failed to fetch simulation history:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <Play size={20} />
                    <h3>Simülasyon Geçmişi</h3>
                </div>
                <div className={styles.loading}>Yükleniyor...</div>
            </div>
        );
    }

    if (logs.length === 0) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <Play size={20} />
                    <h3>Simülasyon Geçmişi</h3>
                </div>
                <div className={styles.empty}>Henüz simülasyon yapılmamış</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Play size={20} />
                <h3>Simülasyon Geçmişi</h3>
            </div>
            <div className={styles.list}>
                {logs.map((log) => (
                    <div key={log.id} className={styles.logItem}>
                        <div className={styles.logIcon}>
                            {log.basarili ? (
                                <CheckCircle size={16} className={styles.success} />
                            ) : (
                                <XCircle size={16} className={styles.error} />
                            )}
                        </div>
                        <div className={styles.logContent}>
                            <div className={styles.logTitle}>
                                {log.basarili ? 'Başarılı' : 'Başarısız'}
                            </div>
                            <div className={styles.logDetails}>
                                <Clock size={12} />
                                <span>{log.sureMilisaniye}ms</span>
                                <span>•</span>
                                <span>{new Date(log.tarih).toLocaleString('tr-TR')}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
