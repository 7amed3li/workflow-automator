'use client';

import React from 'react';
import { motion } from 'framer-motion';
import styles from './auth.module.css';

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={styles.container}>
            {/* Background Elements */}
            <div className={styles.background}>
                <div className={`${styles.blob1} animate-float`} />
                <div className={`${styles.blob2} animate-float`} style={{ animationDelay: '3s' }} />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className={styles.content}
            >
                {children}
            </motion.div>
        </div>
    );
}
