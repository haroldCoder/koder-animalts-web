export interface RawBodyFindingPhoto {
    id?: string;
    _id?: string;
    url: string;
    caption?: string | null;
    createdAt?: string | Date;
}

export interface RawBodyFindingFollowUp {
    id?: string;
    _id?: string;
    medicalRecordId?: string | null;
    description?: string | null;
    notes?: string | null;
    sizeCm?: number | string | null;
    severity?: string | null;
    status?: string | null;
    ownerReadable?: boolean | null;
    veterinarianName?: string | null;
    veterinarian?: { name?: string; firstName?: string; lastName?: string } | null;
    createdAt: string | Date;
}

export interface RawBodyFinding {
    id?: string;
    _id?: string;
    petId: string;
    medicalRecordId: string;
    view: string;
    zone?: string | null;
    x: number | string;
    y: number | string;
    type: string;
    status: string;
    severity?: string | null;
    sizeCm?: number | string | null;
    description?: string | null;
    ownerReadable?: boolean | null;
    vaccinationId?: string | null;
    originFindingId?: string | null;
    resolvedAt?: string | Date | null;
    veterinarianName?: string | null;
    veterinarian?: { name?: string; firstName?: string; lastName?: string } | null;
    photos?: RawBodyFindingPhoto[] | null;
    followUps?: RawBodyFindingFollowUp[] | null;
    createdAt: string | Date;
    updatedAt?: string | Date;
}

export interface RawBodyMapTemplate {
    id: string | null;
    view: string;
    mirrored: boolean;
    svgUrl: string;
}

export interface RawBodyMapData {
    petId?: string;
    pet?: {
        id: string;
        name: string;
        species: string;
    };
    view?: string;
    template?: RawBodyMapTemplate | null;
    templates?: Record<string, RawBodyMapTemplate> | null;
    findings?: RawBodyFinding[];
}

export interface ApiWrappedResponse<T> {
    statusCode?: number;
    message?: string;
    data: T;
}
