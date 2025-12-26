'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { X, Sparkles, ArrowRight, Zap, Box } from 'lucide-react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';

interface CreateWorkflowModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateWorkflowModal({ isOpen, onClose }: CreateWorkflowModalProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState<'input' | 'success'>('input');
    const router = useRouter();

    // 3D Tilt Effect
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseX = useSpring(x, { stiffness: 500, damping: 50 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 50 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["15deg", "-15deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-15deg", "15deg"]);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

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
                    onClose();
                    router.push(`/editor/${response.data.veri.id}`);
                }, 1500);
            }
        } catch (error: any) {
            console.error('Failed to create workflow', error);
            toast.error(error.response?.data?.mesaj || 'İş akışı oluşturulurken bir hata oluştu');
            setLoading(false);
        }
    };

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center perspective-1000">
                    {/* Immersive Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#050505]/95 backdrop-blur-xl"
                    >
                        {/* Animated Background Elements */}
                        <div className="absolute inset-0 overflow-hidden">
                            <motion.div
                                animate={{
                                    scale: [1, 1.2, 1],
                                    opacity: [0.3, 0.5, 0.3],
                                }}
                                transition={{ duration: 8, repeat: Infinity }}
                                className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px]"
                            />
                            <motion.div
                                animate={{
                                    scale: [1, 1.1, 1],
                                    opacity: [0.2, 0.4, 0.2],
                                }}
                                transition={{ duration: 10, repeat: Infinity, delay: 2 }}
                                className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-secondary/20 rounded-full blur-[120px]"
                            />
                        </div>
                    </motion.div>

                    {/* Close Button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        onClick={onClose}
                        className="absolute top-8 right-8 p-4 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all z-50 group"
                    >
                        <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                    </motion.button>

                    {/* 3D Container */}
                    <div
                        className="relative z-10 w-full max-w-2xl px-4"
                        style={{ perspective: 1000 }}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                    >
                        <motion.div
                            initial={{ opacity: 0, rotateX: 20, z: -200 }}
                            animate={{ opacity: 1, rotateX: 0, z: 0 }}
                            exit={{ opacity: 0, rotateX: -20, z: -200 }}
                            style={{
                                rotateX: step === 'input' ? rotateX : 0,
                                rotateY: step === 'input' ? rotateY : 0,
                                transformStyle: "preserve-3d"
                            }}
                            className="relative"
                        >
                            {step === 'input' ? (
                                <div className="bg-gradient-to-b from-[#1a1a2e] to-[#0f0f13] border border-white/10 rounded-3xl p-1 shadow-2xl">
                                    <div className="bg-[#0A0A0F] rounded-[22px] p-8 md:p-12 relative overflow-hidden">
                                        {/* Content */}
                                        <div className="relative z-10">
                                            <motion.div
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                transition={{ delay: 0.2 }}
                                                className="text-center mb-10"
                                            >
                                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-6 shadow-lg shadow-primary/30">
                                                    <Box className="text-white w-8 h-8" />
                                                </div>
                                                <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">Yeni Bir Başlangıç</h2>
                                                <p className="text-gray-400 text-lg">Hayalinizdeki otomasyonu tasarlamak için ilk adımı atın.</p>
                                            </motion.div>

                                            <form onSubmit={handleSubmit} className="space-y-8">
                                                <motion.div
                                                    initial={{ x: -20, opacity: 0 }}
                                                    animate={{ x: 0, opacity: 1 }}
                                                    transition={{ delay: 0.3 }}
                                                    className="space-y-3"
                                                >
                                                    <label className="text-sm font-medium text-primary uppercase tracking-wider ml-1">
                                                        Proje İsmi
                                                    </label>
                                                    <Input
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        placeholder="Örn: Kuantum Hesaplama Simülasyonu"
                                                        className="h-16 bg-white/5 border-white/10 focus:border-primary/50 focus:ring-primary/20 text-xl px-6 rounded-xl transition-all hover:bg-white/[0.07]"
                                                        required
                                                        autoFocus
                                                    />
                                                </motion.div>

                                                <motion.div
                                                    initial={{ x: 20, opacity: 0 }}
                                                    animate={{ x: 0, opacity: 1 }}
                                                    transition={{ delay: 0.4 }}
                                                    className="space-y-3"
                                                >
                                                    <label className="text-sm font-medium text-gray-500 uppercase tracking-wider ml-1">
                                                        Detaylar (Opsiyonel)
                                                    </label>
                                                    <textarea
                                                        className="w-full p-6 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none text-base min-h-[120px] hover:bg-white/[0.07]"
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        placeholder="Bu projenin vizyonu nedir?"
                                                    />
                                                </motion.div>

                                                <motion.div
                                                    initial={{ y: 20, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    transition={{ delay: 0.5 }}
                                                    className="pt-4"
                                                >
                                                    <Button
                                                        type="submit"
                                                        disabled={loading}
                                                        className="w-full h-16 text-lg bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all rounded-xl shadow-xl shadow-primary/20 group relative overflow-hidden"
                                                    >
                                                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                                        <div className="relative flex items-center justify-center gap-3">
                                                            {loading ? (
                                                                <>
                                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                                    <span>Oluşturuluyor...</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <span>Yolculuğa Başla</span>
                                                                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                                                                </>
                                                            )}
                                                        </div>
                                                    </Button>
                                                </motion.div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="bg-[#0A0A0F] border border-primary/30 rounded-3xl p-12 text-center shadow-[0_0_100px_rgba(123,47,247,0.3)]"
                                >
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 2, ease: "linear", repeat: Infinity }}
                                        className="w-24 h-24 mx-auto mb-8 rounded-full border-4 border-primary/30 border-t-primary"
                                    />
                                    <h2 className="text-3xl font-bold text-white mb-4">Hazırlanıyor...</h2>
                                    <p className="text-gray-400">Editör ortamınız yapılandırılıyor.</p>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
}
