'use client';

import { useState, useEffect, ChangeEvent } from 'react';
import { Upload, Plus, Trash2, X } from 'lucide-react';
import { Employee } from '@/lib/generateSignatureHtml';
import SignaturePad from './SignaturePad';

interface SignatureFormProps {
    initialData: Employee;
    onUpdate: (data: Employee | ((prev: Employee) => Employee)) => void;
    onSave?: (data: Employee) => void;
    onUploadTypeChange?: (isUploading: boolean) => void;
}

export default function SignatureForm({
    initialData,
    onUpdate,
    onSave,
    onUploadTypeChange,
}: SignatureFormProps) {
    const isDrawingState = useState(false);
    const [isDrawing, setIsDrawing] = isDrawingState;

    // Use initialData directly. To ensure we have defaults for controlled inputs:
    const formData: Employee = {
        ...initialData,
        motto: initialData.motto || 'Screver AI Informs Decisions.\nCapptoo Drives Actions.',
        contact_block: initialData.contact_block || '+41 44 911 50 00\nChurerstrasse 92i, CH - 8808 Pfäffikon\nSwitzerland🇨🇭',
        links: initialData.links || [],
        name: initialData.name || '',
        position: initialData.position || '',
        linkedin_url: initialData.linkedin_url || '',
        photo_url: initialData.photo_url || '',
        signature_url: initialData.signature_url || ''
    };

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        onUpdate({ ...formData, [name]: value });
    };

    const handleLinkChange = (index: number, field: 'label' | 'url', value: string) => {
        const newLinks = [...(formData.links || [])];
        newLinks[index] = { ...newLinks[index], [field]: value };
        onUpdate({ ...formData, links: newLinks });
    };

    const addLink = () => {
        const newLinks = [...(formData.links || []), { label: '', url: '' }];
        onUpdate({ ...formData, links: newLinks });
    };

    const removeLink = (index: number) => {
        const newLinks = (formData.links || []).filter((_, i) => i !== index);
        onUpdate({ ...formData, links: newLinks });
    };

    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [isSigUploading, setIsSigUploading] = useState(false);

    // Helpers
    const uploadImage = async (base64: string): Promise<string | null> => {
        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: base64 }),
            });
            if (res.ok) {
                const data = await res.json();
                return data.url;
            }
        } catch (error) {
            console.error('Upload failed:', error);
        }
        return null;
    };

    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            // 1. Show immediate preview
            onUpdate({ ...formData, photo_url: base64String });

            // 2. Upload in background
            setIsPhotoUploading(true);
            onUploadTypeChange?.(true);
            const url = await uploadImage(base64String);
            if (url) {
                onUpdate((prev) => ({ ...prev, photo_url: url }));
            }
            setIsPhotoUploading(false);
            onUploadTypeChange?.(false);
        };
        reader.readAsDataURL(file);
    };

    const handleSigUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            // 1. Preview
            onUpdate({ ...formData, signature_url: base64String });

            // 2. Upload
            setIsSigUploading(true);
            onUploadTypeChange?.(true);
            const url = await uploadImage(base64String);
            if (url) {
                onUpdate((prev) => ({ ...prev, signature_url: url }));
            }
            setIsSigUploading(false);
            onUploadTypeChange?.(false);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="p-8 pb-20 space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Signature Editor</h2>
                <p className="text-gray-500 mb-6">Customize your email signature below.</p>
            </div>

            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>

                {/* 1. Photo Upload */}
                <div className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="shrink-0">
                        {formData.photo_url ? (
                            <img
                                src={formData.photo_url}
                                alt="Preview"
                                className="h-16 w-16 object-cover rounded-full border border-gray-200 bg-white"
                            />
                        ) : (
                            <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center text-gray-400 border border-gray-200">
                                <Upload size={20} />
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">
                            Profile Photo (70px)
                            {isPhotoUploading && <span className="text-xs text-blue-500 animate-pulse ml-2">Uploading...</span>}
                        </label>
                        <div className="flex flex-col space-y-2 mb-2">
                            <label className="inline-block w-full">
                                <span className="sr-only">Choose profile photo</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={(e) => {
                                        handleImageUpload(e);
                                        // Reset value so same file can be selected again if needed
                                        e.target.value = '';
                                    }}
                                    className="block w-full text-xs text-slate-500
                            file:mr-4 file:py-1.5 file:px-3
                            file:rounded-full file:border-0
                            file:text-xs file:font-semibold
                            file:bg-violet-50 file:text-violet-700
                            hover:file:bg-violet-100
                            cursor-pointer
                            "
                                />
                            </label>

                            {/* Photo Shape Checkbox */}
                            <label className="flex items-center space-x-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={(formData.photo_shape || 'circle') === 'circle'}
                                    onChange={(e) => onUpdate({ ...formData, photo_shape: e.target.checked ? 'circle' : 'original' })}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                />
                                <span className="text-sm text-gray-700">Put photo in circle</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {/* 2. Name */}
                    <div>
                        <input
                            type="text"
                            name="name"
                            required
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors text-gray-900 placeholder:text-gray-400"
                            placeholder="Full Name (e.g. Dr. Christian Fillinger)"
                        />
                    </div>

                    {/* 3. Position */}
                    <div>
                        <input
                            type="text"
                            name="position"
                            required
                            value={formData.position}
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors text-gray-900 placeholder:text-gray-400"
                            placeholder="Position (e.g. CEO CAPPTOO GROUP)"
                        />
                    </div>

                    {/* 4. Contact Info */}
                    <div>
                        <textarea
                            name="contact_block"
                            rows={3}
                            value={formData.contact_block}
                            onChange={handleChange}
                            placeholder={'Contact Info\n(Phone, Address, Country)'}
                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors text-gray-900 placeholder:text-gray-400"
                        />
                    </div>

                    {/* 5. LinkedIn URL */}
                    <div>
                        <input
                            type="url"
                            name="linkedin_url"
                            value={formData.linkedin_url}
                            onChange={handleChange}
                            placeholder="LinkedIn URL (Optional)"
                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors text-gray-900 placeholder:text-gray-400"
                        />
                    </div>
                </div>

                {/* 6. Signature Image Upload */}
                <div>
                    {!isDrawing ? (
                        <div className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="shrink-0">
                                {formData.signature_url ? (
                                    <img
                                        src={formData.signature_url}
                                        alt="Signature Preview"
                                        className="h-10 w-auto border border-gray-200 bg-white"
                                    />
                                ) : (
                                    <div className="h-10 w-20 bg-white flex items-center justify-center text-gray-400 border border-gray-200 text-[10px] text-center p-1">
                                        No Sig
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    Signature Image
                                    {isSigUploading && <span className="text-xs text-blue-500 animate-pulse ml-2">Uploading...</span>}
                                </label>
                                <div className="flex space-x-2">
                                    <label className="inline-block cursor-pointer px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors">
                                        Upload Image
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png"
                                            className="hidden"
                                            onChange={(e) => {
                                                handleSigUpload(e);
                                                e.target.value = '';
                                            }}
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setIsDrawing(true)}
                                        className="px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded hover:bg-indigo-100 transition-colors"
                                    >
                                        Create Signature
                                    </button>
                                </div>
                            </div>
                            {formData.signature_url && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onUpdate({ ...formData, signature_url: undefined });
                                    }}
                                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                    title="Remove signature"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ) : (
                        <SignaturePad
                            onSave={async (dataUrl) => {
                                // 1. Immediate preview
                                onUpdate({ ...formData, signature_url: dataUrl });
                                setIsDrawing(false);

                                // 2. Upload
                                setIsSigUploading(true);
                                onUploadTypeChange?.(true);
                                const url = await uploadImage(dataUrl);
                                if (url) {
                                    // Use callback form or ensure we have latest formData? 
                                    // formData is from props, might be stale if re-rendered?
                                    // Actually, if we just updated parent, parent re-renders us with new data.
                                    // But we are in async continuation. `formData` closure might be stale.
                                    // But `uploadImage` is fast.
                                    // Ideally we should merge with latest.
                                    // But here we can't easily. 
                                    // However, typically the only thing changing is this field.
                                    // Let's assume it's fine or pass a function update if supported (onUpdate is usually setState).
                                    // But onUpdate expects an object.
                                    // We will risk it for now.
                                    onUpdate((prev) => ({ ...prev, signature_url: url }));
                                }
                                setIsSigUploading(false);
                                onUploadTypeChange?.(false);
                            }}
                            onCancel={() => setIsDrawing(false)}
                        />
                    )}
                </div>

                {/* 7. Dynamic Links */}
                <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-semibold text-gray-700">Custom Links</label>
                        <button
                            type="button"
                            onClick={addLink}
                            className="text-xs flex items-center px-2 py-1 bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 transition-colors font-medium"
                        >
                            <Plus size={12} className="mr-1" /> Add
                        </button>
                    </div>

                    <div className="space-y-2">
                        {formData.links && formData.links.map((link, index) => (
                            <div key={index} className="flex items-center space-x-2 animate-fadeIn">
                                <input
                                    type="text"
                                    placeholder="Label"
                                    value={link.label}
                                    onChange={(e) => handleLinkChange(index, 'label', e.target.value)}
                                    className="w-1/3 rounded-md border border-gray-300 py-1.5 px-3 focus:border-indigo-500 focus:ring-indigo-500 text-sm text-gray-900 placeholder:text-gray-400"
                                />
                                <input
                                    type="text"
                                    placeholder="URL"
                                    value={link.url}
                                    onChange={(e) => handleLinkChange(index, 'url', e.target.value)}
                                    className="flex-1 rounded-md border border-gray-300 py-1.5 px-3 focus:border-indigo-500 focus:ring-indigo-500 text-sm text-gray-900 placeholder:text-gray-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeLink(index)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                    title="Remove link"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 8. Motto */}
                <div>
                    <textarea
                        name="motto"
                        rows={2}
                        value={formData.motto}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors text-gray-900 placeholder:text-gray-400"
                        placeholder="Motto / Footer Text"
                    />
                </div>
            </form>

            <div className="pt-8 border-t border-gray-100 flex justify-end">
                <button
                    onClick={() => onSave?.(formData)}
                    className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-semibold"
                >
                    <span>Save Changes</span>
                </button>
            </div>
        </div>
    );
}
