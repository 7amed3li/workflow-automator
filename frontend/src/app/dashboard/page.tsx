'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { WorkflowCard } from '@/components/dashboard/WorkflowCard';
import SimulationHistory from '@/components/dashboard/SimulationHistory';
import { Plus, Search, GitBranch, Share2, Activity, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { Workflow } from '@/types';
import styles from './dashboard.module.css';

export default function DashboardPage() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({
        totalWorkflows: 0,
        totalStates: 0,
        sharedWorkflows: 0
    });

    useEffect(() => {
        fetchWorkflows();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/dashboard/stats');
            if (response.data.basarili) {
                setStats(response.data.veri);
            }
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    const fetchWorkflows = async () => {
        try {
            const response = await api.get('/is-akislari');
            const data = response.data.veri;

            if (Array.isArray(data)) {
                const mappedWorkflows = data.map((w: any) => ({
                    id: w.id,
                    ad: w.ad,
                    description: w.aciklama || '',
                    createdAt: w.olusturulmaTarihi,
                    updatedAt: w.guncellemeTarihi,
                    nodes: w.durumlar || [],
                    edges: w.gecisler || [],
                    version: 1,
                    simulationCount: w._count?.simulasyonLoglari || 0
                }));
                setWorkflows(mappedWorkflows);
            } else {
                setWorkflows([]);
            }
        } catch (error) {
            console.error('Failed to fetch workflows', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bu akışı silmek istediğinize emin misiniz?')) {
            try {
                await api.delete(`/is-akislari/${id}`);
                setWorkflows(workflows.filter(w => w.id !== id));
                fetchStats();
            } catch (error) {
                console.error('Failed to delete workflow', error);
            }
        }
    };

    const filteredWorkflows = workflows.filter(w =>
        w.ad.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div>
            {/* Welcome Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/10 border border-white/5 relative overflow-hidden"
            >
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Hoşgeldiniz 👋</h1>
                    <p className="text-gray-400 max-w-xl">
                        Projelerinizi yönetin, yeni akışlar oluşturun ve simülasyonlarınızı analiz edin.
                        Bugün harika bir şeyler tasarlayın.
                    </p>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            </motion.div>

            {/* Stats Section */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className={styles.statsGrid}
            >
                <motion.div variants={item}>
                    <StatsCard
                        title="Toplam Akış"
                        value={stats.totalWorkflows}
                        icon={Activity}
                        color="primary"
                        trend="+2 bu hafta"
                    />
                </motion.div>
                <motion.div variants={item}>
                    <StatsCard
                        title="Toplam Durum"
                        value={stats.totalStates}
                        icon={GitBranch}
                        color="secondary"
                    />
                </motion.div>

            </motion.div>

            {/* Workflows Section */}
            <div className={styles.sectionHeader}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Akış ara..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Link href="/dashboard/create">
                    <Button>
                        <Plus size={18} className="mr-2" />
                        Yeni Akış Oluştur
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className={styles.spinner} />
                </div>
            ) : filteredWorkflows.length > 0 ? (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className={styles.workflowGrid}
                >
                    {filteredWorkflows.map((workflow) => (
                        <motion.div key={workflow.id} variants={item}>
                            <WorkflowCard
                                workflow={workflow}
                                onDelete={handleDelete}
                            />
                        </motion.div>
                    ))}
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={styles.emptyState}
                >
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Henüz proje yok</h3>
                    <p className="mb-6">İlk iş akışınızı oluşturarak başlayın.</p>
                    <Link href="/dashboard/create">
                        <Button variant="outline">
                            İlk Akışınızı Oluşturun
                        </Button>
                    </Link>
                </motion.div>
            )}

            {/* Simulation History Section */}
            {filteredWorkflows.length > 0 && (
                <div className="mt-12">
                    <h3 className="text-xl font-bold mb-6">Son Simülasyonlar</h3>
                    <SimulationHistory workflowId={filteredWorkflows[0]?.id} limit={5} />
                </div>
            )}
        </div>
    );
}
