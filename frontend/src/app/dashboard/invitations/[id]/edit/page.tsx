import { EditorWorkspace } from '@/features/editor/EditorWorkspace';

export default async function EditInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorWorkspace invitationId={id} />;
}
