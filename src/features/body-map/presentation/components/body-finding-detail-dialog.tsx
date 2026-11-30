import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loading } from "@/common/presentation/components";
import { MedicalRecordEntity } from "@/features/medical-record/domain/entities";
import { useGetBodyFindingByIdQuery } from "../../application/queries";
import {
    getBodyFindingStatusMeta,
    getBodyFindingTypeLabel,
    getBodyMapViewLabel,
} from "../constants";
import {
    BodyFindingClinicalInfoSection,
    BodyFindingFollowUpsSection,
    BodyFindingPhotosSection,
} from "./finding-detail";

interface BodyFindingDetailDialogProps {
    findingId: string | null;
    petId?: string;
    medicalRecords?: MedicalRecordEntity[];
    isVeterinary?: boolean;
    onOpenChange: (open: boolean) => void;
}

export const BodyFindingDetailDialog: React.FC<BodyFindingDetailDialogProps> = ({
    findingId,
    petId,
    medicalRecords = [],
    isVeterinary = false,
    onOpenChange,
}) => {
    const open = Boolean(findingId);
    const { data: finding, isLoading } = useGetBodyFindingByIdQuery(findingId ?? undefined);

    const resolvedFindingId = finding?.id || findingId || "";
    const statusMeta = getBodyFindingStatusMeta(finding?.status);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                {isLoading || !finding ? (
                    <div className="py-12 flex justify-center">
                        <Loading />
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <Badge variant="outline" className={statusMeta.badgeClass}>
                                    {statusMeta.label}
                                </Badge>
                                <Badge variant="secondary">{getBodyFindingTypeLabel(finding.type)}</Badge>
                                <span className="text-xs text-muted-foreground">
                                    {getBodyMapViewLabel(finding.view)} ({finding.x}, {finding.y})
                                </span>
                            </div>
                            <DialogTitle>
                                {finding.zone
                                    ? `${getBodyFindingTypeLabel(finding.type)} — ${finding.zone}`
                                    : getBodyFindingTypeLabel(finding.type)}
                            </DialogTitle>
                            <DialogDescription>
                                Registrado el {new Date(finding.createdAt).toLocaleDateString()}
                                {finding.veterinarianName ? ` por ${finding.veterinarianName}` : ""}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 pt-2">
                            <BodyFindingClinicalInfoSection
                                finding={finding}
                                resolvedFindingId={resolvedFindingId}
                                petId={petId}
                                isVeterinary={isVeterinary}
                            />

                            <BodyFindingPhotosSection
                                resolvedFindingId={resolvedFindingId}
                                petId={petId ?? finding.petId}
                                photos={finding.photos}
                                fallbackAlt={finding.zone || "Hallazgo"}
                                isVeterinary={isVeterinary}
                            />

                            <BodyFindingFollowUpsSection
                                finding={finding}
                                resolvedFindingId={resolvedFindingId}
                                petId={petId}
                                medicalRecords={medicalRecords}
                                isVeterinary={isVeterinary}
                            />
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};
