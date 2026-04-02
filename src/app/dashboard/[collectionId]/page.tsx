import CollectionExplorer from "@/components/CollectionExplorer";

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ collectionId: string }>;
}) {
  const { collectionId } = await params;
  return <CollectionExplorer collectionId={collectionId} />;
}
