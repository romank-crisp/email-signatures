import Dashboard from '@/components/Dashboard';

export default function NewEmployeePage() {
    return (
        <main className="h-screen bg-white text-gray-900">
            <Dashboard isNew={true} />
        </main>
    );
}
