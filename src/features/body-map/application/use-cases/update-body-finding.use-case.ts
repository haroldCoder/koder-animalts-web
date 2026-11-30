import { UpdateBodyFindingDto } from "../../domain/dtos";
import { IBodyMapRepository } from "../../domain/repositories";

export class UpdateBodyFindingUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(id: string, dto: UpdateBodyFindingDto) {
        return this.repository.updateBodyFinding(id, dto);
    }
}
