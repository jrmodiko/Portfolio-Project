"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Reveal from "@/app/components/reveal";
import BgElements from "@/app/components/bg-elements";
import ProjectCard from "@/app/components/project-card";

interface Project {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  tech: string[];
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export default function Projects() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load projects: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching projects:", err);
        setError(err instanceof Error ? err.message : "Failed to load projects.");
        setLoading(false);
      });
  }, []);

  return (
    <main className="flex-1 relative bg-grid overflow-hidden">
      <BgElements />
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">
        <Reveal delay={80}>
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl text-cosmic section-underline active-underline">
            Projects
          </h1>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            Web applications and tools I have built with Python, Flask, Next.js,
            React and Supabase. Each card links to the source code and, where
            available, a live demo.
          </p>
        </Reveal>
        <Reveal delay={240} className="mt-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Reveal key={i} variant="up" delay={i * 60} className="min-h-[420px]">
                <div className="h-full glass-card-strong rounded-2xl p-6 flex flex-col glow-cosmic border border-white/[0.12]">
                  <div className="animate-pulse rounded-lg bg-white/[0.08] h-20 mb-4" />
                  <h3 className="animate-pulse rounded bg-white/[0.08] h-6 w-3/4 mb-2" />
                  <p className="animate-pulse rounded bg-white/[0.08] h-4 w-full mb-6 flex-1" />
                  <div className="animate-pulse rounded bg-white/[0.08] h-8 w-1/3 mt-auto" />
                </div>
              </Reveal>
            ))
          ) : error ? (
            <Reveal variant="up" delay={240} className="col-span-full min-h-[420px]">
              <div className="text-center py-20 animate-fade-in">
                <p className="text-destructive">{error}</p>
                <button
                  onClick={() => {
                    setError(null);
                    setLoading(true);
                    window.location.reload();
                  }}
                  className="text-primary hover:underline font-medium mt-4 inline-block"
                >
                  Try again
                </button>
              </div>
            </Reveal>
          ) : projects.length === 0 ? (
            <Reveal variant="up" delay={240} className="col-span-full min-h-[420px]">
              <div className="text-center py-20 animate-fade-in">
                <p className="text-muted">No projects yet.</p>
                <Link
                  href="/admin"
                  className="text-primary hover:underline font-medium mt-4 inline-block"
                >
                  Add your first project →
                </Link>
              </div>
            </Reveal>
          ) : (
            projects.map((project, index) => (
              <Reveal
                key={project.id}
                variant="up"
                delay={240 + index * 80}
                className="min-h-[420px] card-enter"
              >
                <ProjectCard project={project} index={index} onClick={() => router.push(`/projects/${project.id}`)} />
              </Reveal>
            ))
          )
          }
        </div>
        </Reveal>
        <Reveal delay={400} className="mt-12">
          <p className="text-center text-sm text-foreground/60">
            More projects coming soon…
          </p>
        </Reveal>
      </section>
    </main>
  );
}

