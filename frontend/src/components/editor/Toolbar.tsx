import React from 'react';
import { Play, Save, Download, BookOpen, Edit3, Gamepad2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import styles from '@/app/editor/editor.module.css';

interface ToolbarProps {
    onValidate: () => void;
    onSave: () => void;
    onExport: () => void;
    onSimulate: () => void;
    onAcademicAnalysis: () => void;
    onInteractiveMode: () => void;
    editMode: boolean;
    onToggleEditMode: () => void;
}

export default function Toolbar({
    onValidate,
    onSave,
    onExport,
    onSimulate,
    onAcademicAnalysis,
    onInteractiveMode,
    editMode,
    onToggleEditMode
}: ToolbarProps) {
    return (
        <div className={styles.toolbar}>
            <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={onSave} title="Kaydet">
                    <Save size={18} className="mr-2" />
                    Kaydet
                </Button>
                <div className="w-px h-6 bg-glass-border mx-2" />
                <Button variant="ghost" onClick={onToggleEditMode} title={editMode ? 'Düzenlemeyi Bitir' : 'Düzenle'}>
                    <Edit3 size={18} className={`mr-2 ${editMode ? 'text-primary-400' : ''}`} />
                    {editMode ? 'Bitti' : 'Düzenle'}
                </Button>
            </div>

            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={onInteractiveMode} title="Canlı Test Modu">
                    <Gamepad2 size={18} className="mr-2 text-purple-400" />
                    Canlı Test
                </Button>
                <Button variant="outline" onClick={onSimulate} title="Simülasyonu Başlat">
                    <Play size={18} className="mr-2" />
                    Simüle Et
                </Button>
                <Button variant="outline" onClick={onAcademicAnalysis} title="Akademik Analiz">
                    <BookOpen size={18} className="mr-2" />
                    Analiz
                </Button>
                <Button variant="outline" onClick={onExport} title="Dışa Aktar">
                    <Download size={18} className="mr-2" />
                    Dışa Aktar
                </Button>
                <Button onClick={onValidate}>
                    <CheckCircle size={18} className="mr-2" />
                    Doğrula
                </Button>
            </div>
        </div>
    );
}
