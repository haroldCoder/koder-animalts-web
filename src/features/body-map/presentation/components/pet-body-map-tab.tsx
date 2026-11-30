import React, { useState } from "react";
import { PetEntity } from "@/features/pet/domain/entities";
import { useAuth } from "@/common/hooks";
import { useGetMedicalRecordsByUserId } from "@/features/medical-record/application/queries";
import { Loading } from "@/common/presentation/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PawPrint, Plus, ScanEye } from "lucide-react";
import { BodyFindingStatus, BodyFindingType, BodyView } from "../../domain/enums";
import {
    useGetPetBodyFindingsQuery,
    useGetPetBodyMapQuery,
} from "../../application/queries";
import {
    BODY_FINDING_STATUS_OPTIONS,
    BODY_FINDING_TYPE_OPTIONS,
    BODY_MAP_VIEW_OPTIONS,
    getBodyFindingStatusMeta,
    getBodyFindingTypeLabel,
    getBodyMapViewLabel,
} from "../constants";
import { BodyMapCanvas } from "./body-map-canvas";
import { CreateBodyFindingDialog } from "./create-body-finding-dialog";
import { BodyFindingDetailDialog } from "./body-finding-detail-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PetBodyMapTabProps {
    pet?: PetEntity;
    isVeterinary?: boolean;
}

