import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getEmployeesFromGCS, saveEmployeeToGCS, Employee } from '@/lib/storage';

export async function GET() {
    try {
        const employees = await getEmployeesFromGCS();
        return NextResponse.json(employees);
    } catch (error) {
        console.error('Error reading employees:', error);
        return NextResponse.json({ error: 'Failed to read employees' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const id = crypto.randomUUID();
        const employee: Employee = {
            ...body,
            id,
            updatedAt: new Date().toISOString()
        };

        const savedEmployee = await saveEmployeeToGCS(employee);

        return NextResponse.json(savedEmployee, { status: 201 });
    } catch (error) {
        console.error('Error creating employee:', error);
        return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
    }
}
