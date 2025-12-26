import { DogrulamaMotoru } from '../../src/validators/validatorEngine';

describe('Validation Engine Functional Tests', () => {

    it('should validate a correct workflow', async () => {
        const states = [
            { id: 'start', ad: 'Start', tip: 'baslangic' },
            { id: 'mid', ad: 'Middle', tip: 'ara' },
            { id: 'end', ad: 'End', tip: 'bitis' }
        ];

        const transitions = [
            { id: 't1', ad: 't1', kaynakDurumId: 'start', hedefDurumId: 'mid', olay: 'NEXT' },
            { id: 't2', ad: 't2', kaynakDurumId: 'mid', hedefDurumId: 'end', olay: 'FINISH' }
        ];

        const result = await DogrulamaMotoru.isAkisiniDogrula(states, transitions);

        expect(result.gecerli).toBe(true);
        expect(result.toplamHata).toBe(0);
    });

    it('should detect missing start state', async () => {
        const states = [
            { id: 'mid', ad: 'Middle', tip: 'ara' },
            { id: 'end', ad: 'End', tip: 'bitis' }
        ];

        const transitions = [
            { id: 't2', ad: 't2', kaynakDurumId: 'mid', hedefDurumId: 'end', olay: 'FINISH' }
        ];

        const result = await DogrulamaMotoru.isAkisiniDogrula(states, transitions);

        expect(result.gecerli).toBe(false);
        expect(result.kuralSonuclari['Kural 1: Başlangıç Durumu'].gecti).toBe(false);
    });

    it('should detect missing end state', async () => {
        const states = [
            { id: 'start', ad: 'Start', tip: 'baslangic' },
            { id: 'mid', ad: 'Middle', tip: 'ara' }
        ];

        const transitions = [
            { id: 't1', ad: 't1', kaynakDurumId: 'start', hedefDurumId: 'mid', olay: 'NEXT' }
        ];

        const result = await DogrulamaMotoru.isAkisiniDogrula(states, transitions);

        expect(result.gecerli).toBe(false);
        expect(result.kuralSonuclari['Kural 2: Bitiş Durumu'].gecti).toBe(false);
    });

    it('should detect isolated states', async () => {
        const states = [
            { id: 'start', ad: 'Start', tip: 'baslangic' },
            { id: 'end', ad: 'End', tip: 'bitis' },
            { id: 'isolated', ad: 'Isolated', tip: 'ara' }
        ];

        const transitions = [
            { id: 't1', ad: 't1', kaynakDurumId: 'start', hedefDurumId: 'end', olay: 'NEXT' }
        ];

        const result = await DogrulamaMotoru.isAkisiniDogrula(states, transitions);

        // Isolated state might be a warning or error depending on implementation
        // Checking if rule 3 failed or has warnings
        const rule3 = result.kuralSonuclari['Kural 3: İzole Durumlar'];
        expect(rule3.hataSayisi + rule3.uyariSayisi).toBeGreaterThan(0);
    });
});
