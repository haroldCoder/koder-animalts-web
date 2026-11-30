import { GetPetBodyMapQueryDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class GetPetBodyMapUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(petId: string, params?: GetPetBodyMapQueryDto) {
        return this.repository.getPetBodyMap(petId, params);
    }
}
