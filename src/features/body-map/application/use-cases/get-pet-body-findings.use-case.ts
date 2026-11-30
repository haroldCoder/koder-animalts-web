import { ListPetBodyFindingsQueryDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class GetPetBodyFindingsUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(petId: string, params?: ListPetBodyFindingsQueryDto) {
        return this.repository.getPetBodyFindings(petId, params);
    }
}
