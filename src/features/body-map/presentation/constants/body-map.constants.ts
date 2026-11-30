import {
    BodyFindingSeverity,
    BodyFindingStatus,
    BodyFindingType,
    BodyView,
} from "../../domain/enums";

export const BODY_MAP_VIEW_OPTIONS: { value: BodyView; label: string; shortLabel: string }[] = [
    { value: BodyView.LATERAL_RIGHT, label: "Lateral Derecha", shortLabel: "Lat. Der." },
    { value: BodyView.LATERAL_LEFT, label: "Lateral Izquierda", shortLabel: "Lat. Izq." },
    { value: BodyView.DORSAL, label: "Vista Dorsal", shortLabel: "Dorsal" },
];

export const BODY_FINDING_TYPE_OPTIONS: { value: BodyFindingType; label: string }[] = [
    { value: BodyFindingType.WOUND, label: "Herida / Laceración" },
    { value: BodyFindingType.LESION, label: "Lesión" },
    { value: BodyFindingType.MASS, label: "Masa / Nódulo" },
    { value: BodyFindingType.INFLAMMATION, label: "Inflamación" },
    { value: BodyFindingType.RASH, label: "Erupción / Dermatitis" },
    { value: BodyFindingType.SCAR, label: "Cicatriz" },
    { value: BodyFindingType.PAIN, label: "Dolor localizado" },
    { value: BodyFindingType.VACCINE_SITE, label: "Sitio de vacunación" },
    { value: BodyFindingType.OTHER, label: "Otro" },
];

export const BODY_FINDING_STATUS_OPTIONS: {
    value: BodyFindingStatus;
    label: string;
    badgeClass: string;
    pinClass: string;
}[] = [
    {
        value: BodyFindingStatus.ACTIVE,
        label: "Activo",
        badgeClass: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
        pinClass: "bg-red-500 border-white text-white",
    },
    {
        value: BodyFindingStatus.FOLLOW_UP,
        label: "En seguimiento",
        badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
        pinClass: "bg-amber-500 border-white text-white",
    },
    {
        value: BodyFindingStatus.RESOLVED,
        label: "Resuelto",
        badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
        pinClass: "bg-emerald-500 border-white text-white",
    },
];

export const BODY_FINDING_SEVERITY_OPTIONS: { value: BodyFindingSeverity; label: string }[] = [
    { value: BodyFindingSeverity.MILD, label: "Leve" },
    { value: BodyFindingSeverity.MODERATE, label: "Moderada" },
    { value: BodyFindingSeverity.SEVERE, label: "Severa" },
];

export const getBodyMapViewLabel = (view?: string) =>
    BODY_MAP_VIEW_OPTIONS.find((opt) => opt.value === view)?.label ?? view ?? "Vista";

export const getBodyFindingTypeLabel = (type?: string) =>
    BODY_FINDING_TYPE_OPTIONS.find((opt) => opt.value === type)?.label ?? type ?? "Hallazgo";

export const getBodyFindingStatusMeta = (status?: string) =>
    BODY_FINDING_STATUS_OPTIONS.find((opt) => opt.value === status) ?? {
        value: BodyFindingStatus.ACTIVE,
        label: status ?? "Activo",
        badgeClass: "bg-slate-500/10 text-slate-600 border-slate-500/30",
        pinClass: "bg-slate-600 border-white text-white",
    };

export const getBodyFindingSeverityLabel = (severity?: string | null) =>
    BODY_FINDING_SEVERITY_OPTIONS.find((opt) => opt.value === severity)?.label ?? severity ?? "—";
