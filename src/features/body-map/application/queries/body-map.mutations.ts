import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    CreateBodyFindingDto,
    CreateBodyFindingFollowUpDto,
    UpdateBodyFindingDto,
    UploadBodyFindingPhotoDto,
} from "../../domain/dtos";
import { HttpBodyMapRepository } from "../../infrastructure/http";
import {
    CreateBodyFindingFollowUpUseCase,
    CreateBodyFindingUseCase,
    DeleteBodyFindingPhotoUseCase,
    UpdateBodyFindingUseCase,
    UploadBodyFindingPhotoUseCase,
} from "../use-cases";

const repository = new HttpBodyMapRepository();
const createBodyFindingUseCase = new CreateBodyFindingUseCase(repository);
const updateBodyFindingUseCase = new UpdateBodyFindingUseCase(repository);
const createFollowUpUseCase = new CreateBodyFindingFollowUpUseCase(repository);
const uploadPhotoUseCase = new UploadBodyFindingPhotoUseCase(repository);
const deletePhotoUseCase = new DeleteBodyFindingPhotoUseCase(repository);

const invalidatePetBodyQueries = (
    queryClient: ReturnType<typeof useQueryClient>,
    petId?: string,
    findingId?: string
) => {
    if (petId) {
        queryClient.invalidateQueries({ queryKey: ["body-map", "pet", petId] });
        queryClient.invalidateQueries({ queryKey: ["body-findings", "pet", petId] });
    } else {
        queryClient.invalidateQueries({ queryKey: ["body-map"] });
        queryClient.invalidateQueries({ queryKey: ["body-findings"] });
    }
    if (findingId) {
        queryClient.invalidateQueries({ queryKey: ["body-findings", "detail", findingId] });
    }
    queryClient.invalidateQueries({ queryKey: ["body-findings", "medical-record"] });
};

export const useCreateBodyFindingMutation = (petId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (dto: CreateBodyFindingDto) => {
            if (!petId) throw new Error("El ID de la mascota es requerido");
            return createBodyFindingUseCase.execute(petId, dto);
        },
        onSuccess: () => {
            invalidatePetBodyQueries(queryClient, petId);
        },
    });
};

export const useUpdateBodyFindingMutation = (petId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, dto }: { id: string; dto: UpdateBodyFindingDto }) =>
            updateBodyFindingUseCase.execute(id, dto),
        onSuccess: (_data, variables) => {
            invalidatePetBodyQueries(queryClient, petId, variables.id);
        },
    });
};

export const useCreateBodyFindingFollowUpMutation = (petId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ findingId, dto }: { findingId: string; dto: CreateBodyFindingFollowUpDto }) =>
            createFollowUpUseCase.execute(findingId, dto),
        onSuccess: (_data, variables) => {
            invalidatePetBodyQueries(queryClient, petId, variables.findingId);
        },
    });
};

export const useUploadBodyFindingPhotoMutation = (petId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ findingId, dto }: { findingId: string; dto: UploadBodyFindingPhotoDto }) =>
            uploadPhotoUseCase.execute(findingId, dto),
        onSuccess: (_data, variables) => {
            invalidatePetBodyQueries(queryClient, petId, variables.findingId);
        },
    });
};

export const useDeleteBodyFindingPhotoMutation = (petId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ findingId, photoId }: { findingId: string; photoId: string }) =>
            deletePhotoUseCase.execute(findingId, photoId),
        onSuccess: (_data, variables) => {
            invalidatePetBodyQueries(queryClient, petId, variables.findingId);
        },
    });
};
