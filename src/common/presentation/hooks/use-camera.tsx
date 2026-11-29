import { useEffect, useRef, useState } from "react";

export interface UseCameraProps {
    value?: File | FileList | null;
    onChange?: (value: File | null) => void;
    onSelectFiles?: (files: FileList) => void;
    onRemove?: () => void;
}

export const useCamera = ({
    value,
    onChange,
    onSelectFiles,
    onRemove,
}: UseCameraProps) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);

    const file = value
        ? value instanceof FileList
            ? value.item(0)
            : value
        : null;

    // Sync preview URL
    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setPreviewUrl(null);
        }
    }, [file]);

    const emitFiles = (files: FileList) => {
        if (files.length === 0) return;
        onSelectFiles?.(files);
        onChange?.(files[0]);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            emitFiles(e.target.files);
        }
    };

    const handleCameraCapture = (capturedFile: File) => {
        onChange?.(capturedFile);
        if (onSelectFiles) {
            const dt = new DataTransfer();
            dt.items.add(capturedFile);
            onSelectFiles(dt.files);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            emitFiles(e.dataTransfer.files);
        }
    };

    const handleRemove = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        onRemove?.();
        onChange?.(null);
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const hasImage = Boolean(file && previewUrl);

    return {
        file,
        fileInputRef,
        previewUrl,
        hasImage,
        isCameraOpen,
        setIsCameraOpen,
        isDragging,
        handleFileChange,
        handleCameraCapture,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        handleRemove,
        openFilePicker,
    };
};