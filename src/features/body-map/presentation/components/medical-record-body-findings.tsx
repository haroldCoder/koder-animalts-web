import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Loading } from "@/common/presentation/components";
import { Activity } from "lucide-react";
import { useGetMedicalRecordBodyFindingsQuery } from "../../application/queries";
import { getBodyFindingStatusMeta, getBodyFindingTypeLabel, getBodyMapViewLabel } from "../constants";
import { BodyFindingDetailDialog } from "./body-finding-detail-dialog";

interface MedicalRecordBodyFindingsProps {
    medicalRecordId: string;
    petId?: string;
    isVeterinary?: boolean;
    enabled?: boolean;
}

export const MedicalRecordBodyFindings: React.FC<MedicalRecordBodyFindingsProps> = ({
    medicalRecordId,
    petId,
    isVeterinary = false,
    enabled = true,
}) => {
    const { data: findings, isLoading } = useGetMedicalRecordBodyFindingsQuery(
        medicalRecordId,
        enabled
    );
    const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

    if (isLoading) {
        return (
            <div className="py-2 flex justify-center">
                <Loading />
            </div>
        );
    }

    if (!findings || findings.length === 0) {
        return null;
    }

    return (
        <div className="space-y-2 pt-3 border-t border-border-1 dark:border-border/10">
            <BodyFindingDetailDialog
                findingId={selectedFindingId}
                petId={petId}
                isVeterinary={isVeterinary}
                onOpenChange={(open) => {
                    if (!open) setSelectedFindingId(null);
                }}
            />

            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Activity className="size-3.5 text-primary" />
                Hallazgos corporales vinculados ({findings.length})
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {findings.map((finding) => {
                    const statusMeta = getBodyFindingStatusMeta(finding.status);
                    const label = finding.zone
                        ? `${getBodyFindingTypeLabel(finding.type)} (${finding.zone})`
                        : getBodyFindingTypeLabel(finding.type);

                    return (
                        <button
                            key={finding.id}
                            type="button"
                            onClick={() => setSelectedFindingId(finding.id)}
                            className="text-left rounded-lg border border-border p-2.5 hover:bg-muted/40 transition-colors cursor-pointer space-y-1"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold truncate">{label}</span>
                                <Badge variant="outline" className={`text-[10px] ${statusMeta.badgeClass}`}>
                                    {statusMeta.label}
                                </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground truncate">
                                {getBodyMapViewLabel(finding.view)}
                                {finding.sizeCm ? ` • ${finding.sizeCm} cm` : ""}
                                {finding.description ? ` • ${finding.description}` : ""}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
