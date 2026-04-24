export abstract class BaseEntity {
    constructor(
        public readonly Id: string,
        public readonly CreatedAt: Date,
        public UpdatedAt: Date,
    ) {}

    equals(other: BaseEntity): boolean {
        return this.Id === other.Id;
    }
}
