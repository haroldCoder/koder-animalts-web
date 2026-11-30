import { apiClient } from "@/common";
import {
    CreateBodyFindingDto,
    CreateBodyFindingFollowUpDto,
    GetPetBodyMapQueryDto,
    ListPetBodyFindingsQueryDto,
    UpdateBodyFindingDto,
    UploadBodyFindingPhotoDto,
} from "../../domain/dtos";
import {
    BodyFindingEntity,
    BodyFindingFollowUpEntity,
    BodyFindingPhotoEntity,
    BodyMapEntity,
} from "../../domain/entities";
import { IBodyMapRepository } from "../../domain/repositories";
import {
    ApiWrappedResponse,
    RawBodyFinding,
    RawBodyFindingFollowUp,
    RawBodyFindingPhoto,
    RawBodyMapData,
} from "../dtos";
import { BodyMapMapper } from "../mappers";

const compactParams = (params?: Record<string, string | undefined>): Record<string, string> | undefined => {
    if (!params) return undefined;
    const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== "");
    if (entries.length === 0) return undefined;
    return Object.fromEntries(entries) as Record<string, string>;
};

export class HttpBodyMapRepository implements IBodyMapRepository {
    async getPetBodyMap(petId: string, params?: GetPetBodyMapQueryDto): Promise<BodyMapEntity> {
        const response = await apiClient.get<
            ApiWrappedResponse<RawBodyMapData | RawBodyFinding[]> | RawBodyMapData | RawBodyFinding[]
        >(`/pets/${petId}/body-map`, {
            params: compactParams(params ? { view: params.view, status: params.status } : undefined),
        });
        return BodyMapMapper.bodyMapToDomain(petId, response);
    }

    async createBodyFinding(petId: string, dto: CreateBodyFindingDto): Promise<BodyFindingEntity> {
        const response = await apiClient.post<ApiWrappedResponse<RawBodyFinding> | RawBodyFinding>(
            `/pets/${petId}/body-findings`,
            { body: dto }
        );
        return BodyMapMapper.findingToDomain(response);
    }

    async getPetBodyFindings(
        petId: string,
        params?: ListPetBodyFindingsQueryDto
    ): Promise<BodyFindingEntity[]> {
        const response = await apiClient.get<ApiWrappedResponse<RawBodyFinding[]> | RawBodyFinding[]>(
            `/pets/${petId}/body-findings`,
            {
                params: compactParams(
                    params
                        ? {
                              view: params.view,
                              type: params.type,
                              status: params.status,
                              from: params.from,
                              to: params.to,
                          }
                        : undefined
                ),
            }
        );
        return BodyMapMapper.findingsListToDomain(response);
    }

    async getBodyFindingById(id: string): Promise<BodyFindingEntity> {
        const response = await apiClient.get<ApiWrappedResponse<RawBodyFinding> | RawBodyFinding>(
            `/body-findings/${id}`
        );
        return BodyMapMapper.findingToDomain(response);
    }

    async updateBodyFinding(id: string, dto: UpdateBodyFindingDto): Promise<BodyFindingEntity> {
        const response = await apiClient.patch<ApiWrappedResponse<RawBodyFinding> | RawBodyFinding>(
            `/body-findings/${id}`,
            { body: dto }
        );
        return BodyMapMapper.findingToDomain(response);
    }

    async createFollowUp(
        findingId: string,
        dto: CreateBodyFindingFollowUpDto
    ): Promise<BodyFindingFollowUpEntity> {
        const response = await apiClient.post<
            ApiWrappedResponse<RawBodyFindingFollowUp> | RawBodyFindingFollowUp
        >(`/body-findings/${findingId}/follow-ups`, { body: dto });
        return BodyMapMapper.followUpToDomain(response);
    }

    async uploadPhoto(
        findingId: string,
        dto: UploadBodyFindingPhotoDto
    ): Promise<BodyFindingPhotoEntity> {
        const formData = new FormData();
        formData.append("file", dto.file);
        if (dto.caption) {
            formData.append("caption", dto.caption);
        }

        const response = await apiClient.post<
            ApiWrappedResponse<RawBodyFindingPhoto> | RawBodyFindingPhoto
        >(`/body-findings/${findingId}/photos`, { body: formData });
        return BodyMapMapper.photoToDomain(response);
    }

    async deletePhoto(findingId: string, photoId: string): Promise<void> {
        await apiClient.delete<void>(`/body-findings/${findingId}/photos/${photoId}`);
    }

    async getMedicalRecordBodyFindings(medicalRecordId: string): Promise<BodyFindingEntity[]> {
        const response = await apiClient.get<ApiWrappedResponse<RawBodyFinding[]> | RawBodyFinding[]>(
            `/medical-records/${medicalRecordId}/body-findings`
        );
        return BodyMapMapper.findingsListToDomain(response);
    }
}
