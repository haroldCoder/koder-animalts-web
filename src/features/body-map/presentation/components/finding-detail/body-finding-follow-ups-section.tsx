import React, { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { MedicalRecordEntity } from "@/features/medical-record/domain/entities";
import { Clock, MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";
import { BodyFindingEntity } from "../../../domain/entities";
import { BodyFindingSeverity, BodyFindingStatus } from "../../../domain/enums";
import { useCreateBodyFindingFollowUpMutation } from "../../../application/queries";
import {
    BODY_FINDING_SEVERITY_OPTIONS,
    BODY_FINDING_STATUS_OPTIONS,
    getBodyFindingStatusMeta,
} from "../../constants";

interface BodyFindingFollowUpsSectionProps {
    finding: BodyFindingEntity;
    resolvedFindingId: string;
    petId?: string;
    medicalRecords: MedicalRecordEntity[];
    isVeterinary: boolean;
}

export const BodyFindingFollowUpsSection: React.FC<BodyFindingFollowUpsSectionProps> = ({
    finding,
    resolvedFindingId,
    petId,
    medicalRecords,
    isVeterinary,
}) => {
    const { mutateAsync: createFollowUp, isPending } = useCreateBodyFindingFollowUpMutation(
        petId ?? finding.petId
    );

    const [recordId, setRecordId] = useState("");
    const [description, setDescription] = useState("");
    const [sizeCm, setSizeCm] = useState("");
    const [severity, setSeverity] = useState("");
    const [status, setStatus] = useState<string>(BodyFindingStatus.FOLLOW_UP);

    useEffect(() => {
        setRecordId(finding.medicalRecordId || medicalRecords[0]?.id || "");
        setSeverity(finding.severity || "");
        setStatus(BodyFindingStatus.FOLLOW_UP);
    }, [finding, medicalRecords]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resolvedFindingId) return;

        const targetRecordId = recordId || finding.medicalRecordId;
        if (!targetRecordId) {
            toast.error("Selecciona la consulta médica del seguimiento");
            return;
        }

        const parsedSize = sizeCm.trim() ? Number(sizeCm) : null;
        if (parsedSize !== null && (Number.isNaN(parsedSize) || parsedSize <= 0)) {
            toast.error("El tamaño en centímetros debe ser un número positivo");
            return;
        }

        try {
            await createFollowUp({
                findingId: resolvedFindingId,
                dto: {
                    medicalRecordId: targetRecordId,
                    sizeCm: parsedSize,
                    description: description.trim() || null,
                    severity: severity ? (severity as BodyFindingSeverity) : null,
                    status: (status as BodyFindingStatus) || BodyFindingStatus.FOLLOW_UP,
                    ownerReadable: finding.ownerReadable,
                },
            });
            setDescription("");
            setSizeCm("");
            toast.success("Seguimiento registrado");
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "No se pudo registrar el seguimiento");
        }
    };

    return (
        <div className="space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-1.5">
                <Clock className="size-4 text-primary" />
                Seguimientos ({finding.followUps.length})
            </h4>

            {isVeterinary && (
                <form onSubmit={handleSubmit} className="space-y-2 rounded-lg border p-3">
                    {medicalRecords.length > 0 && (
                        <Select value={recordId} onValueChange={(val) => val && setRecordId(val)}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="Consulta del seguimiento" />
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

                    <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Observaciones del seguimiento (ej. Creció 3 mm, cicatrizando)..."
                        rows={2}
                        maxLength={2000}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <Input
                            type="number"
                            step="0.1"
                            min="0.1"
                            value={sizeCm}
                            onChange={(e) => setSizeCm(e.target.value)}
                            placeholder="Tamaño (cm)"
                            className="h-8 text-xs"
                        />
                        <Select value={severity} onValueChange={(val) => val && setSeverity(val)}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="Severidad" />
                            </SelectTrigger>
                            <SelectContent>
                                {BODY_FINDING_SEVERITY_OPTIONS.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={status} onValueChange={(val) => val && setStatus(val)}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="Estado" />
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

                    <div className="flex justify-end">
                        <Button type="submit" size="sm" disabled={isPending} className="gap-1.5 h-8 text-xs">
                            {isPending ? (
                                <Spinner className="size-3.5" />
                            ) : (
                                <MessageSquarePlus className="size-3.5" />
                            )}
                            Agregar seguimiento
                        </Button>
                    </div>
                </form>
            )}

            {finding.followUps.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                    Sin notas de seguimiento registradas aún.
                </p>
            ) : (
                <div className="space-y-2">
                    {finding.followUps.map((item) => {
                        const itemStatus = item.status ? getBodyFindingStatusMeta(item.status) : null;
                        return (
                            <div
                                key={item.id}
                                className="rounded-lg border border-border p-3 text-xs space-y-1 bg-card"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-medium text-muted-foreground">
                                        {new Date(item.createdAt).toLocaleString()}
                                        {item.veterinarianName ? ` • ${item.veterinarianName}` : ""}
                                        {item.sizeCm ? ` • ${item.sizeCm} cm` : ""}
                                    </span>
                                    {itemStatus && (
                                        <Badge variant="outline" className={itemStatus.badgeClass}>
                                            {itemStatus.label}
                                        </Badge>
                                    )}
                                </div>
                                {item.description && (
                                    <p className="text-sm text-foreground">{item.description}</p>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
