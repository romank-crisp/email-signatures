import { getEmployeesFromGCS } from '@/lib/storage';
import { slugify } from '@/lib/slugify';
import Dashboard from '@/components/Dashboard';

export const revalidate = 0; // Ensure fresh data on each request, or set a reasonable revalidation time

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function EmployeePage(props: PageProps) {
    const params = await props.params;
    const employees = await getEmployeesFromGCS();
    const targetSlug = params.slug;

    // Decode URI component just in case
    const decodedSlug = decodeURIComponent(targetSlug);

    console.log(`[DEBUG] Handling request for slug: "${decodedSlug}" (raw: "${targetSlug}")`);
    console.log(`[DEBUG] Fetched ${employees.length} employees`);

    // Find the employee whose name matches the slug
    const employee = employees.find(e => {
        const slug = slugify(e.name);
        // console.log(`[DEBUG] Checking "${e.name}" -> "${slug}" vs "${decodedSlug}"`);
        return slug === decodedSlug;
    });

    console.log(`[DEBUG] Match found: ${employee ? employee.name : 'NONE'}`);

    return (
        <main className="h-screen bg-white text-gray-900">
            <Dashboard
                initialEmployees={employees}
                initialSelectedId={employee?.id}
            />
        </main>
    );
}
