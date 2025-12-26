import React from 'react';
import { clsx } from 'clsx';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    startIcon?: React.ReactNode;
}

export function Input({ className, label, error, startIcon, ...props }: InputProps) {
    return (
        <div className={styles.container}>
            {label && (
                <label className={styles.label}>
                    {label}
                </label>
            )}
            <div className={styles.inputWrapper}>
                {startIcon && (
                    <div className={styles.startIcon}>
                        {startIcon}
                    </div>
                )}
                <input
                    className={clsx(
                        styles.input,
                        {
                            [styles.inputError]: error,
                            [styles.hasStartIcon]: startIcon,
                        },
                        className
                    )}
                    {...props}
                />
            </div>
            {error && (
                <p className={styles.errorMessage}>
                    {error}
                </p>
            )}
        </div>
    );
}
