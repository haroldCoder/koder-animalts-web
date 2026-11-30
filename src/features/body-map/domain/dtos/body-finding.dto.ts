import {
    BodyFindingSeverity,
    BodyFindingStatus,
    BodyFindingType,
    BodyView,
} from "../enums";

export interface GetPetBodyMapQueryDto {
    view?: BodyView;
    status?: BodyFindingStatus;
}

export interface ListPetBodyFindingsQueryDto {
    view?: BodyView;
    type?: BodyFindingType;
    status?: BodyFindingStatus;
    from?: string;
    to?: string;
}

export interface CreateBodyFindingDto {
    medicalRecordId: string;
    view: BodyView;
    x: number;
    y: number;
    zone?: string | null;
    type: BodyFindingType;
    description?: string | null;
    severity?: BodyFindingSeverity | null;
    sizeCm?: number | null;
    ownerReadable?: boolean;
    vaccinationId?: string | null;
    originFindingId?: string | null;
}

export interface UpdateBodyFindingDto {
    x?: number;
    y?: number;
    zone?: string | null;
    type?: BodyFindingType;
    description?: string | null;
    severity?: BodyFindingSeverity | null;
    sizeCm?: number | null;
    status?: BodyFindingStatus;
    ownerReadable?: boolean;
}

export interface CreateBodyFindingFollowUpDto {
    medicalRecordId: string;
    sizeCm?: number | null;
    description?: string | null;
    severity?: BodyFindingSeverity | null;
    status?: BodyFindingStatus;
    ownerReadable?: boolean;
}

export interface UploadBodyFindingPhotoDto {
    file: File;
    caption?: string;
}
