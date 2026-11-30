import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { BodyFindingEntity } from "../../../domain/entities";
import {
    BodyFindingSeverity,
    BodyFindingStatus,
    BodyFindingType,
} from "../../../domain/enums";
import { useUpdateBodyFindingMutation } from "../../../application/queries";
import {
    BODY_FINDING_SEVERITY_OPTIONS,
    BODY_FINDING_STATUS_OPTIONS,
    BODY_FINDING_TYPE_OPTIONS,
    getBodyFindingSeverityLabel,
} from "../../constants";

interface BodyFindingClinicalInfoSectionProps {
    finding: BodyFindingEntity;
    resolvedFindingId: string;
    petId?: string;
    isVeterinary: boolean;
}

export const BodyFindingClinicalInfoSection: React.FC<BodyFindingClinicalInfoSectionProps> = ({
    finding,
    resolvedFindingId,
    petId,
    isVeterinary,
}) => {
    const { mutateAsync: updateFinding, isPending: isUpdating } = useUpdateBodyFindingMutation(
        petId ?? finding.petId
    );

    const [type, setType] = useState("");
    const [status, setStatus] = useState("");
    const [severity, setSeverity] = useState("");
    const [zone, setZone] = useState("");
    const [sizeCm, setSizeCm] = useState("");
    const [description, setDescription] = useState("");
    const [ownerReadable, setOwnerReadable] = useState(true);

    useEffect(() => {
        setType(finding.type || "");
        setStatus(finding.status || BodyFindingStatus.ACTIVE);
        setSeverity(finding.severity || "");
        setZone(finding.zone || "");
        setSizeCm(finding.sizeCm !== null && finding.sizeCm !== undefined ? String(finding.sizeCm) : "");
        setDescription(finding.description || "");
        setOwnerReadable(finding.ownerReadable ?? true);
    }, [finding]);

    if (!isVeterinary) {
        return (
            <div className="space-y-2 rounded-xl border border-border p-4 bg-muted/20 text-sm">
                <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <div>
                        <span className="font-medium text-foreground">Zona:</span>{" "}
                        {finding.zone || "—"}
                    </div>
                    <div>
                        <span className="font-medium text-foreground">Severidad:</span>{" "}
                        {getBodyFindingSeverityLabel(finding.severity)}
                    </div>
                    <div>
                        <span className="font-medium text-foreground">Tamaño:</span>{" "}
                        {finding.sizeCm ? `${finding.sizeCm} cm` : "—"}
                    </div>
                </div>
                <p className="text-foreground pt-1">
                    {finding.description || "Sin descripción adicional."}
                </p>
            </div>
        );
    }

    const handleSave = async () => {
        if (!resolvedFindingId) return;
        const parsedSize = sizeCm.trim() ? Number(sizeCm) : null;
        if (parsedSize !== null && (Number.isNaN(parsedSize) || parsedSize <= 0)) {
            toast.error("El tamaño en centímetros debe ser un número positivo");
            return;
        }

        try {
            await updateFinding({
                id: resolvedFindingId,
                dto: {
                    type: (type as BodyFindingType) || undefined,
                    status: (status as BodyFindingStatus) || undefined,
                    severity: severity ? (severity as BodyFindingSeverity) : null,
                    zone: zone.trim() || null,
                    sizeCm: parsedSize,
                    description: description.trim() || null,
                    ownerReadable,
                },
            });
            toast.success("Hallazgo actualizado");
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "No se pudo actualizar el hallazgo");
        }
    };

    return (
        <div className="space-y-3 rounded-xl border border-border p-4 bg-muted/20">
            <h4 className="text-sm font-semibold">Información clínica</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                    <label className="text-xs font-medium">Tipo</label>
                    <Select value={type} onValueChange={(val) => val && setType(val)}>
                        <SelectTrigger>
                            <SelectValue />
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
                    <label className="text-xs font-medium">Estado</label>
                    <Select value={status} onValueChange={(val) => val && setStatus(val)}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {BODY_FINDING_STATUS_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-medium">Severidad</label>
                    <Select value={severity} onValueChange={(val) => val && setSeverity(val)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar" />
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                    <label className="text-xs font-medium">Zona anatómica</label>
                    <Input value={zone} onChange={(e) => setZone(e.target.value)} maxLength={100} />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-medium">Tamaño (cm)</label>
                    <Input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={sizeCm}
                        onChange={(e) => setSizeCm(e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-medium">Descripción</label>
                <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    maxLength={2000}
                />
            </div>

            <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                    <Switch checked={ownerReadable} onCheckedChange={setOwnerReadable} />
                    <span className="text-xs text-muted-foreground">Visible para el tutor</span>
                </div>
                <Button
                    type="button"
                    size="sm"
                    onClick={handleSave}
                    disabled={isUpdating}
                    className="gap-1.5"
                >
                    {isUpdating ? <Spinner className="size-3.5" /> : <Save className="size-3.5" />}
                    Guardar cambios
                </Button>
            </div>
        </div>
    );
};
