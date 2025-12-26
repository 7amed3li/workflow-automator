import DashboardLayout from '../dashboard/layout';

export default function SimulationHistoryLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardLayout>{children}</DashboardLayout>;
}
