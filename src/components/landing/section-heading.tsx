type SectionHeadingProps = {
  id: string;
  title: string;
  description?: string;
};

export function SectionHeading({ id, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className="font-display text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-6xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-lg leading-8 text-pretty opacity-80">
          {description}
        </p>
      )}
    </div>
  );
}
