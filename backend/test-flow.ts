const API_URL = 'http://localhost:5000/api';

async function runTest() {
    try {
        console.log('--- Starting Full Flow Test ---');

        // 1. Create Workflow
        console.log('1. Creating Workflow...');
        const createRes = await fetch(`${API_URL}/is-akislari`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                isim: 'Test Workflow ' + Date.now(),
                aciklama: 'Test Description'
            })
        });
        const createData = await createRes.json();
        if (!createData.basarili) throw new Error('Create failed: ' + JSON.stringify(createData));
        const workflowId = createData.veri.id;
        console.log('   Created Workflow ID:', workflowId);

        // 2. Check Dashboard Stats
        console.log('2. Checking Dashboard Stats...');
        const statsRes = await fetch(`${API_URL}/dashboard/stats`);
        const statsData = await statsRes.json();
        console.log('   Stats:', statsData.veri);

        // 3. Check Workflow List
        console.log('3. Checking Workflow List...');
        const listRes = await fetch(`${API_URL}/is-akislari`);
        const listData = await listRes.json();
        const workflow = listData.veri.find((w: any) => w.id === workflowId);
        if (workflow && workflow.ad.startsWith('Test Workflow') && workflow.aciklama === 'Test Description') {
            console.log('   Workflow found in list with correct data.');
        } else {
            console.error('   Workflow NOT found or data incorrect!');
        }

        // 4. Delete Workflow
        console.log('4. Deleting Workflow...');
        const deleteRes = await fetch(`${API_URL}/is-akislari/${workflowId}`, { method: 'DELETE' });
        const deleteData = await deleteRes.json();
        if (!deleteData.basarili) throw new Error('Delete failed');
        console.log('   Workflow deleted.');

        // 5. Check Dashboard Stats Again
        console.log('5. Checking Dashboard Stats (After Delete)...');
        const statsRes2 = await fetch(`${API_URL}/dashboard/stats`);
        const statsData2 = await statsRes2.json();
        console.log('   Stats:', statsData2.veri);

        console.log('--- Test Completed Successfully ---');
    } catch (error: any) {
        console.error('Test Failed:', error);
    }
}

runTest();
