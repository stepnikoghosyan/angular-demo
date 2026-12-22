function getEntityStateKeys(config?: { collection?: string }): {
  idKey: string;
  entityKey: string;
} {
  const collection = config?.collection;
  const idKey = collection === undefined ? 'id' : `${collection}Id`;
  const entityKey = collection === undefined ? 'entity' : `${collection}Entity`;

  return { idKey, entityKey };
}

export { getEntityStateKeys };
