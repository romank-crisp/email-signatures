'use client';

import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import SignatureForm from './SignatureForm';
import SignaturePreview from './SignaturePreview';
import EmployeeList from './EmployeeList';
import { useRouter } from 'next/navigation';
import { Employee } from '@/lib/generateSignatureHtml';
import { slugify } from '@/lib/slugify';

const DEFAULT_EMPLOYEE: Employee = {
  name: 'New Employee',
  position: 'Position',
  photo_url: '',
  signature_url: '',
  linkedin_url: '',
  contact_block: '+41 44 911 50 00\nChurerstrasse 92i, CH - 8808 Pfäffikon\nSwitzerland🇨🇭',
  links: [
    { label: 'capptoo.com', url: 'https://capptoo.com' },
    { label: 'screver.com', url: 'https://screver.com' },
    { label: 'Product Launch IQ', url: '#' },
    { label: 'Conference IQ', url: '#' }
  ],
  motto: 'Screver AI Informs Decisions.\nCapptoo Drives Actions.',
};

interface DashboardProps {
  initialEmployees?: Employee[];
  initialSelectedId?: string;
  isNew?: boolean;
}

export default function Dashboard({ initialEmployees, initialSelectedId, isNew }: DashboardProps) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees || []);

  // Initialize selection: 
  // If isNew -> undefined
  // Else if explicit ID -> that ID
  // Else if initialEmployees exist -> first ID
  // Else -> undefined
  const defaultSelectedId = isNew ? undefined : (initialSelectedId || (initialEmployees && initialEmployees.length > 0 ? initialEmployees[0].id : undefined));

  const defaultEmployee = isNew
    ? { ...DEFAULT_EMPLOYEE, name: 'New Employee' }
    : (initialSelectedId && initialEmployees
      ? (initialEmployees.find(e => e.id === initialSelectedId) || DEFAULT_EMPLOYEE)
      : (initialEmployees && initialEmployees.length > 0 ? initialEmployees[0] : DEFAULT_EMPLOYEE));

  const [selectedId, setSelectedId] = useState<string | undefined>(defaultSelectedId);
  const [currentEmployee, setCurrentEmployee] = useState<Employee>(defaultEmployee);

  const [loading, setLoading] = useState(!initialEmployees);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  // Fetch employees on mount only if not provided
  useEffect(() => {
    if (!initialEmployees) {
      fetchEmployees();
    }
  }, [initialEmployees]);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees');
      if (res.ok) {
        const data = await res.json();
        setEmployees(data);
        if (data.length > 0 && !selectedId && !isNew) {
          // Select first one if none selected AND not in manual new mode
          handleSelect(data[0]);
        } else if (data.length === 0) {
          setLoading(false);
        }
      }
    } catch (error) {
      console.error('Error fetching employees', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (emp: Employee) => {
    setSelectedId(emp.id);
    setCurrentEmployee(emp);
    router.push(`/${slugify(emp.name)}`);
  };

  const handleUpdate = (update: Employee | ((prev: Employee) => Employee)) => {
    setCurrentEmployee((prev) => {
      const newEmp = typeof update === 'function' ? update(prev) : update;
      return newEmp;
    });
  };

  const handleCreate = () => {
    setSelectedId(undefined); // New mode
    setCurrentEmployee({ ...DEFAULT_EMPLOYEE, name: 'New Employee' });
    router.push('/new');
  };

  const handleSave = async (data: Employee) => {
    try {
      let res;
      if (data.id) {
        // Update
        res = await fetch(`/api/employees/${data.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } else {
        // Create
        res = await fetch('/api/employees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      }

      if (res.ok) {
        const savedEmp = await res.json();
        await fetchEmployees(); // Refresh list

        // So maybe we should just NOT send it to the backend at all?
        // But if I don't send it, it won't be in the generated HTML for copy.
        // Ah, the "Copy to Gmail" button uses the CURRENT state.
        // So we need it in state to generate HTML.
        // But after "Save" or "Copy", we clear it.

        toast.success('Saved successfully!');
      } else {
        toast.error('Failed to save.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error saving signature.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      if (res.ok) {
        const newEmployees = employees.filter(e => e.id !== id);
        setEmployees(newEmployees);
        if (newEmployees.length > 0) {
          handleSelect(newEmployees[0]);
        } else {
          handleCreate();
        }
        toast.success('Deleted successfully');
      } else {
        toast.error('Failed to delete');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting signature');
    }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      {/* Column 1: List (20%) */}
      <div className="w-1/5 min-w-[250px] border-r border-gray-200 h-full flex flex-col">
        <EmployeeList
          employees={employees}
          selectedId={selectedId}
          onSelect={handleSelect}
          onAdd={handleCreate}
          onDelete={handleDelete}
        />
      </div>

      {/* Column 2: Editor (40%) */}
      <div className="w-2/5 min-w-[400px] border-r border-gray-200 h-full overflow-y-auto bg-white">
        <Toaster position="top-center" />
        <SignatureForm
          initialData={currentEmployee}
          onUpdate={handleUpdate}
          onSave={handleSave}
          onUploadTypeChange={setIsUploading}
        />
      </div>

      {/* Column 3: Preview (40%) */}
      <div className="w-2/5 h-full bg-gray-50 flex flex-col items-center justify-center p-8 overflow-hidden">
        {/* Template Selector */}
        <div className="flex p-1 bg-white rounded-lg shadow-sm mb-2 w-full max-w-xs shrink-0">
          <button
            onClick={() => handleUpdate({ ...currentEmployee, template: 'A' })}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${(currentEmployee.template || 'A') === 'A'
              ? 'bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-200'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            Option A
          </button>
          <button
            onClick={() => handleUpdate({ ...currentEmployee, template: 'B' })}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${currentEmployee.template === 'B'
              ? 'bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-200'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            Option B
          </button>
        </div>

        <div className="w-full max-w-2xl flex-1 overflow-y-auto flex flex-col items-center justify-center">
          <SignaturePreview
            employee={currentEmployee}
            onClearSignature={() => {
              // Now that we support saving signatures, do we still want to auto-clear on copy?
              // The user asked to "save signatures". Usually this means persistent storage.
              // If we clear on copy, it might be annoying if they want to copy again.
              // However, typically "Clear after copy" is a security/privacy feature for sensitive signatures.
              // BUT, passing `onClearSignature` as empty function or removing the prop would stop it.
              // The user earlier asked to clear it. Now they say "save signatures".
              // I will assume they want to KEEP it. So I will REMOVE the auto-clear behavior.
              // I'll effectively pass undefined or a no-op?
              // `onClearSignature` is optional. I will just remove the prop usage here.
            }}
            isUploading={isUploading}
          />
        </div>
      </div>
    </div>
  );
}
