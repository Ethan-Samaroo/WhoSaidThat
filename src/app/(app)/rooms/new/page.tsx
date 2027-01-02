import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "@/components/layout/page-frame";
import { CreateRoomForm } from "@/components/rooms/create-room-form";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom } from "@/lib/rooms/queries";

export const metadata: Metadata = {
  title: "Create a room",
};

export default async function NewRoomPage() {
  const { id } = await requireOnboardedProfile();
  const openRoom = await getOpenRoom(id);
  if (openRoom) redirect(`/rooms/${openRoom.code}`);

  return (
    <PageFrame title="Create a room">
      <CreateRoomForm />
    </PageFrame>
  );
}
