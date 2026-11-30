import { UploadBodyFindingPhotoDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class UploadBodyFindingPhotoUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(findingId: string, dto: UploadBodyFindingPhotoDto) {
        return this.repository.uploadPhoto(findingId, dto);
    }
}
