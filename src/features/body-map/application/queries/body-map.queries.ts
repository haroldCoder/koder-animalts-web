import { useQuery } from "@tanstack/react-query";
import { GetPetBodyMapQueryDto, ListPetBodyFindingsQueryDto } from "../../domain/dtos";
import { HttpBodyMapRepository } from "../../infrastructure/http";
import {
    GetBodyFindingByIdUseCase,
    GetMedicalRecordBodyFindingsUseCase,
    GetPetBodyFindingsUseCase,
    GetPetBodyMapUseCase,
} from "../use-cases";

const repository = new HttpBodyMapRepository();
const getPetBodyMapUseCase = new GetPetBodyMapUseCase(repository);
const getPetBodyFindingsUseCase = new GetPetBodyFindingsUseCase(repository);
const getBodyFindingByIdUseCase = new GetBodyFindingByIdUseCase(repository);
const getMedicalRecordBodyFindingsUseCase = new GetMedicalRecordBodyFindingsUseCase(repository);

export const bodyMapQueryKeys = {
    all: ["body-map"] as const,
    petMap: (petId: string, params?: GetPetBodyMapQueryDto) => ["body-map", "pet", petId, params] as const,
    petFindings: (petId: string, params?: ListPetBodyFindingsQueryDto) =>
        ["body-findings", "pet", petId, params] as const,
    findingDetail: (id: string) => ["body-findings", "detail", id] as const,
    medicalRecordFindings: (medicalRecordId: string) =>
        ["body-findings", "medical-record", medicalRecordId] as const,
};

export const useGetPetBodyMapQuery = (petId?: string, params?: GetPetBodyMapQueryDto) => {
    return useQuery({
        queryKey: bodyMapQueryKeys.petMap(petId ?? "", params),
        queryFn: () => getPetBodyMapUseCase.execute(petId!, params),
        enabled: !!petId,
        staleTime: 1000 * 60 * 2,
    });
};

export const useGetPetBodyFindingsQuery = (
    petId?: string,
    params?: ListPetBodyFindingsQueryDto
) => {
    return useQuery({
        queryKey: bodyMapQueryKeys.petFindings(petId ?? "", params),
        queryFn: () => getPetBodyFindingsUseCase.execute(petId!, params),
        enabled: !!petId,
        staleTime: 1000 * 60 * 2,
    });
};

export const useGetBodyFindingByIdQuery = (findingId?: string) => {
    return useQuery({
        queryKey: bodyMapQueryKeys.findingDetail(findingId ?? ""),
        queryFn: () => getBodyFindingByIdUseCase.execute(findingId!),
        enabled: !!findingId,
    });
};

export const useGetMedicalRecordBodyFindingsQuery = (
    medicalRecordId?: string,
    enabled = true
) => {
    return useQuery({
        queryKey: bodyMapQueryKeys.medicalRecordFindings(medicalRecordId ?? ""),
        queryFn: () => getMedicalRecordBodyFindingsUseCase.execute(medicalRecordId!),
        enabled: !!medicalRecordId && enabled,
        staleTime: 1000 * 60 * 2,
    });
};
