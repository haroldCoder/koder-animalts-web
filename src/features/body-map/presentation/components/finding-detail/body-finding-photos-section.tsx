import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { CameraCaptureDialog } from "@/common/presentation/components/camera-capture-dialog";
import { useCamera } from "@/common/presentation/hooks";
import { Camera, ImagePlus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { BodyFindingPhotoEntity } from "../../../domain/entities";
import {
    useDeleteBodyFindingPhotoMutation,
    useUploadBodyFindingPhotoMutation,
} from "../../../application/queries";

interface BodyFindingPhotosSectionProps {
    resolvedFindingId: string;
    petId?: string;
    photos: BodyFindingPhotoEntity[];
    fallbackAlt?: string;
    isVeterinary: boolean;
}

export const BodyFindingPhotosSection: React.FC<BodyFindingPhotosSectionProps> = ({
    resolvedFindingId,
    petId,
    photos,
    fallbackAlt = "Hallazgo",
    isVeterinary,
}) => {
    const { mutateAsync: uploadPhoto, isPending: isUploading } = useUploadBodyFindingPhotoMutation(petId);
    const { mutateAsync: deletePhoto, isPending: isDeleting } = useDeleteBodyFindingPhotoMutation(petId);

    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoCaption, setPhotoCaption] = useState("");

    const {
        fileInputRef,
        previewUrl,
        hasImage,
        isCameraOpen,
        setIsCameraOpen,
        handleFileChange,
        handleCameraCapture,
        handleRemove: handleClearPhoto,
        openFilePicker,
    } = useCamera({
        value: photoFile,
        onChange: setPhotoFile,
    });

    const handleUpload = async () => {
        if (!resolvedFindingId || !photoFile) return;
        try {
            await uploadPhoto({
                findingId: resolvedFindingId,
                dto: {
                    file: photoFile,
                    caption: photoCaption.trim() || undefined,
                },
            });
            handleClearPhoto();
            setPhotoCaption("");
            toast.success("Fotografía agregada al hallazgo");
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "No se pudo subir la fotografía");
        }
    };

    const handleDelete = async (photoId: string) => {
        if (!resolvedFindingId) return;
        try {
            await deletePhoto({ findingId: resolvedFindingId, photoId });
            toast.success("Fotografía eliminada");
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "No se pudo eliminar la fotografía");
        }
    };

    return (
        <div className="space-y-3">
            <CameraCaptureDialog
                open={isCameraOpen}
                onOpenChange={setIsCameraOpen}
                onCapture={handleCameraCapture}
                title="Fotografía del Hallazgo"
                description="Captura una imagen clínica del hallazgo corporal."
            />

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
            />

            <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold flex items-center gap-1.5">
                    <ImagePlus className="size-4 text-primary" />
                    Registro fotográfico ({photos.length})
                </h4>
                {isVeterinary && (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsCameraOpen(true)}
                            className="gap-1 text-xs"
                        >
                            <Camera className="size-3.5" />
                            Cámara
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={openFilePicker}
                            className="gap-1 text-xs"
                        >
                            <Upload className="size-3.5" />
                            Subir foto
                        </Button>
                    </div>
                )}
            </div>

            {isVeterinary && hasImage && previewUrl && (
                <div className="flex flex-col sm:flex-row items-center gap-3 p-3 rounded-lg border border-dashed border-primary/40 bg-primary/5">
                    <img
                        src={previewUrl}
                        alt="Nueva foto"
                        className="size-16 rounded-md object-cover border"
                    />
                    <div className="flex-1 w-full space-y-2">
                        <Input
                            value={photoCaption}
                            onChange={(e) => setPhotoCaption(e.target.value)}
                            placeholder="Nota o pie de foto (opcional)"
                            className="h-8 text-xs"
                        />
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                size="sm"
                                onClick={handleUpload}
                                disabled={isUploading}
                                className="h-7 text-xs"
                            >
                                {isUploading && <Spinner className="size-3 mr-1" />}
                                Subir ahora
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleClearPhoto}
                                className="h-7 text-xs"
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {photos.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                    No hay fotografías adjuntas a este hallazgo.
                </p>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {photos.map((photo) => (
                        <div
                            key={photo.id}
                            className="group relative rounded-lg overflow-hidden border border-border bg-muted/20"
                        >
                            <img
                                src={photo.url}
                                alt={photo.caption || fallbackAlt}
                                className="w-full h-28 object-cover"
                            />
                            {photo.caption && (
                                <p className="p-1.5 text-[11px] text-muted-foreground truncate">
                                    {photo.caption}
                                </p>
                            )}
                            {isVeterinary && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    disabled={isDeleting}
                                    onClick={() => handleDelete(photo.id)}
                                    className="absolute top-1.5 right-1.5 size-6 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 className="size-3" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
