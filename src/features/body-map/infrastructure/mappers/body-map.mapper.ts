import {
    BodyFindingEntity,
    BodyFindingFollowUpEntity,
    BodyFindingPhotoEntity,
    BodyMapEntity,
    BodyMapTemplateEntity,
} from "../../domain/entities";
import { BodyFindingStatus } from "../../domain/enums";
import {
    ApiWrappedResponse,
    RawBodyFinding,
    RawBodyFindingFollowUp,
    RawBodyFindingPhoto,
    RawBodyMapData,
    RawBodyMapTemplate,
} from "../dtos";

const unwrap = <T>(payload: ApiWrappedResponse<T> | T): T => {
    if (payload && typeof payload === "object" && "data" in payload) {
        return (payload as ApiWrappedResponse<T>).data;
    }
    return payload as T;
};

const resolveVetName = (
    explicitName?: string | null,
    vet?: { name?: string; firstName?: string; lastName?: string } | null
): string | undefined => {
    if (explicitName) return explicitName;
    if (vet?.name) return vet.name;
    if (vet?.firstName || vet?.lastName) {
        return [vet.firstName, vet.lastName].filter(Boolean).join(" ");
    }
    return undefined;
};

const toOptionalNumber = (value?: number | string | null): number | null | undefined => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
};

const mapTemplate = (raw?: RawBodyMapTemplate | null): BodyMapTemplateEntity | undefined => {
    if (!raw || !raw.svgUrl) return undefined;
    return {
        id: raw.id ?? null,
        view: raw.view,
        mirrored: Boolean(raw.mirrored),
        svgUrl: raw.svgUrl,
    };
};

export class BodyMapMapper {
    static photoToDomain(
        raw: ApiWrappedResponse<RawBodyFindingPhoto> | RawBodyFindingPhoto
    ): BodyFindingPhotoEntity {
        const data = unwrap(raw);
        return {
            id: data.id ?? data._id ?? "",
            url: data.url,
            caption: data.caption ?? undefined,
            createdAt: data.createdAt,
        };
    }

    static followUpToDomain(
        raw: ApiWrappedResponse<RawBodyFindingFollowUp> | RawBodyFindingFollowUp
    ): BodyFindingFollowUpEntity {
        const data = unwrap(raw);
        return {
            id: data.id ?? data._id ?? "",
            medicalRecordId: data.medicalRecordId ?? undefined,
            description: data.description ?? data.notes ?? null,
            sizeCm: toOptionalNumber(data.sizeCm),
            severity: data.severity ?? null,
            status: data.status ?? BodyFindingStatus.FOLLOW_UP,
            ownerReadable: data.ownerReadable ?? undefined,
            veterinarianName: resolveVetName(data.veterinarianName, data.veterinarian),
            createdAt: data.createdAt,
        };
    }

    static findingToDomain(
        raw:
            | ApiWrappedResponse<RawBodyFinding | { finding: RawBodyFinding; photos?: RawBodyFindingPhoto[]; followUps?: RawBodyFindingFollowUp[] }>
            | RawBodyFinding
            | { finding: RawBodyFinding; photos?: RawBodyFindingPhoto[]; followUps?: RawBodyFindingFollowUp[] }
    ): BodyFindingEntity {
        const unwrapped = unwrap(raw);
        const data: RawBodyFinding =
            unwrapped && typeof unwrapped === "object" && "finding" in unwrapped && unwrapped.finding
                ? {
                      ...unwrapped.finding,
                      photos: unwrapped.finding.photos ?? unwrapped.photos,
                      followUps: unwrapped.finding.followUps ?? unwrapped.followUps,
                  }
                : (unwrapped as RawBodyFinding);

        return {
            id: data.id ?? data._id ?? "",
            petId: data.petId,
            medicalRecordId: data.medicalRecordId,
            view: data.view,
            zone: data.zone ?? null,
            x: Number(data.x ?? 0),
            y: Number(data.y ?? 0),
            type: data.type,
            status: data.status ?? BodyFindingStatus.ACTIVE,
            severity: data.severity ?? null,
            sizeCm: toOptionalNumber(data.sizeCm),
            description: data.description ?? null,
            ownerReadable: data.ownerReadable ?? true,
            vaccinationId: data.vaccinationId ?? null,
            originFindingId: data.originFindingId ?? null,
            resolvedAt: data.resolvedAt ?? null,
            veterinarianName: resolveVetName(data.veterinarianName, data.veterinarian),
            photos: Array.isArray(data.photos)
                ? data.photos.map((p) => BodyMapMapper.photoToDomain(p))
                : [],
            followUps: Array.isArray(data.followUps)
                ? data.followUps.map((f) => BodyMapMapper.followUpToDomain(f))
                : [],
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
        };
    }

    static findingsListToDomain(
        raw:
            | ApiWrappedResponse<
                  | RawBodyFinding[]
                  | {
                        findings?: RawBodyFinding[];
                        items?: RawBodyFinding[];
                        data?: RawBodyFinding[];
                        results?: RawBodyFinding[];
                        rows?: RawBodyFinding[];
                    }
              >
            | RawBodyFinding[]
            | {
                  findings?: RawBodyFinding[];
                  items?: RawBodyFinding[];
                  data?: RawBodyFinding[];
                  results?: RawBodyFinding[];
                  rows?: RawBodyFinding[];
              }
    ): BodyFindingEntity[] {
        const data = unwrap(raw);
        const list = Array.isArray(data)
            ? data
            : data && typeof data === "object"
              ? (data.findings ?? data.items ?? data.data ?? data.results ?? data.rows ?? [])
              : [];
        if (!Array.isArray(list)) return [];
        return list.map((item) => BodyMapMapper.findingToDomain(item));
    }

    static bodyMapToDomain(
        petId: string,
        raw: ApiWrappedResponse<RawBodyMapData | RawBodyFinding[]> | RawBodyMapData | RawBodyFinding[]
    ): BodyMapEntity {
        const data = unwrap(raw);
        if (Array.isArray(data)) {
            return {
                petId,
                findings: data.map((item) => BodyMapMapper.findingToDomain(item)),
            };
        }

        const templates: Record<string, BodyMapTemplateEntity> | undefined = data?.templates
            ? Object.entries(data.templates).reduce<Record<string, BodyMapTemplateEntity>>(
                  (acc, [key, tpl]) => {
                      const mapped = mapTemplate(tpl);
                      if (mapped) acc[key] = mapped;
                      return acc;
                  },
                  {}
              )
            : undefined;

        return {
            petId: data?.pet?.id || data?.petId || petId,
            pet: data?.pet,
            view: data?.view,
            template: mapTemplate(data?.template),
            templates,
            findings: Array.isArray(data?.findings)
                ? data.findings.map((item) => BodyMapMapper.findingToDomain(item))
                : [],
        };
    }
}
