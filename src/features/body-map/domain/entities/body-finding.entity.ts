import {
    BodyFindingSeverity,
    BodyFindingStatus,
    BodyFindingType,
    BodyView,
} from "../enums";

export interface BodyFindingPhotoEntity {
    id: string;
    url: string;
    caption?: string;
    createdAt?: string | Date;
}

export interface BodyFindingFollowUpEntity {
    id: string;
    medicalRecordId?: string;
    description?: string | null;
    sizeCm?: number | null;
    severity?: BodyFindingSeverity | string | null;
    status?: BodyFindingStatus | string;
    ownerReadable?: boolean;
    veterinarianName?: string;
    createdAt: string | Date;
}

export interface BodyFindingEntity {
    id: string;
    petId: string;
    medicalRecordId: string;
    view: BodyView | string;
    zone?: string | null;
    x: number;
    y: number;
    type: BodyFindingType | string;
    status: BodyFindingStatus | string;
    severity?: BodyFindingSeverity | string | null;
    sizeCm?: number | null;
    description?: string | null;
    ownerReadable: boolean;
    vaccinationId?: string | null;
    originFindingId?: string | null;
    resolvedAt?: string | Date | null;
    veterinarianName?: string;
    photos: BodyFindingPhotoEntity[];
    followUps: BodyFindingFollowUpEntity[];
    createdAt: string | Date;
    updatedAt?: string | Date;
}

export interface BodyMapTemplateEntity {
    id: string | null;
    view: string;
    mirrored: boolean;
    svgUrl: string;
}

export interface BodyMapPetSummaryEntity {
    id: string;
    name: string;
    species: string;
}

export interface BodyMapEntity {
    petId: string;
    pet?: BodyMapPetSummaryEntity;
    view?: BodyView | string;
    template?: BodyMapTemplateEntity;
    templates?: Record<string, BodyMapTemplateEntity>;
    findings: BodyFindingEntity[];
}
