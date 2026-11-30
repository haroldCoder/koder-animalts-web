import React, { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { MedicalRecordEntity } from "@/features/medical-record/domain/entities";
import { toast } from "sonner";
import {
    BodyFindingSeverity,
    BodyFindingType,
    BodyView,
} from "../../domain/enums";
import { useCreateBodyFindingMutation } from "../../application/queries";
import {
    BODY_FINDING_SEVERITY_OPTIONS,
    BODY_FINDING_TYPE_OPTIONS,
    getBodyMapViewLabel,
} from "../constants";

interface CreateBodyFindingDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    petId: string;
    view: BodyView;
    coords: { x: number; y: number } | null;
    medicalRecords: MedicalRecordEntity[];
    defaultMedicalRecordId?: string;
}

export const CreateBodyFindingDialog: React.FC<CreateBodyFindingDialogProps> = ({
    open,
    onOpenChange,
    petId,
    view,
    coords,
    medicalRecords,
    defaultMedicalRecordId,
}) => {
    const { mutateAsync: createFinding, isPending } = useCreateBodyFindingMutation(petId);

    const [medicalRecordId, setMedicalRecordId] = useState("");
    const [type, setType] = useState<BodyFindingType>(BodyFindingType.WOUND);
    const [severity, setSeverity] = useState<BodyFindingSeverity>(BodyFindingSeverity.MILD);
    const [zone, setZone] = useState("");
    const [sizeCm, setSizeCm] = useState("");
    const [description, setDescription] = useState("");
    const [ownerReadable, setOwnerReadable] = useState(true);

    useEffect(() => {
        if (open) {
            setMedicalRecordId(defaultMedicalRecordId || medicalRecords[0]?.id || "");
            setType(BodyFindingType.WOUND);
            setSeverity(BodyFindingSeverity.MILD);
            setZone("");
            setSizeCm("");
            setDescription("");
            setOwnerReadable(true);
        }
    }, [open, defaultMedicalRecordId, medicalRecords]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!coords) return;
        if (!medicalRecordId) {
            toast.error("Debes seleccionar una consulta médica asociada");
            return;
        }

        const parsedSize = sizeCm.trim() ? Number(sizeCm) : null;
        if (parsedSize !== null && (Number.isNaN(parsedSize) || parsedSize <= 0)) {
            toast.error("El tamaño en centímetros debe ser un número positivo");
            return;
        }

        try {
            await createFinding({
                medicalRecordId,
                view,
                x: coords.x,
                y: coords.y,
                zone: zone.trim() || null,
                type,
                severity,
                sizeCm: parsedSize,
                description: description.trim() || null,
                ownerReadable,
            });
            toast.success("Hallazgo corporal registrado");
            onOpenChange(false);
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "No se pudo registrar el hallazgo");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Nuevo Hallazgo Corporal</DialogTitle>
                    <DialogDescription>
                        {getBodyMapViewLabel(view)} — Coordenadas normalizadas ({coords?.x ?? 0}, {coords?.y ?? 0})
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                            Consulta médica asociada <span className="text-destructive">*</span>
                        </label>
                        {medicalRecords.length === 0 ? (
                            <p className="text-xs text-destructive">
                                Esta mascota no tiene consultas registradas. Crea una consulta primero para asociar hallazgos.
                            </p>
                        ) : (
                            <Select value={medicalRecordId} onValueChange={(val) => val && setMedicalRecordId(val)}>
                                <SelectTrigger>
                                    <SelectValue>
                                        {medicalRecords.find((record) => record.id === medicalRecordId)?.reasonForVisit || "Selecciona una consulta"}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {medicalRecords.map((record) => (
                                        <SelectItem key={record.id} value={record.id}>
                                            {new Date(record.date).toLocaleDateString()} — {record.reasonForVisit}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-y-3 gap-x-6">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Tipo</label>
                            <Select value={type} onValueChange={(val) => val && setType(val as BodyFindingType)}>
                                <SelectTrigger>
                                    <SelectValue>
                                        {BODY_FINDING_TYPE_OPTIONS.find((opt) => opt.value === type)?.label || "Selecciona un tipo"}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {BODY_FINDING_TYPE_OPTIONS.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Severidad</label>
                            <Select
                                value={severity}
                                onValueChange={(val) => val && setSeverity(val as BodyFindingSeverity)}
                            >
                                <SelectTrigger>
                                    <SelectValue>
                                        {BODY_FINDING_SEVERITY_OPTIONS.find((opt) => opt.value === severity)?.label || "Selecciona una severidad"}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {BODY_FINDING_SEVERITY_OPTIONS.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground">Tamaño (cm)</label>
                            <Input
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={sizeCm}
                                onChange={(e) => setSizeCm(e.target.value)}
                                placeholder="Ej. 3.0"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Zona anatómica</label>
                        <Input
                            value={zone}
                            onChange={(e) => setZone(e.target.value)}
                            placeholder="Ej. lomo, flanco derecho, pabellón auricular"
                            maxLength={100}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Descripción clínica</label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Ej. Laceración de 3 cm, bordes regulares..."
                            rows={3}
                            maxLength={2000}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border p-3">
                        <div>
                            <p className="text-xs font-medium">Visible para el tutor</p>
                            <p className="text-[11px] text-muted-foreground">
                                Permite que el dueño visualice este hallazgo en su portal
                            </p>
                        </div>
                        <Switch checked={ownerReadable} onCheckedChange={setOwnerReadable} />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isPending}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending || medicalRecords.length === 0}>
                            {isPending && <Spinner className="size-4 mr-2" />}
                            Guardar hallazgo
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
