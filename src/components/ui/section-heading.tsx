import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  level?: "h1" | "h2";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  level = "h2",
  className,
}: SectionHeadingProps) {
  const Heading = level;

  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="mb-4 inline-block border-b-2 border-primary pb-2 font-display text-xs tracking-[0.24em] text-primary uppercase">
        {eyebrow}
      </p>
      <Heading className="font-display text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
        {title}
      </Heading>
      {description && (
        <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
