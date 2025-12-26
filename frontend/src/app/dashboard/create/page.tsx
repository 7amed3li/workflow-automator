'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ArrowRight, Box, ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CreateWorkflowPage() {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'input' | 'success'>('input');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error('Lütfen bir isim girin');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                isim: name.trim(),
                aciklama: description.trim() || ''
            };

            const response = await api.post('/is-akislari', payload);

            if (response.data.basarili) {
                setStep('success');
                setTimeout(() => {
                    router.push(`/editor/${response.data.veri.id}`);
                }, 1500);
            }
        } catch (error: any) {
            console.error('Failed to create workflow', error);
            toast.error(error.response?.data?.mesaj || 'İş akışı oluşturulurken bir hata oluştu');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center relative overflow-hidden bg-[#050505]">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.1, 0.3, 0.1],
                    }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.1, 1],
                        opacity: [0.1, 0.2, 0.1],
                    }}
                    transition={{ duration: 10, repeat: Infinity, delay: 2 }}
                    className="absolute bottom-[-10%] right-[-10%] w-[700px] h-[700px] bg-secondary/10 rounded-full blur-[140px]"
                />
            </div>

            <div className="absolute top-8 left-8 z-50">
                <Link href="/dashboard">
                    <Button variant="ghost" className="text-gray-400 hover:text-white gap-2">
                        <ArrowLeft size={20} />
                        Geri Dön
                    </Button>
                </Link>
            </div>

            {/* Main Container */}
            <div className="relative z-10 w-full max-w-2xl px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative"
                >
                    {step === 'input' ? (
                        <div className="bg-[#0A0A0F] border border-white/5 rounded-[24px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
                            {/* Content */}
                            <div className="relative z-10">
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-center mb-12"
                                >
                                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 mb-6 border border-white/5">
                                        <Box className="text-primary w-10 h-10" />
                                    </div>
                                    <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Yeni Proje Oluştur</h1>
                                    <p className="text-gray-400 text-lg">Otomasyon akışınızı tasarlamaya başlayın.</p>
                                </motion.div>

                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <motion.div
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="space-y-3"
                                    >
                                        <label className="text-sm font-medium text-gray-300 ml-1">
                                            PROJE İSMİ
                                        </label>
                                        <Input
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Örn: Sipariş Onay Süreci"
                                            className="h-14 bg-[#15151A] border-white/10 focus:border-primary/50 focus:ring-primary/20 text-lg px-5 rounded-xl transition-all hover:border-white/20"
                                            required
                                            autoFocus
                                        />
                                    </motion.div>

                                    <motion.div
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        className="space-y-3"
                                    >
                                        <label className="text-sm font-medium text-gray-300 ml-1">
                                            AÇIKLAMA <span className="text-gray-500 font-normal normal-case ml-1">(İsteğe bağlı)</span>
                                        </label>
                                        <textarea
                                            className="w-full p-5 rounded-xl bg-[#15151A] border border-white/10 text-white placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none text-base min-h-[140px] hover:border-white/20 leading-relaxed"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Bu projenin amacı nedir? Ekip arkadaşlarınız için kısa bir not ekleyin."
                                        />
                                    </motion.div>

                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                        className="pt-8 flex justify-center"
                                    >
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full md:w-auto min-w-[200px] h-14 text-lg bg-primary hover:bg-primary/90 transition-all rounded-xl shadow-lg shadow-primary/20"
                                        >
                                            {loading ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    <span>Oluşturuluyor...</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center gap-2">
                                                    <span>Projeyi Oluştur</span>
                                                    <ArrowRight size={20} />
                                                </div>
                                            )}
                                        </Button>
                                    </motion.div>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-[#0A0A0F] border border-primary/30 rounded-[24px] p-16 text-center shadow-[0_0_100px_rgba(123,47,247,0.2)]"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, ease: "linear", repeat: Infinity }}
                                className="w-20 h-20 mx-auto mb-8 rounded-full border-4 border-primary/30 border-t-primary"
                            />
                            <h2 className="text-3xl font-bold text-white mb-4">Hazırlanıyor...</h2>
                            <p className="text-gray-400 text-lg">Editör ortamınız yapılandırılıyor.</p>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
