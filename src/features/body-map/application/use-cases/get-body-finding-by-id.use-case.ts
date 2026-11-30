import { IBodyMapRepository } from "../../domain/repositories";

export class GetBodyFindingByIdUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(id: string) {
        return this.repository.getBodyFindingById(id);
    }
}
