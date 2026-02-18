'use client';

import { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Eraser, Check, X } from 'lucide-react';

interface SignaturePadProps {
    onSave: (dataUrl: string) => void;
    onCancel: () => void;
}

export default function SignaturePad({ onSave, onCancel }: SignaturePadProps) {
    const sigPad = useRef<SignatureCanvas | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 500, height: 160 });

    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                // Use clientWidth/Height to get inner dimensions (excluding borders)
                setCanvasSize({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight
                });
            }
        };

        // Initial measurement
        // Small timeout to ensure layout is settled
        const timer = setTimeout(updateSize, 100);

        window.addEventListener('resize', updateSize);
        return () => {
            window.removeEventListener('resize', updateSize);
            clearTimeout(timer);
        };
    }, []);

    const clear = () => {
        sigPad.current?.clear();
    };

    const save = () => {
        if (sigPad.current && !sigPad.current.isEmpty()) {
            // Trim whitespace for cleaner signature
            onSave(sigPad.current.getTrimmedCanvas().toDataURL('image/png'));
        } else if (sigPad.current?.isEmpty()) {
            alert('Please draw a signature first.');
        }
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm animate-fadeIn">
            <div className="mb-2 text-sm text-gray-500 font-medium">Draw your signature below:</div>
            <div
                ref={containerRef}
                className="border border-gray-300 rounded mb-4 bg-white touch-none h-40 overflow-hidden"
            >
                {/* 
                  Only render canvas if width is determined to avoid initial jank 
                  or weird scaling issues. But default 500 is ok as fallback.
                */}
                <SignatureCanvas
                    ref={(ref) => { sigPad.current = ref; }}
                    penColor="black"
                    canvasProps={{
                        width: canvasSize.width,
                        height: canvasSize.height,
                        className: 'cursor-crosshair block' // removed w-full h-40 to prevent scaling mismatch
                    }}
                    backgroundColor="rgba(0,0,0,0)"
                />
            </div>
            <div className="flex justify-between">
                <button
                    type="button"
                    onClick={clear}
                    className="flex items-center px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                >
                    <Eraser size={14} className="mr-1.5" /> Clear
                </button>
                <div className="flex space-x-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex items-center px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded transition-colors"
                    >
                        <X size={14} className="mr-1.5" /> Cancel
                    </button>
                    <button
                        type="button"
                        onClick={save}
                        className="flex items-center px-3 py-1.5 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors"
                    >
                        <Check size={14} className="mr-1.5" /> Save Signature
                    </button>
                </div>
            </div>
        </div>
    );
}
