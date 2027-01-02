import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "@/components/layout/page-frame";
import { JoinRoomForm } from "@/components/rooms/join-room-form";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom } from "@/lib/rooms/queries";

export const metadata: Metadata = {
  title: "Join a room",
};

export default async function JoinRoomPage() {
  await requireOnboardedProfile();
  const openRoom = await getOpenRoom();
  if (openRoom) redirect(`/rooms/${openRoom.code}`);

  return (
    <PageFrame title="Join a room">
      <section className="max-w-2xl rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <JoinRoomForm />
      </section>
    </PageFrame>
  );
}
