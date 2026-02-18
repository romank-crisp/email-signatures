import { NextRequest, NextResponse } from 'next/server';
import { getEmployeeFromGCS, saveEmployeeToGCS, deleteEmployeeFromGCS, Employee } from '@/lib/storage';

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const body = await req.json();

        // Ensure ID in body matches path ID
        const employee: Employee = {
            ...body,
            id,
            updatedAt: new Date().toISOString()
        };

        // Save (upsert)
        const savedEmployee = await saveEmployeeToGCS(employee);

        return NextResponse.json(savedEmployee);
    } catch (error) {
        console.error('Error updating employee:', error);
        return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        await deleteEmployeeFromGCS(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting employee:', error);
        return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
    }
}
