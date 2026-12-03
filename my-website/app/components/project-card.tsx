import Link from "next/link";
import type { Project } from "@/lib/data";

const CARD_GLOWS = [
  "glow-cosmic",
  "glow-emerald",
  "glow-blue",
  "glow-rose",
  "glow-amber",
  "glow-violet",
] as const;

function getCardGlow(index: number) {
  return CARD_GLOWS[index % CARD_GLOWS.length];
}

interface ProjectCardProps {
  project: Project;
  index: number;
  onClick?: () => void;
}

export default function ProjectCard({
  project,
  index,
  onClick,
}: ProjectCardProps) {
  const glow = getCardGlow(index);
  const hasLinks = Boolean(project.githubUrl || project.liveUrl);

  return (
    <div
      className={`rounded-2xl glass-card-strong border border-white/[0.08] flex flex-col min-h-[440px] ${glow} transition-all duration-500 hover:-translate-y-2 hover:border-white/12 md:min-h-[480px]`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-foreground mb-2 tracking-tight">
            {project.title}
          </h3>
          <p className="text-sm text-foreground/60 line-clamp-3 leading-relaxed mb-5">
            {project.shortDescription || project.description}
          </p>
          <div className="flex flex-wrap gap-1.5 mb-5">
            {project.tech.map((t) => (
              <span
                key={t}
                className="inline-flex items-center rounded border border-white/[0.12] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-foreground/70 uppercase tracking-tighter transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Links bar */}
        {hasLinks && (
          <div className="mt-auto pt-3 border-t border-white/[0.06] flex gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-lg border border-white/[0.15] bg-white/[0.02] px-3 py-1.5 text-xs font-medium text-foreground hover:bg-white/[0.06] hover:border-primary/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                GitHub
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-lg bg-gradient-to-b from-primary/80 to-secondary/80 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:from-primary hover:to-secondary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
