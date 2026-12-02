import Reveal from "@/app/components/reveal";
import BgElements from "@/app/components/bg-elements";
import { getAboutContent } from "@/lib/actions/about";

type Skill = string;
type Education = { year: string; school: string; degree: string };
type Certification = { name: string; date: string };

const DEFAULT_BIO = `Hi, I'm John-Ross Modiko. I recently qualified in IT Programming and I'm drawn to software development, especially building practical software that makes people's work easier. I enjoy working across the full stack — from designing responsive user interfaces with React and Tailwind CSS to building backend services with Node.js and Supabase. I have a particular interest in clean, maintainable code and creating accessible web experiences that work well for everyone. When I'm not coding, I love exploring new technologies, contributing to open-source projects, and sharpening my problem-solving skills through hands-on projects.`;

const DEFAULT_SKILLS: Skill[] = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "Supabase",
  "SQL",
  "Git",
  "REST APIs",
  "Responsive Design",
];

const DEFAULT_EDUCATION: Education[] = [
  { year: "2026", school: "UniCollege", degree: "IT Programming" },
  { year: "2020", school: "Krugersdorp High School", degree: "Grade 12" },
];

const DEFAULT_CERTIFICATIONS: Certification[] = [
  { name: "Application Developer Pathway", date: "August 2026" },
  { name: "IT Specialist: HTML & CSS", date: "March 2026" },
  { name: "IT Specialist: Python", date: "May 2026" },
  { name: "IT Specialist: JavaScript", date: "July 2026" },
  { name: "IT Specialist: Databases", date: "July 2026" },
  { name: "IT Specialist: HTML5 Application Development", date: "August 2026" },
  { name: "IT Specialist: Software Development", date: "August 2026" },
  { name: "IT Specialist: Computational Thinking", date: "September 2026" },
  { name: "Harvard CS50: Scratch", date: "March 2026" },
  { name: "React Fundamentals – Vercel", date: "2026" },
  { name: "Next.js Fundamentals – Vercel", date: "2026" },
  { name: "GitHub Skills: Introduction to GitHub, Hello GitHub Actions, Review Pull Requests", date: "2026" },
];

function parseJsonArray<T>(value: string | undefined, fallback: T[]): T[] {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
    return fallback;
  } catch {
    return fallback;
  }
}

export default async function About() {
  const content = await getAboutContent();

  const bio = content.bio ?? DEFAULT_BIO;
  const skills = parseJsonArray<Skill>(content.skills, DEFAULT_SKILLS);
  const education = parseJsonArray<Education>(content.education, DEFAULT_EDUCATION);
  const certifications = parseJsonArray<Certification>(
    content.certifications,
    DEFAULT_CERTIFICATIONS
  );

  return (
    <main className="flex-1 relative bg-grid overflow-hidden">
      <BgElements />
      <section className="relative px-4 pt-24 pb-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <Reveal delay={80}>
            <div className="mb-16 text-center">
              <div className="inline-flex items-center gap-2 rounded-full glass-modern px-4 py-1.5 text-sm font-semibold text-cosmic shadow-glow mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-accent twinkle" />
                About Me
              </div>
              <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl">
                John-Ross Modiko
              </h1>
              <p className="text-lg text-muted/90 max-w-2xl mx-auto leading-relaxed">
                Entry-level Software Developer &bull; IT Programming
              </p>
            </div>
          </Reveal>

          {/* Bio */}
          <Reveal delay={140}>
            <div className="mb-16 rounded-[2rem] glass-card border border-card-border p-8 md:p-12 cosmic-glow">
              <div className="flex flex-col lg:flex-row lg:items-start gap-8">
                <div className="flex-shrink-0 w-20 h-20 rounded-2xl glass-modern border border-card-border flex items-center justify-center text-2xl text-primary shadow-glow">
                  JR
                </div>
                <div>
                  <h2 className="mb-3 text-2xl font-bold text-foreground">
                    About Me
                  </h2>
                  <p className="text-muted/90 leading-relaxed text-lg">
                    {bio}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Skills */}
          <Reveal delay={200}>
            <div className="mb-16">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-foreground">
                  Skills
                </h2>
                <span className="text-xs font-semibold text-muted uppercase tracking-wider px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                  {skills.length} skills
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {skills.map((skill) => (
                  <div
                    key={skill}
                    className="glass-card p-4 rounded-xl border border-card-border hover:border-primary/50 hover:bg-white/[0.03] transition-all group cursor-default"
                  >
                    <span className="text-xs font-medium text-foreground/90 group-hover:text-primary transition-colors">
                      {skill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Education & Certifications */}
          <Reveal delay={260}>
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Education */}
              <div className="rounded-[2rem] glass-card border border-card-border p-6 md:p-8">
                <h2 className="mb-6 text-xl font-bold text-foreground">
                  Education
                </h2>
                <div className="space-y-5">
                  {education.map((edu) => (
                    <div
                      key={edu.degree}
                      className="flex gap-4"
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg glass-modern border border-card-border flex items-center justify-center text-sm font-bold text-primary">
                        {edu.year}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          {edu.degree}
                        </h3>
                        <p className="text-xs text-muted">
                          {edu.school}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div className="rounded-[2rem] glass-card border border-card-border p-6 md:p-8">
                <h2 className="mb-6 text-xl font-bold text-foreground">
                  Certifications
                </h2>
                <div className="space-y-4">
                  {certifications.map((cert) => (
                    <div
                      key={cert.name}
                      className="flex items-start gap-3 p-3 rounded-xl border border-white/[0.04] hover:border-white/[0.08] hover:bg-white/[0.02] transition-all"
                    >
                      <span className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="text-sm text-foreground/90 leading-snug">
                          {cert.name}
                        </p>
                        <p className="text-xs text-muted">
                          {cert.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Download CV */}
          <Reveal delay={320}>
            <div className="mt-16 rounded-[2rem] glass-card border border-card-border p-8 text-center md:p-14 cosmic-glow">
              <h2 className="mb-3 text-2xl font-bold text-foreground text-cosmic">
                Download CV
              </h2>
              <p className="text-muted mb-6">
                Download my CV for full experience and project details.
              </p>
              <a
                href="/John-Ross_Modiko_CV.docx"
                download
                className="btn-cosmic inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition-all"
              >
                Download CV <span className="text-xs">&rarr;</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}