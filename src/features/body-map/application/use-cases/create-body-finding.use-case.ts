import { CreateBodyFindingDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class CreateBodyFindingUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(petId: string, dto: CreateBodyFindingDto) {
        return this.repository.createBodyFinding(petId, dto);
    }
}
