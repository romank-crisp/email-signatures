'use client';

import { useState } from 'react';
import { Employee } from '@/lib/generateSignatureHtml';
import { Plus, Trash2, User } from 'lucide-react';

interface EmployeeListProps {
    employees: Employee[];
    selectedId?: string;
    onSelect: (employee: Employee) => void;
    onDelete: (id: string) => void;
    onAdd: () => void;
}

export default function EmployeeList({
    employees,
    selectedId,
    onSelect,
    onDelete,
    onAdd,
}: EmployeeListProps) {
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            onDelete(deleteId);
            setDeleteId(null);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200 relative">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">Email signatures</h2>
                <button
                    onClick={onAdd}
                    className="p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                    title="Add New Signature"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {employees.length === 0 && (
                    <div className="text-center text-gray-400 py-8 text-sm">
                        No signatures yet. <br /> Click + to add one.
                    </div>
                )}

                {employees.map((emp) => (
                    <div
                        key={emp.id}
                        onClick={() => onSelect(emp)}
                        className={`
              relative p-3 rounded-lg cursor-pointer transition-all border group
              ${selectedId === emp.id
                                ? 'bg-indigo-50 border-indigo-200'
                                : 'hover:bg-gray-50 border-transparent hover:border-gray-200'}
            `}
                    >
                        <div className="flex items-center space-x-3">
                            {emp.photo_url ? (
                                <img
                                    src={emp.photo_url}
                                    alt={emp.name}
                                    className="h-10 w-10 rounded-full object-cover border border-gray-200 bg-white"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                                    <User size={20} />
                                </div>
                            )}

                            <div className="flex-1 min-w-0">
                                <p className={`text-lg font-medium truncate ${selectedId === emp.id ? 'text-indigo-900' : 'text-gray-900'}`}>
                                    {emp.name || 'Unnamed Employee'}
                                </p>
                            </div>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (emp.id) handleDeleteClick(emp.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
                                title="Delete"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Custom Delete Modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete signature?</h3>
                        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                            If you're going to delete not your own signature, app will detect your location by IP and send Dejan to fix the problem.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors shadow-sm"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
