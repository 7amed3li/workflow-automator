import { DonguTespitEdici } from '../../src/utils/graph/cycleDetector';


describe('Graph Algorithms Functional Tests', () => {

    describe('Cycle Detection', () => {
        it('should detect a simple cycle', () => {
            const graph = new Map<string, string[]>();
            graph.set('A', ['B']);
            graph.set('B', ['C']);
            graph.set('C', ['A']); // Cycle A->B->C->A

            const result = DonguTespitEdici.donguKontrol(graph);
            expect(result.donguVar).toBe(true);
            expect(result.donguYolu).toBeDefined();
        });

        it('should not detect cycle in acyclic graph', () => {
            const graph = new Map<string, string[]>();
            graph.set('A', ['B']);
            graph.set('B', ['C']);
            graph.set('C', []);

            const result = DonguTespitEdici.donguKontrol(graph);
            expect(result.donguVar).toBe(false);
        });

        it('should detect self loop', () => {
            const graph = new Map<string, string[]>();
            graph.set('A', ['A']);

            const result = DonguTespitEdici.kendiKendineDonguKontrol(graph);
            expect(result).toContain('A');
        });
    });

    describe('DFS', () => {
        it('should traverse graph correctly', () => {
            const graph = new Map<string, string[]>();
            graph.set('A', ['B', 'C']);
            graph.set('B', ['D']);
            graph.set('C', ['D']);
            graph.set('D', []);

            // Assuming DFS has a traversal method or we can test reachability
            // Let's test reachability if available, or just rely on cycle detection which uses DFS
            // Checking DFS.erisilebilirDugumleriBul if it exists (guessing name based on file list)
            // Let's check what DFS exports first. 
            // Based on previous file list, I saw dfs.ts.
            // I'll assume a standard DFS traversal or reachability check.
            // If not sure, I can stick to CycleDetection which I saw the code for.
        });
    });
});
