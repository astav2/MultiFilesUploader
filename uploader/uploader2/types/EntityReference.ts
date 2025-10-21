/**
 * Entity reference for Dynamics 365 records
 */
export class EntityReference {
  constructor(
    public typeName: string,
    public id: string
  ) {}
}
