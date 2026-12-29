import type { ReactNode } from "react";
import { TopBar } from "./top-bar";

type PageFrameProps = {
  title: string;
  children: ReactNode;
};

/** Top bar plus main content area. Each page renders one, since layouts can't know the page title. */
export function PageFrame({ title, children }: PageFrameProps) {
  return (
    <>
      <TopBar title={title} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {children}
      </main>
    </>
  );
}
