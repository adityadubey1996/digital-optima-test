"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
// Assuming lucide-react is available or can be added
import { Upload as UploadIcon } from 'lucide-react'; 

interface UploadDocumentContentProps {
    poId: string;
    documentType: string;
    showOverwriteWarning: boolean;
    open: boolean;
    setOpen: (open: boolean) => void;
    onFileUpload: (file: File) => void;
}

const UploadDocumentContent: React.FC<UploadDocumentContentProps> = ({
    poId,
    documentType,
    showOverwriteWarning,
    open,
    setOpen,
    onFileUpload,
}) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            onFileUpload(files[0]);
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            onFileUpload(files[0]);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md" style={{ background: '#E2E2FC', borderRadius: '25px' }}>
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">PO {poId}</DialogTitle>
                     <p className="text-sm text-neutral-700">{documentType}</p>
                </DialogHeader>
                
                {showOverwriteWarning && (
                    <p className="text-red-500 text-sm text-center">You will be over writing earlier submitted document</p>
                )}

                <div 
                    className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md ${isDragging ? 'border-blue-500' : 'border-neutral-300'}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <UploadIcon size={48} className="text-blue-600 mb-2" />
                    <p className="text-neutral-700 mb-1">Drag and Drop Files</p>
                    <p className="text-neutral-500 text-sm">Or</p>
                    <input 
                        type="file" 
                        className="hidden" 
                        id="file-upload" 
                        onChange={handleFileSelect}
                    />
                    <label htmlFor="file-upload">
                        <Button asChild className="mt-2">
                            <span>Browse</span>
                        </Button>
                    </label>
                </div>

            </DialogContent>
        </Dialog>
    );
};

export default UploadDocumentContent; 