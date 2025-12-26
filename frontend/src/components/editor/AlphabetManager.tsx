'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import styles from './AlphabetManager.module.css';

interface AlphabetManagerProps {
    alphabet: string[];
    onAddSymbol: (symbol: string) => void;
    onDeleteSymbol: (symbol: string) => void;
}

export default function AlphabetManager({ alphabet, onAddSymbol, onDeleteSymbol }: AlphabetManagerProps) {
    const [newSymbol, setNewSymbol] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleAdd = () => {
        if (!newSymbol.trim()) {
            toast.error('Sembol boş olamaz');
            return;
        }

        if (alphabet.includes(newSymbol.trim())) {
            toast.error('Bu sembol zaten mevcut');
            return;
        }

        onAddSymbol(newSymbol.trim());
        setNewSymbol('');
        setIsAdding(false);
    };

    const handleDelete = (symbol: string) => {
        if (confirm(`"${symbol}" sembolünü silmek istediğinize emin misiniz? Bu sembolü kullanan geçişler etkilenebilir.`)) {
            onDeleteSymbol(symbol);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>Alfabe (Σ)</h3>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdding(!isAdding)}
                    title="Sembol Ekle"
                >
                    <Plus size={16} />
                </Button>
            </div>

            {isAdding && (
                <div className={styles.addForm}>
                    <Input
                        value={newSymbol}
                        onChange={(e) => setNewSymbol(e.target.value)}
                        placeholder="Sembol..."
                        className={styles.input}
                        maxLength={50}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAdd();
                            if (e.key === 'Escape') setIsAdding(false);
                        }}
                        autoFocus
                    />
                    <Button size="sm" onClick={handleAdd}>Ekle</Button>
                </div>
            )}

            <div className={styles.list}>
                {alphabet.length === 0 ? (
                    <div className={styles.empty}>
                        Henüz sembol eklenmedi
                    </div>
                ) : (
                    alphabet.map((symbol) => (
                        <div key={symbol} className={styles.item}>
                            <span className={styles.symbol}>{symbol}</span>
                            <button
                                className={styles.deleteButton}
                                onClick={() => handleDelete(symbol)}
                                title="Sil"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
