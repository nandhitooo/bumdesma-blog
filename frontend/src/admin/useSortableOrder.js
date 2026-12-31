import { useRef, useState } from "react";
import { adminApi } from "./api";
import { moveItem, moveItemByOffset } from "./sortOrder";

function useSortableOrder({
  items,
  setItems,
  endpoint,
  setError,
  setRefreshKey,
  toast,
}) {
  const draggedId = useRef(null);
  const [saving, setSaving] = useState(false);

  const saveOrder = async (reorderedItems) => {
    const orderedItems = reorderedItems.map((item, sortOrder) => ({
      ...item,
      sortOrder,
    }));
    const currentOrder = new Map(
      items.map((item) => [item.id, Number(item.sortOrder)]),
    );
    const changedItems = orderedItems.filter(
      (item) => currentOrder.get(item.id) !== item.sortOrder,
    );

    setItems(orderedItems);
    if (!changedItems.length) return;

    setSaving(true);
    setError("");
    try {
      const results = await Promise.allSettled(
        changedItems.map((item) =>
          adminApi(`${endpoint}/${item.id}`, {
            method: "PUT",
            body: JSON.stringify({ sortOrder: item.sortOrder }),
          }),
        ),
      );
      const failedRequest = results.find(
        (result) => result.status === "rejected",
      );
      if (failedRequest) throw failedRequest.reason;

      toast.show("Urutan berhasil diperbarui.");
    } catch (requestError) {
      setError(requestError.message);
      toast.show(requestError.message, "error");
      setRefreshKey((key) => key + 1);
    } finally {
      setSaving(false);
    }
  };

  const handleDragStart = (event, itemId) => {
    if (saving) {
      event.preventDefault();
      return;
    }
    draggedId.current = itemId;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(itemId));
  };

  const handleDragEnd = () => {
    draggedId.current = null;
  };

  const handleDragOver = (event) => {
    if (draggedId.current === null || saving) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (event, targetId) => {
    event.preventDefault();
    if (draggedId.current === null || saving) return;

    const sourceId = draggedId.current;
    draggedId.current = null;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    const afterTarget = event.clientY > top + height / 2;
    const reorderedItems = moveItem(items, sourceId, targetId, afterTarget);

    if (reorderedItems !== items) void saveOrder(reorderedItems);
  };

  const handleKeyDown = (event, itemId) => {
    const offset =
      event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!offset) return;

    event.preventDefault();
    if (saving) return;

    const reorderedItems = moveItemByOffset(items, itemId, offset);
    if (reorderedItems !== items) void saveOrder(reorderedItems);
  };

  return {
    saving,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
    handleKeyDown,
  };
}

export default useSortableOrder;
