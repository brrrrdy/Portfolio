import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../contexts/languageContext";
import caseStudiesData from "../../content/caseStudies.json";
import projectsData from "../../content/projects.json";
import { projectImages } from "../../assets/images/projectImages";
import ScreenshotLightbox from "../ui/ScreenshotLightbox";
import "../../styles/allprojects.css";
import "../../styles/casestudies.css";

const pick = (field, language) => field?.[language] || field?.en || "";

export default function CaseStudies() {
  const { language } = useLanguage();
  const { pageCopy, caseStudies } = caseStudiesData;
  const content = pageCopy[language] || pageCopy.en;
  const [lightbox, setLightbox] = useState(null);
  const { hash } = useLocation();

  const studies = caseStudies
    .map((study) => ({
      ...study,
      project: projectsData.projects.find((p) => p.id === study.projectId),
    }))
    .filter((study) => study.project);

  // Arriving from "view case study". Phones (stacked layout, image on top):
  // scroll to the case study's image. Wider screens: the first case study
  // scrolls to the intro blurb above it, later ones to their project name
  useEffect(() => {
    const slug = decodeURIComponent(hash.slice(1));
    const index = studies.findIndex((study) => study.slug === slug);
    if (index === -1) return;

    const scrollToTarget = () => {
      const isStacked = window.matchMedia("(max-width: 768px)").matches;
      const image = document.querySelector(
        `#${CSS.escape(slug)} .case-study-image`,
      );
      const target =
        isStacked && image
          ? image
          : index === 0
            ? document.querySelector("#case-studies .intro-box")
            : document.getElementById(`${slug}-title`);
      target?.scrollIntoView({ block: "start" });
    };

    scrollToTarget();
    // Images above the target can shift it as they load; scroll again after
    const images = [...document.querySelectorAll("#case-studies img")];
    Promise.all(images.map((img) => img.decode().catch(() => {}))).then(
      scrollToTarget,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  return (
    <section id="case-studies">
      <div className="projects-container">
        <h1>{content.pageTitle}</h1>
        <div className="intro-box">{content.intro}</div>

        {studies.length === 0 ? (
          <p className="case-studies-empty">{content.empty}</p>
        ) : (
          <div className="case-studies-list">
            {studies.map(({ slug, project, ...study }) => {
              const title = pick(project.title, language);
              const image = projectImages[project.id];
              const liveUrl = project.ghPage?.[0];
              const codeUrl = project.HTMLlink?.[0];
              // A case study can override the project's year and tags
              const year = study.year || project.year;
              const stack = study.stack?.length ? study.stack : project.tags;

              return (
                <article key={slug} id={slug} className="case-study">
                  {image && (
                    <img src={image} alt={title} className="case-study-image" />
                  )}

                  <div className="case-study-body">
                    <h2 id={`${slug}-title`}>{title}</h2>
                    <p className="case-study-summary">
                      {pick(project.description, language)}
                    </p>

                    <dl className="case-study-meta">
                      <div>
                        <dt>{content.role}</dt>
                        <dd>{pick(study.role, language)}</dd>
                      </div>
                      <div>
                        <dt>{content.year}</dt>
                        <dd>{year}</dd>
                      </div>
                      <div>
                        <dt>{content.stack}</dt>
                        <dd className="tags-container">
                          {stack.map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>

                    {["challenge", "approach", "outcome"].map((key) => (
                      <section key={key} className="case-study-section">
                        <h3>{content[key]}</h3>
                        {/* Blank lines in the copy start a new paragraph */}
                        {pick(study[key], language)
                          .split(/\n\s*\n/)
                          .map((paragraph, i) => (
                            <p key={i}>{paragraph}</p>
                          ))}
                      </section>
                    ))}

                    <div className="case-study-links">
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          className="btn-primary"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>{content.viewLive}</span>
                        </a>
                      )}
                      {codeUrl && (
                        <a
                          href={codeUrl}
                          className="btn-primary btn-secondary"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>{content.viewCode}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {study.screenshots?.length > 0 && (
                    <section className="case-study-screenshots">
                      <h3>{content.screenshots}</h3>
                      <div className="case-study-screenshots-grid">
                        {study.screenshots.map((shot, shotIndex) => (
                          <button
                            key={shot.src}
                            type="button"
                            aria-label={`${content.enlarge}: ${pick(shot.alt, language)}`}
                            onClick={() =>
                              setLightbox({
                                screenshots: study.screenshots,
                                index: shotIndex,
                              })
                            }
                          >
                            <img
                              src={shot.src}
                              alt={pick(shot.alt, language)}
                              loading="lazy"
                            />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {lightbox && (
        <ScreenshotLightbox
          screenshots={lightbox.screenshots}
          startIndex={lightbox.index}
          language={language}
          labels={content}
          onClose={() => setLightbox(null)}
        />
      )}
    </section>
  );
}
