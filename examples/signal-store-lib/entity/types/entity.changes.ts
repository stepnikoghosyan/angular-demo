export type TEmsEntityChanges<Entity> = Partial<Entity> | ((entity: Entity) => Partial<Entity>);
