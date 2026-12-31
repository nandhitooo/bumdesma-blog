function moveToIndex(items, sourceIndex, destinationIndex) {
  if (
    sourceIndex < 0 ||
    destinationIndex < 0 ||
    destinationIndex >= items.length ||
    sourceIndex === destinationIndex
  ) {
    return items;
  }

  const nextItems = [...items];
  const [movedItem] = nextItems.splice(sourceIndex, 1);
  nextItems.splice(destinationIndex, 0, movedItem);
  return nextItems;
}

export function moveItem(items, sourceId, targetId, afterTarget) {
  const sourceIndex = items.findIndex((item) => item.id === sourceId);
  const targetIndex = items.findIndex((item) => item.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0 || sourceId === targetId) {
    return items;
  }

  const insertionIndex = targetIndex + Number(afterTarget);
  const destinationIndex =
    insertionIndex > sourceIndex ? insertionIndex - 1 : insertionIndex;
  return moveToIndex(items, sourceIndex, destinationIndex);
}

export function moveItemByOffset(items, itemId, offset) {
  const sourceIndex = items.findIndex((item) => item.id === itemId);
  if (sourceIndex < 0) return items;

  const destinationIndex = Math.max(
    0,
    Math.min(items.length - 1, sourceIndex + offset),
  );
  return moveToIndex(items, sourceIndex, destinationIndex);
}
