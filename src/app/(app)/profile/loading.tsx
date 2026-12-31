import { PageFrame } from "@/components/layout/page-frame";

export default function ProfileLoading() {
  return (
    <PageFrame title="Profile">
      <p role="status" className="sr-only">
        Loading your profile…
      </p>
      <div
        aria-hidden="true"
        className="flex max-w-2xl animate-pulse flex-col gap-4 motion-reduce:animate-none"
      >
        <div className="h-78 rounded-3xl bg-surface sm:h-50" />
        <div className="h-101 rounded-3xl bg-surface" />
      </div>
    </PageFrame>
  );
}