export const PetBodyMapTab: React.FC<PetBodyMapTabProps> = ({
    pet,
    isVeterinary = false,
}) => {
    const { user } = useAuth();
    const [activeView, setActiveView] = useState<BodyView>(BodyView.LATERAL_RIGHT);
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [fromDate, setFromDate] = useState<string>("");
    const [toDate, setToDate] = useState<string>("");

    const [createCoords, setCreateCoords] = useState<{ x: number; y: number } | null>(null);
    const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

    const normalizedStatus =
        statusFilter === "all" ? undefined : (statusFilter as BodyFindingStatus);
    const normalizedType =
        typeFilter === "all" ? undefined : (typeFilter as BodyFindingType);

    const { data: bodyMap, isLoading: isLoadingMap } = useGetPetBodyMapQuery(pet?.id, {
        view: activeView,
        status: normalizedStatus,
    });

    const { data: findings, isLoading: isLoadingFindings } = useGetPetBodyFindingsQuery(pet?.id, {
        view: activeView,
        type: normalizedType,
        status: normalizedStatus,
        from: fromDate || undefined,
        to: toDate || undefined,
    });

    const { data: petRecords = [] } = useGetMedicalRecordsByUserId(user!, {
        petId: pet?.id,
        startDate: undefined,
        endDate: undefined,
    });

    if (!pet) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
                <PawPrint className="size-12 text-muted-foreground/30 mb-3" />
                <h3 className="text-base font-semibold">Selecciona una mascota</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-1">
                    Elige una mascota en el selector superior para visualizar su mapa corporal y sus hallazgos clínicos.
                </p>
            </div>
        );
    }

    const mapFindings = bodyMap?.findings ?? findings ?? [];
    const viewMapFindings = mapFindings.filter((f) => f.view === activeView);
    const hasExtraFilters = Boolean(typeFilter !== "all" || fromDate || toDate);
    const listFindings =
        findings && (findings.length > 0 || hasExtraFilters)
            ? findings
            : viewMapFindings;
    const activeTemplate = bodyMap?.templates?.[activeView] ?? bodyMap?.template;

    return (
        <div className="space-y-6">
            <CreateBodyFindingDialog
                open={Boolean(createCoords)}
                onOpenChange={(open) => {
                    if (!open) setCreateCoords(null);
                }}
                petId={pet.id}
                view={activeView}
                coords={createCoords}
                medicalRecords={petRecords}
            />

            <BodyFindingDetailDialog
                findingId={selectedFindingId}
                petId={pet.id}
                medicalRecords={petRecords}
                isVeterinary={isVeterinary}
                onOpenChange={(open) => {
                    if (!open) setSelectedFindingId(null);
                }}
            />

            {/* View Switcher & Filters */}
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <ScanEye className="size-5 text-primary" />
                        <div>
                            <h3 className="text-base font-semibold">Mapa Corporal — {pet.name}</h3>
                            <p className="text-xs text-muted-foreground">
                                Visualiza y registra lesiones, masas, heridas o zonas de dolor por vista anatómica.
                            </p>
                        </div>
                    </div>

                    {isVeterinary && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setCreateCoords({ x: 0.5, y: 0.5 })}
                            className="gap-1.5"
                        >
                            <Plus className="size-4" />
                            Nuevo hallazgo
                        </Button>
                    )}
                </div>

                {/* Anatomical View Selector */}
                <div className="flex flex-wrap gap-2">
                    {BODY_MAP_VIEW_OPTIONS.map((opt) => (
                        <Button
                            key={opt.value}
                            type="button"
                            size="sm"
                            variant={activeView === opt.value ? "default" : "outline"}
                            onClick={() => setActiveView(opt.value)}
                            className="text-xs"
                        >
                            {opt.label}
                        </Button>
                    ))}
                </div>

                {/* Query Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-border/60">
                    <Select value={statusFilter} onValueChange={(val) => val && setStatusFilter(val)}>
                        <SelectTrigger className="h-9 text-xs">
                            <SelectValue>
                                {statusFilter === "all"
                                    ? "Todos los estados"
                                    : BODY_FINDING_STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los estados</SelectItem>
                            {BODY_FINDING_STATUS_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={typeFilter} onValueChange={(val) => val && setTypeFilter(val)}>
                        <SelectTrigger className="h-9 text-xs">
                            <SelectValue>
                                {typeFilter === "all"
                                    ? "Todos los tipos"
                                    : BODY_FINDING_TYPE_OPTIONS.find((opt) => opt.value === typeFilter)?.label}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los tipos</SelectItem>
                            {BODY_FINDING_TYPE_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        aria-label="Desde"
                        className="h-9 text-xs"
                    />

                    <Input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        aria-label="Hasta"
                        className="h-9 text-xs"
                    />
                </div>
            </div>

            {/* Interactive Canvas + Findings List */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 rounded-xl border border-border bg-card p-4">
                    {isLoadingMap ? (
                        <div className="py-16 flex justify-center">
                            <Loading />
                        </div>
                    ) : (
                        <BodyMapCanvas
                            view={activeView}
                            template={activeTemplate}
                            findings={mapFindings}
                            selectedFindingId={selectedFindingId ?? undefined}
                            isVeterinary={isVeterinary}
                            onSelectPoint={(coords) => setCreateCoords(coords)}
                            onSelectFinding={(finding) => setSelectedFindingId(finding.id)}
                        />
                    )}
                </div>

                <div className="lg:col-span-2 rounded-xl border border-border bg-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">
                            Hallazgos ({listFindings.length})
                        </h4>
                        <span className="text-xs text-muted-foreground">
                            {getBodyMapViewLabel(activeView)}
                        </span>
                    </div>

                    {isLoadingFindings ? (
                        <div className="py-10 flex justify-center">
                            <Loading />
                        </div>
                    ) : listFindings.length === 0 ? (
                        <div className="py-10 text-center text-xs text-muted-foreground border border-dashed rounded-lg p-4">
                            No hay hallazgos registrados para esta vista y filtros.
                        </div>
                    ) : (
                        <ScrollArea className={"h-[320px]"}>
                            <div className="space-y-2 pr-1">
                                {listFindings.map((finding, idx) => {
                                    const statusMeta = getBodyFindingStatusMeta(finding.status);
                                    const heading = finding.zone
                                        ? `${getBodyFindingTypeLabel(finding.type)} — ${finding.zone}`
                                        : getBodyFindingTypeLabel(finding.type);

                                    return (
                                        <button
                                            key={finding.id}
                                            type="button"
                                            onClick={() => setSelectedFindingId(finding.id)}
                                            className="w-full text-left rounded-lg border border-border p-3 hover:bg-muted/40 transition-colors cursor-pointer space-y-1.5"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="text-sm font-semibold leading-snug">
                                                    {idx + 1}. {heading}
                                                </span>
                                                <Badge variant="outline" className={`text-[10px] shrink-0 ${statusMeta.badgeClass}`}>
                                                    {statusMeta.label}
                                                </Badge>
                                            </div>
                                            {finding.description && (
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {finding.description}
                                                </p>
                                            )}
                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                {finding.sizeCm && <span>{finding.sizeCm} cm</span>}
                                                <span>{new Date(finding.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    )}
                </div>
            </div>
        </div>
    );
};
