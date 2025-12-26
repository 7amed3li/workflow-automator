'use client';


import React from 'react';
import { motion } from 'framer-motion';
import { Activity, GitBranch, GitMerge, Zap, Database, Globe, Lock } from 'lucide-react';

export default function HeroAnimation() {
    return (
        <div className="relative w-full h-full min-h-[500px] flex items-center justify-center overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

            {/* 3D Container */}
            <motion.div
                initial={{ rotateX: 10, rotateY: -10, scale: 0.9 }}
                animate={{
                    rotateX: [10, 0, 10],
                    rotateY: [-10, 10, -10],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full max-w-[600px] aspect-square flex items-center justify-center"
            >
                {/* Central Core */}
                <motion.div
                    className="absolute w-32 h-32 rounded-full bg-black/40 backdrop-blur-xl border border-primary/30 shadow-[0_0_60px_rgba(var(--primary-rgb),0.4)] flex items-center justify-center z-20"
                    animate={{
                        boxShadow: [
                            "0 0 60px rgba(var(--primary-rgb), 0.4)",
                            "0 0 100px rgba(var(--primary-rgb), 0.6)",
                            "0 0 60px rgba(var(--primary-rgb), 0.4)",
                        ]
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                    style={{ transform: 'translateZ(50px)' }}
                >
                    <div className="absolute inset-0 rounded-full border border-white/10 animate-spin-slow" />
                    <Activity size={48} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                </motion.div>

                {/* Orbiting Rings */}
                <motion.div
                    className="absolute w-[80%] h-[80%] rounded-full border border-primary/10"
                    style={{ transform: 'rotateX(70deg) translateZ(-20px)' }}
                    animate={{ rotateZ: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                    className="absolute w-[100%] h-[100%] rounded-full border border-secondary/10"
                    style={{ transform: 'rotateX(70deg) translateZ(-40px)' }}
                    animate={{ rotateZ: -360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                />

                {/* Floating Nodes */}
                {[
                    { icon: GitBranch, color: 'bg-blue-500', x: -30, y: -10, z: 20, delay: 0 },
                    { icon: GitMerge, color: 'bg-purple-500', x: 30, y: -5, z: 40, delay: 1 },
                    { icon: Zap, color: 'bg-amber-500', x: -15, y: 25, z: -20, delay: 2 },
                    { icon: Database, color: 'bg-emerald-500', x: 15, y: -25, z: 0, delay: 1.5 },
                    { icon: Lock, color: 'bg-red-500', x: 0, y: 30, z: 30, delay: 2.5 },
                ].map((node, i) => (
                    <motion.div
                        key={i}
                        className={`absolute w-14 h-14 rounded-2xl ${node.color}/10 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-lg group hover:scale-110 transition-transform cursor-pointer`}
                        initial={{ x: `${node.x}%`, y: `${node.y}%`, z: node.z, opacity: 0 }}
                        animate={{
                            opacity: 1,
                            y: [`${node.y}%`, `${node.y - 5}%`, `${node.y}%`],
                        }}
                        transition={{
                            delay: node.delay * 0.2,
                            duration: 3 + Math.random(),
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        style={{
                            transform: `translate3d(${node.x}%, ${node.y}%, ${node.z}px)`
                        }}
                    >
                        <node.icon size={20} className="text-white/80 group-hover:text-white transition-colors" />

                        {/* Connection Line */}
                        <svg className="absolute top-1/2 left-1/2 w-[600px] h-[600px] -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20" style={{ transform: `translateZ(-10px)` }}>
                            <line
                                x1="50%" y1="50%"
                                x2={300 + (node.x * 3)} y2={300 + (node.y * 3)}
                                stroke="url(#gradient-line)"
                                strokeWidth="1"
                            />
                            <defs>
                                <linearGradient id="gradient-line" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                                    <stop offset="50%" stopColor="rgba(255,255,255,0.5)" />
                                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </motion.div>
                ))}

                {/* Data Particles */}
                {[...Array(8)].map((_, i) => (
                    <motion.div
                        key={`p-${i}`}
                        className="absolute w-1 h-1 rounded-full bg-primary"
                        animate={{
                            x: [0, (Math.random() - 0.5) * 400],
                            y: [0, (Math.random() - 0.5) * 400],
                            opacity: [0, 1, 0],
                            scale: [0, 1.5, 0]
                        }}
                        transition={{
                            duration: 2 + Math.random() * 2,
                            repeat: Infinity,
                            delay: Math.random() * 2,
                            ease: "linear"
                        }}
                    />
                ))}
            </motion.div>
        </div>
    );
}
