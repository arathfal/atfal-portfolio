import {
  ArrowRight,
  Braces,
  Code2,
  Database,
  Layers3,
  Mail,
  Palette,
  Server,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Reveal } from "@/components/ui/reveal";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { ResponsiveImage } from "@/components/ui/responsive-image";

const skills = [
  { name: "React", icon: Code2 },
  { name: "Next.js", icon: Layers3 },
  { name: "TypeScript", icon: Braces },
  { name: "Express", icon: Server },
  { name: "Tailwind CSS", icon: Palette },
  { name: "PostgreSQL", icon: Database },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-start gap-12 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="pt-12 lg:pt-20">
          <p className="mb-6 inline-block border-b-2 border-primary pb-2 font-display text-xs tracking-[0.24em] text-primary uppercase">
            Fullstack Developer
          </p>
          <h1 className="font-display text-4xl leading-[1.08] font-black tracking-tight text-balance sm:text-5xl lg:text-[3.5rem] xl:text-6xl">
            Crafting <span className="text-primary">clear, fast</span> digital
            experiences.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-pretty text-muted-foreground">
            I turn complex product ideas into accessible interfaces with careful
            interaction, resilient code, and just enough personality.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/projects"
              className="inline-flex items-center justify-center gap-2 bg-foreground px-8 py-3.5 font-medium text-background transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Explore my work
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a
              href="mailto:aradeaa9@gmail.com"
              className="inline-flex items-center justify-center gap-2 text-muted-foreground underline decoration-1 underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Mail aria-hidden="true" className="size-4" />
              Start a conversation
            </a>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-[24rem] lg:block">
          <div className="absolute -right-6 -bottom-6 -z-10 h-28 w-28 border-2 border-primary/40" />
          <div className="absolute -top-4 -left-4 -z-10 h-20 w-20 bg-primary/5" />
          <div className="relative aspect-3/4 overflow-hidden bg-border">
            <ResponsiveImage
              src="/images/aradea-hero-768.webp"
              sources={[
                {
                  srcSet:
                    "/images/aradea-hero-384.avif 384w, /images/aradea-hero-768.avif 768w",
                  type: "image/avif",
                },
                {
                  srcSet:
                    "/images/aradea-hero-384.webp 384w, /images/aradea-hero-768.webp 768w",
                  type: "image/webp",
                },
              ]}
              alt="Portrait of Aradea Atfal Risdianto"
              fill
              sizes="(min-width: 1280px) 384px, 384px"
              priority
              className="object-cover object-[center_20%] contrast-105 grayscale-40"
            />
            <div
              className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-background via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section id="about" className="border-t border-b border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-8">
        <div>
          <p className="font-display text-xs tracking-[0.24em] text-primary uppercase">
            About
          </p>
          <h2 className="mt-4 font-display text-3xl leading-tight font-bold whitespace-pre-line sm:text-4xl">
            {"Design minded.\nEngineering grounded."}
          </h2>
        </div>

        <div className="space-y-5 text-lg leading-8 text-muted-foreground">
          <p>
            I&apos;m a fullstack developer with deep frontend expertise, based
            in Indonesia, who enjoys the quiet puzzle of making software feel
            obvious. My sweet spot is where visual craft, product thinking, and
            dependable engineering overlap.
          </p>
          <p>
            I care about semantic HTML, smooth performance, inclusive
            interaction, and code that remains pleasant for the next person to
            open. Away from the editor, I&apos;m usually collecting interface
            references or overthinking a very simple cup of coffee.
          </p>
          <a
            href="https://github.com/arathfal/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <GitHubIcon aria-hidden="true" className="size-4" />
            Find me on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

export function SkillsSection() {
  return (
    <section className="py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-6 lg:grid-cols-[18rem_1fr] lg:px-8">
        <div>
          <p className="mb-4 font-display text-xs tracking-[0.24em] text-primary uppercase">
            Toolbox
          </p>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            The tools I reach for.
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-0.5 bg-border sm:grid-cols-3">
          {skills.map(({ name, icon: Icon }, index) => (
            <Reveal key={name} delay={index * 0.045}>
              <div className="flex min-h-36 flex-col items-center justify-center bg-surface px-8 py-8 text-center transition-colors hover:bg-muted/50">
                <Icon aria-hidden="true" className="size-7 text-primary" />
                <span className="mt-5 font-display text-sm font-medium">
                  {name}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
