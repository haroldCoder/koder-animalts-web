import { CreateBodyFindingFollowUpDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class CreateBodyFindingFollowUpUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(findingId: string, dto: CreateBodyFindingFollowUpDto) {
        return this.repository.createFollowUp(findingId, dto);
    }
}
