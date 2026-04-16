import { useEffect, useState } from "react";
import { useExplorerStore } from "@/store/explorerStore";

export function useFirestoreStream(
  collectionId: string,
  streamLimit: number
) {
  const upsertDocument = useExplorerStore((s) => s.upsertDocument);
  const removeDocument = useExplorerStore((s) => s.removeDocument);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!collectionId) return;

    // Dynamically connect SSE based on the current data view length
    const encodedCol = encodeURIComponent(collectionId);
    const evtSource = new EventSource(`/api/documents/${encodedCol}/stream?limit=${streamLimit}`);

    evtSource.onmessage = (event) => {
      try {
        const changes = JSON.parse(event.data);
        changes.forEach((change: any) => {
          if (change.type === "added" || change.type === "modified") {
            upsertDocument(change.id, change.data);
          } else if (change.type === "removed") {
            removeDocument(change.id);
          }
        });
      } catch (err) {
        console.error("Error parsing SSE changes:", err);
      }
    };

    evtSource.addEventListener("connected", (event) => {
      console.log(`SSE Connected: ${collectionId} (limit: ${streamLimit})`);
    });

    evtSource.onerror = (error) => {
      console.warn("SSE Connection lost or errored, attempting reconnect in 5s...");
      evtSource.close(); // Stop native immediate barrage
      setTimeout(() => setRetry(r => r + 1), 5000);
    };

    return () => {
      evtSource.close();
    };
  }, [collectionId, streamLimit, upsertDocument, removeDocument, retry]);
}
