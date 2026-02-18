'use client';

import { Copy, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Employee, generateSignatureHtml } from '@/lib/generateSignatureHtml';

interface SignaturePreviewProps {
    employee: Employee | null;
    onClearSignature?: () => void;
    isUploading?: boolean;
}

export default function SignaturePreview({ employee, onClearSignature, isUploading }: SignaturePreviewProps) {
    const [copied, setCopied] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);
    const previewRef = useRef<HTMLDivElement>(null);

    const html = generateSignatureHtml(employee);

    const handleCopy = async () => {
        if (!previewRef.current) return;

        try {
            // We want to copy the rendered HTML, so we use the Clipboard API with 'text/html'
            // But for better compatibility (e.g. pasting into Gmail), standard select + copy is often safest
            // Let's try the modern API first
            const blob = new Blob([html], { type: 'text/html' });
            const textBlob = new Blob([html], { type: 'text/plain' });
            await navigator.clipboard.write([
                new ClipboardItem({
                    'text/html': blob,
                    'text/plain': textBlob,
                })
            ]);

            setCopied(true);
            setTimeout(() => setCopied(false), 2000);

            // Clear signature from state after copy
            onClearSignature?.();

            // Open Gmail Settings in a new tab
            window.open('https://mail.google.com/mail/u/0/#settings/general', '_blank');
        } catch (err) {
            console.error('Failed to copy!', err);
            // Fallback: Select text and execCommand (deprecated but good fallback)
            if (previewRef.current) {
                const range = document.createRange();
                range.selectNode(previewRef.current);
                window.getSelection()?.removeAllRanges();
                window.getSelection()?.addRange(range);
                document.execCommand('copy');
                window.getSelection()?.removeAllRanges();

                setCopied(true);
                setTimeout(() => setCopied(false), 2000);

                // Clear signature from state after copy fallback
                onClearSignature?.();
            }
        }
    };

    if (!employee) {
        return (
            <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50">
                Select an employee to preview signature
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-gray-50">
            <div className="flex-1 p-8 overflow-auto flex flex-col items-center justify-center space-y-8">
                <div className="bg-white p-6 shadow-md rounded-lg max-w-2xl w-full">
                    <div ref={previewRef} dangerouslySetInnerHTML={{ __html: html }} />
                </div>

                <button
                    onClick={handleCopy}
                    disabled={isUploading}
                    className={`flex items-center space-x-3 px-8 py-4 rounded-lg shadow-lg text-lg font-semibold transition-colors ${isUploading
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                >
                    {isUploading ? (
                        <span className="animate-pulse">Uploading Image...</span>
                    ) : (
                        <>
                            {copied ? <Check size={24} /> : <Copy size={24} />}
                            <span>{copied ? 'Copied!' : 'Copy and proceed to Gmail'}</span>
                        </>
                    )}
                </button>

                <p className="text-sm text-gray-500 max-w-md text-center">
                    Click the button above to copy your signature, then paste it into the{" "}
                    <button
                        onClick={() => setShowHelpModal(true)}
                        className="text-indigo-600 hover:text-indigo-800 underline font-medium"
                    >
                        "Signature" section
                    </button>{" "}
                    of your Gmail settings tab that will open.
                </p>

                {showHelpModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowHelpModal(false)}>
                        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full p-4 relative" onClick={e => e.stopPropagation()}>
                            <button
                                onClick={() => setShowHelpModal(false)}
                                className="absolute top-2 right-2 p-2 hover:bg-gray-100 rounded-full"
                            >
                                ✕
                            </button>
                            <img
                                src="/images/gmail-signature-help.png"
                                alt="Gmail Signature Settings Help"
                                className="w-full h-auto rounded"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
