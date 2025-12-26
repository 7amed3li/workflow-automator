import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PDFExportData {
    workflowName: string;
    states: any[];
    transitions: any[];
    startState: any;
    endStates: any[];
    simulationResult?: any;
    validationResult?: any;
    canvasElement?: HTMLElement;
    alphabet?: string[]; // Add alphabet property
}

export async function generateAcademicPDF(data: PDFExportData) {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 20;

    // Title
    pdf.setFontSize(20);
    pdf.setTextColor(123, 47, 247);
    pdf.text('Akademik Workflow Raporu', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Workflow Name
    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`Workflow: ${data.workflowName}`, 20, yPosition);
    yPosition += 10;

    // Date
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Tarih: ${new Date().toLocaleString('tr-TR')}`, 20, yPosition);
    yPosition += 15;

    // Formal Definition
    pdf.setFontSize(16);
    pdf.setTextColor(123, 47, 247);
    pdf.text('1. Formal Tanım', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0);

    const Q = data.states.map(s => s.ad).join(', ');
    // Use provided alphabet or fallback to transitions
    const Sigma = data.alphabet && data.alphabet.length > 0
        ? data.alphabet.join(', ')
        : [...new Set(data.transitions.map(t => t.event))].join(', ');
    const q0 = data.startState?.ad || '';
    const F = data.endStates.map(s => s.ad).join(', ');

    pdf.text(`M = (Q, Σ, δ, q₀, F)`, 20, yPosition);
    yPosition += 8;
    pdf.setFontSize(10);
    pdf.text(`Q = {${Q}}`, 25, yPosition);
    yPosition += 6;
    pdf.text(`Σ = {${Sigma}}`, 25, yPosition);
    yPosition += 6;
    pdf.text(`q₀ = ${q0}`, 25, yPosition);
    yPosition += 6;
    pdf.text(`F = {${F}}`, 25, yPosition);
    yPosition += 15;

    // Transition Table
    pdf.setFontSize(16);
    pdf.setTextColor(123, 47, 247);
    pdf.text('2. Geçiş Fonksiyonu (δ)', 20, yPosition);
    yPosition += 10;

    // Table headers
    pdf.setFontSize(10);
    pdf.setFillColor(123, 47, 247);
    pdf.setTextColor(255, 255, 255);
    pdf.rect(20, yPosition - 5, 50, 7, 'F');
    pdf.rect(70, yPosition - 5, 50, 7, 'F');
    pdf.rect(120, yPosition - 5, 50, 7, 'F');
    pdf.text('Mevcut Durum', 25, yPosition);
    pdf.text('Olay', 75, yPosition);
    pdf.text('Sonraki Durum', 125, yPosition);
    yPosition += 7;

    // Table rows
    pdf.setTextColor(0, 0, 0);
    data.transitions.forEach((t, index) => {
        const from = data.states.find(s => s.id === t.source)?.ad || t.source;
        const to = data.states.find(s => s.id === t.target)?.ad || t.target;

        if (yPosition > pageHeight - 20) {
            pdf.addPage();
            yPosition = 20;
        }

        pdf.text(from, 25, yPosition);
        pdf.text(t.event, 75, yPosition);
        pdf.text(to, 125, yPosition);
        yPosition += 6;
    });

    yPosition += 10;

    // Regular Expression
    if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = 20;
    }

    pdf.setFontSize(16);
    pdf.setTextColor(123, 47, 247);
    pdf.text('3. Regular Expression', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0);
    const events = data.transitions.map(t => t.event);
    const uniqueEvents = [...new Set(events)];
    const regex = uniqueEvents.length === 1 ? `${uniqueEvents[0]}*` : `(${uniqueEvents.join('|')})*`;

    pdf.setFillColor(240, 240, 255);
    pdf.rect(20, yPosition - 5, pageWidth - 40, 12, 'F');
    pdf.text(regex, pageWidth / 2, yPosition + 2, { align: 'center' });
    yPosition += 20;

    // Language Description
    pdf.setFontSize(16);
    pdf.setTextColor(123, 47, 247);
    pdf.text('4. Dil Tanımı L(M)', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const descriptions = [
        `Bu otomat toplam ${data.states.length} durum içerir.`,
        `${data.transitions.length} geçiş tanımlanmıştır.`,
        `Başlangıç durumu: ${q0}`,
        `Kabul durumları: ${F}`
    ];

    descriptions.forEach(desc => {
        if (yPosition > pageHeight - 20) {
            pdf.addPage();
            yPosition = 20;
        }
        pdf.text(`• ${desc}`, 25, yPosition);
        yPosition += 6;
    });

    // Simulation Results (if available)
    if (data.simulationResult) {
        yPosition += 10;
        if (yPosition > pageHeight - 40) {
            pdf.addPage();
            yPosition = 20;
        }

        pdf.setFontSize(16);
        pdf.setTextColor(123, 47, 247);
        pdf.text('5. Simülasyon Sonuçları', 20, yPosition);
        yPosition += 10;

        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 0);
        pdf.text(`Durum: ${data.simulationResult.basarili ? 'Başarılı ✓' : 'Başarısız ✗'}`, 25, yPosition);
        yPosition += 6;
        pdf.text(`Süre: ${data.simulationResult.sureMilisaniye}ms`, 25, yPosition);
        yPosition += 6;
        pdf.text(`Adım Sayısı: ${data.simulationResult.izlenenYol?.length || 0}`, 25, yPosition);
    }

    // Canvas Screenshot (if available)
    if (data.canvasElement) {
        try {
            pdf.addPage();
            yPosition = 20;

            pdf.setFontSize(16);
            pdf.setTextColor(123, 47, 247);
            pdf.text('6. Workflow Diyagramı', 20, yPosition);
            yPosition += 10;

            const canvas = await html2canvas(data.canvasElement, {
                backgroundColor: '#050505',
                scale: 2
            });

            const imgData = canvas.toDataURL('image/png');
            const imgWidth = pageWidth - 40;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, Math.min(imgHeight, pageHeight - yPosition - 20));
        } catch (error) {
            console.error('Canvas screenshot error:', error);
        }
    }

    // Footer on all pages
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(
            `Sayfa ${i} / ${totalPages} - Workflow Automator © 2025`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
        );
    }

    // Save PDF
    pdf.save(`${data.workflowName}_akademik_rapor.pdf`);
}
