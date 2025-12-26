'use client';

import React, { useEffect, useState } from 'react';
import { Search, Filter, Download, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import SimulationTimeline from '@/components/editor/SimulationTimeline';
import styles from './history.module.css';

interface SimulationLog {
    id: string;
    basarili: boolean;
    baslangicDurumu: string;
    bitisDurumu: string | null;
    izlenenYol: any[];
    olaylar: string[];
    sureMilisaniye: number;
    tarih: string;
    hataMesaji?: string;
}

export default function SimulationHistoryPage() {
    const [logs, setLogs] = useState<SimulationLog[]>([]);
    const [filteredLogs, setFilteredLogs] = useState<SimulationLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failed'>('all');
    const [selectedLog, setSelectedLog] = useState<SimulationLog | null>(null);
    const [timelineOpen, setTimelineOpen] = useState(false);

    useEffect(() => {
        fetchAllHistory();
    }, []);

    useEffect(() => {
        filterLogs();
    }, [logs, searchTerm, statusFilter]);

    const fetchAllHistory = async () => {
        try {
            setLoading(true);
            // Fetch all workflows first
            const workflowsResponse = await api.get('/is-akislari');
            const workflows = workflowsResponse.data.veri || [];

            // Fetch simulation history for each workflow
            const allLogs: SimulationLog[] = [];
            for (const workflow of workflows.slice(0, 5)) { // Limit to first 5 workflows
                try {
                    const historyResponse = await api.get(`/simulasyon/${workflow.id}/gecmis`);
                    const workflowLogs = historyResponse.data.veri || [];
                    allLogs.push(...workflowLogs);
                } catch (error) {
                    console.error(`Failed to fetch history for workflow ${workflow.id}`, error);
                }
            }

            setLogs(allLogs);
        } catch (error) {
            console.error('Failed to fetch simulation history:', error);
            toast.error('Simülasyon geçmişi yüklenemedi');
        } finally {
            setLoading(false);
        }
    };

    const filterLogs = () => {
        let filtered = logs;

        // Status filter
        if (statusFilter === 'success') {
            filtered = filtered.filter(log => log.basarili);
        } else if (statusFilter === 'failed') {
            filtered = filtered.filter(log => !log.basarili);
        }

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(log =>
                log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                log.hataMesaji?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredLogs(filtered);
    };

    const handleViewDetails = (log: SimulationLog) => {
        setSelectedLog(log);
        setTimelineOpen(true);
    };

    const handleDownloadPDF = async (logId: string) => {
        toast.success('PDF oluşturuluyor... (Yakında eklenecek)');
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Yükleniyor...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Simülasyon Geçmişi</h1>
                <p>Tüm workflow simülasyonlarının detaylı geçmişi</p>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <div className={styles.searchBox}>
                    <Search size={18} />
                    <Input
                        placeholder="Simülasyon ara..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className={styles.statusFilters}>
                    <button
                        className={`${styles.filterButton} ${statusFilter === 'all' ? styles.active : ''}`}
                        onClick={() => setStatusFilter('all')}
                    >
                        Tümü ({logs.length})
                    </button>
                    <button
                        className={`${styles.filterButton} ${styles.success} ${statusFilter === 'success' ? styles.active : ''}`}
                        onClick={() => setStatusFilter('success')}
                    >
                        Başarılı ({logs.filter(l => l.basarili).length})
                    </button>
                    <button
                        className={`${styles.filterButton} ${styles.failed} ${statusFilter === 'failed' ? styles.active : ''}`}
                        onClick={() => setStatusFilter('failed')}
                    >
                        Başarısız ({logs.filter(l => !l.basarili).length})
                    </button>
                </div>
            </div>

            {/* Table */}
            {filteredLogs.length === 0 ? (
                <div className={styles.empty}>
                    <p>Simülasyon geçmişi bulunamadı</p>
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Durum</th>
                                <th>Tarih</th>
                                <th>Süre</th>
                                <th>Adımlar</th>
                                <th>Sonuç</th>
                                <th>İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.map((log) => (
                                <tr key={log.id}>
                                    <td>
                                        {log.basarili ? (
                                            <span className={`${styles.badge} ${styles.successBadge}`}>
                                                <CheckCircle size={14} />
                                                Başarılı
                                            </span>
                                        ) : (
                                            <span className={`${styles.badge} ${styles.errorBadge}`}>
                                                <XCircle size={14} />
                                                Başarısız
                                            </span>
                                        )}
                                    </td>
                                    <td>{new Date(log.tarih).toLocaleString('tr-TR')}</td>
                                    <td>
                                        <span className={styles.duration}>
                                            <Clock size={14} />
                                            {log.sureMilisaniye}ms
                                        </span>
                                    </td>
                                    <td>{log.izlenenYol?.length || 0} adım</td>
                                    <td className={styles.result}>
                                        {log.hataMesaji || 'Başarılı'}
                                    </td>
                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                className={styles.actionButton}
                                                onClick={() => handleViewDetails(log)}
                                                title="Detayları Görüntüle"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                className={styles.actionButton}
                                                onClick={() => handleDownloadPDF(log.id)}
                                                title="PDF İndir"
                                            >
                                                <Download size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Timeline Modal */}
            {selectedLog && (
                <SimulationTimeline
                    isOpen={timelineOpen}
                    onClose={() => setTimelineOpen(false)}
                    timeline={selectedLog.izlenenYol || []}
                    events={selectedLog.olaylar || []}
                    success={selectedLog.basarili}
                    errorMessage={selectedLog.hataMesaji}
                />
            )}
        </div>
    );
}
