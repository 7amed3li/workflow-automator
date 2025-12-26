import React from 'react';
import { clsx } from 'clsx';
import styles from './Card.module.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'glass' | 'neon';
}

export function Card({ className, variant = 'default', children, ...props }: CardProps) {
    return (
        <div
            className={clsx(
                styles.card,
                styles[variant],
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
