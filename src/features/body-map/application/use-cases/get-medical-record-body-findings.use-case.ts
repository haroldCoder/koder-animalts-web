import { IBodyMapRepository } from "../../domain/repositories";

export class GetMedicalRecordBodyFindingsUseCase {
    constructor(private readonly repository: IBodyMapRepository) {}

    execute(medicalRecordId: string) {
        return this.repository.getMedicalRecordBodyFindings(medicalRecordId);
    }
}
