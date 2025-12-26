'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Circle, Square, Octagon, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import styles from './CustomNode.module.css';

const CustomNode = ({ data, selected, type, id }: NodeProps) => {
    const isStart = type === 'start';
    const isEnd = type === 'end';
    const isNormal = type === 'normal' || !type;
    const isHighlighted = data.highlight;
    const { editMode, onDelete } = data;

    const Icon = isStart ? Circle : isEnd ? Octagon : Square;
    const color = isStart ? '#00FF94' : isEnd ? '#FF2F2F' : '#7B2FF7';

    return (
        <div
            className={clsx(
                styles.node,
                {
                    [styles.selected]: selected,
                    [styles.start]: isStart,
                    [styles.end]: isEnd,
                    [styles.normal]: isNormal,
                    [styles.highlighted]: isHighlighted,
                }
            )}
            style={{
                borderColor: isHighlighted ? '#00e5ff' : undefined,
                boxShadow: isHighlighted ? '0 0 20px #00e5ff, 0 0 40px #00e5ff80' : undefined,
            }}
        >
            {editMode && (
                <div
                    className={styles.deleteButton}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (onDelete) onDelete(id);
                    }}
                    title="Sil"
                >
                    <Trash2 size={12} />
                </div>
            )}

            {!isStart && (
                <Handle
                    type="target"
                    position={Position.Top}
                    className={clsx(styles.handle, styles.handleTop)}
                />
            )}

            <div className={styles.icon} style={{ background: `${color}20`, color }}>
                <Icon size={16} />
            </div>

            <div className={styles.label}>
                {data.label}
            </div>

            {!isEnd && (
                <Handle
                    type="source"
                    position={Position.Bottom}
                    className={clsx(styles.handle, styles.handleBottom)}
                />
            )}
        </div>
    );
};

export default memo(CustomNode);
