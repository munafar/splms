export abstract class BaseEntity {
  constructor(
    public readonly id: string,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  equals(other: BaseEntity): boolean {
    return this.id === other.id;
  }
}