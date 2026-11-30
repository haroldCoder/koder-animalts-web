import {
    CreateBodyFindingDto,
    CreateBodyFindingFollowUpDto,
    GetPetBodyMapQueryDto,
    ListPetBodyFindingsQueryDto,
    UpdateBodyFindingDto,
    UploadBodyFindingPhotoDto,
} from "../dtos";
import {
    BodyFindingEntity,
    BodyFindingFollowUpEntity,
    BodyFindingPhotoEntity,
    BodyMapEntity,
} from "../entities";

export interface IBodyMapRepository {
    getPetBodyMap(petId: string, params?: GetPetBodyMapQueryDto): Promise<BodyMapEntity>;
    createBodyFinding(petId: string, dto: CreateBodyFindingDto): Promise<BodyFindingEntity>;
    getPetBodyFindings(petId: string, params?: ListPetBodyFindingsQueryDto): Promise<BodyFindingEntity[]>;
    getBodyFindingById(id: string): Promise<BodyFindingEntity>;
    updateBodyFinding(id: string, dto: UpdateBodyFindingDto): Promise<BodyFindingEntity>;
    createFollowUp(findingId: string, dto: CreateBodyFindingFollowUpDto): Promise<BodyFindingFollowUpEntity>;
    uploadPhoto(findingId: string, dto: UploadBodyFindingPhotoDto): Promise<BodyFindingPhotoEntity>;
    deletePhoto(findingId: string, photoId: string): Promise<void>;
    getMedicalRecordBodyFindings(medicalRecordId: string): Promise<BodyFindingEntity[]>;
}
