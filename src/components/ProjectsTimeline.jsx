import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/languageContext";
import projectsData from "../content/projects.json";
import { matchesFilter } from "../content/projectFilters";
import { projectImages } from "../assets/images/projectImages";
import OptionalLink from "./ui/OptionalLink";
import CaseStudyLink from "./ui/CaseStudyLink";
import Section from "./ui/Section";
import Toolkit from "./Toolkit";

function ProjectsTimeline() {
  const { language } = useLanguage();
  const ui = projectsData.ui[language] || projectsData.ui.en;
  const [selectedTechs, setSelectedTechs] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const filteredProjects = projectsData.projects
    .filter((project) =>
      selectedTechs.every((filter) => matchesFilter(project, filter)),
    )
    .sort(
      (firstProject, secondProject) => secondProject.year - firstProject.year,
    );
  const showsAllProjects = isExpanded || filteredProjects.length <= 4;
  const visibleProjects = showsAllProjects
    ? filteredProjects
    : filteredProjects.slice(0, 4);

  return (
    <Section title={ui.myProjects} className="projects-timeline-section">
      <div className="projects-timeline-layout">
        <div className="projects-timeline-content">
          <div
            className={`projects-timeline ${showsAllProjects ? "projects-timeline-complete" : ""}`}
          >
            {visibleProjects.map((project, index) => {
              const title = project.title[language] || project.title.en;
              const description =
                project.description[language] || project.description.en;
              const projectImage = projectImages[project.id];
              const projectUrl = project.ghPage?.[0] || project.HTMLlink?.[0];
              const isFirstProjectInYear =
                index === 0 || visibleProjects[index - 1].year !== project.year;

              return (
                <article className="timeline-item" key={project.id}>
                  <div
                    className={`timeline-year ${isFirstProjectInYear ? "" : "timeline-year-repeat"}`}
                  >
                    {project.year}
                  </div>
                  <div className="timeline-entry">
                    <OptionalLink
                      href={projectUrl}
                      className="timeline-thumbnail-link"
                    >
                      {projectImage ? (
                        <img src={projectImage} alt={`${title} preview`} />
                      ) : (
                        <span className="timeline-thumbnail-placeholder">
                          No image
                        </span>
                      )}
                    </OptionalLink>
                    <div className="timeline-details">
                      <div className="timeline-title-row">
                        <OptionalLink
                          href={projectUrl}
                          className="timeline-title"
                        >
                          {title}
                        </OptionalLink>
                        <CaseStudyLink project={project} />
                      </div>
                      <p className="timeline-description">{description}</p>
                      <div className="timeline-tags">
                        {project.tags.map((tag) => (
                          <span className="timeline-tag" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
            {filteredProjects.length > 4 && (
              <button
                type="button"
                className="timeline-expand-arrow"
                onClick={() => setIsExpanded((expanded) => !expanded)}
                aria-label={
                  isExpanded ? "Show fewer projects" : "Show all projects"
                }
                aria-expanded={isExpanded}
              >
                <span
                  className="timeline-expand-icon material-icons"
                  aria-hidden="true"
                >
                  {isExpanded ? "expand_less" : "expand_more"}
                </span>
                <span className="timeline-expand-label">
                  {isExpanded ? "show fewer projects" : "show more projects"}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="projects-timeline-toolkit">
          <Toolkit
            selectedTechs={selectedTechs}
            setSelectedTechs={setSelectedTechs}
            desktopExpanded
            embedded
          />
          <div className="timeline-see-more">
            <Link to="/projects" className="btn-primary">
              {ui.seeAllProjects}
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default ProjectsTimeline;
