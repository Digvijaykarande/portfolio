import { useEffect, useRef, useState } from "react";
import { ExternalLink, Github, X } from "lucide-react";
import { asset, profile, projects, Project } from "@/data/portfolio";

const Shot = ({ p }: { p: Project }) => (
  <div className="shot">
    <span aria-hidden className="shot-fallback">{p.title.slice(0, 2)}</span>
    <img src={asset(p.image)} alt={`${p.title} screenshot`} loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />
  </div>
);

const Links = ({ p }: { p: Project }) => (
  <>
    <a href={p.demo} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-small">
      <ExternalLink size={16} /> Live demo
    </a>
    <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-small">
      <Github size={16} /> Code
    </a>
  </>
);

const groups = [
  { id: "internship", title: "Internship", items: projects.filter((p) => !p.personalProject) },
  { id: "personal", title: "Personal", items: projects.filter((p) => p.personalProject) },
];

const Projects = () => {
  const [tab, setTab] = useState(groups[0].id);
  const [active, setActive] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = groups.find((g) => g.id === tab) ?? groups[0];

  useEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = groups.find((g) => g.id !== tab)!.id;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <section id="work" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title">Projects</h2>
          <p className="section-lede">Work from my internship and things I've built on my own.</p>
        </div>

        <div role="tablist" aria-label="Project type" className="tabs" onKeyDown={onKey}>
          {groups.map((g) => (
            <button key={g.id} id={`tab-${g.id}`} type="button" role="tab" aria-selected={tab === g.id}
              aria-controls="project-panel" tabIndex={tab === g.id ? 0 : -1} onClick={() => setTab(g.id)}>
              {g.title} <span>{g.items.length}</span>
            </button>
          ))}
        </div>

        <ul key={current.id} id="project-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`}
          className="tab-panel grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {current.items.map((p) => (
            <li key={p.title} className="project-card">
              <button type="button" onClick={() => setActive(p)} aria-label={`Details of ${p.title}`} className="card-frame">
                <span aria-hidden className="card-dots"><i /><i /><i /></span>
                <Shot p={p} />
              </button>
              <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                <h3 className="text-lg font-bold leading-tight">
                  <button type="button" onClick={() => setActive(p)} className="text-left hover:text-[var(--cobalt)]">{p.title}</button>
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-snug" style={{ color: "var(--slate)" }}>{p.summary}</p>
                <p className="mono mt-2.5 text-[0.72rem]" style={{ color: "var(--cobalt)" }}>{p.tags.slice(0, 3).join("  /  ")}</p>
                <div className="mt-auto flex items-center gap-2 pt-3">
                  <a href={p.demo} target="_blank" rel="noopener noreferrer" className="card-live"><ExternalLink size={14} /> Live demo</a>
                  <a href={p.github} target="_blank" rel="noopener noreferrer" className="card-icon" aria-label={`${p.title} code on GitHub`}><Github size={16} /></a>
                  <button type="button" onClick={() => setActive(p)} className="ml-auto text-sm font-semibold hover:text-[var(--cobalt)]">Details →</button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-10">
          More repositories are on{" "}
          <a href={`${profile.github}?tab=repositories`} target="_blank" rel="noopener noreferrer" className="link-u font-semibold">my GitHub</a>.
        </p>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setActive(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={active?.title}
        className="project-dialog"
      >
        {active && (
          <div className="relative">
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="dialog-close">
              <X size={20} />
            </button>
            <Shot p={active} />
            <div className="p-5 sm:p-7">
              <h3 className="text-2xl sm:text-3xl">{active.title}</h3>
              <p className="mt-1 text-sm" style={{ color: "var(--slate)" }}>{active.kind}</p>
              <p className="mt-4 leading-relaxed">{active.description}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {active.tags.map((t) => <li key={t} className="tag">{t}</li>)}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3"><Links p={active} /></div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default Projects;
