import { IBodyMapRepository } from "../../domain/repositories";

export class DeleteBodyFindingPhotoUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(findingId: string, photoId: string) {
        return this.repository.deletePhoto(findingId, photoId);
    }
}
