import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/languageContext";
import projectsData from "../content/projects.json";
import Card from "./ui/Card";
import Section from "./ui/Section";
import Toolkit from "./Toolkit";
import { matchesFilter } from "../content/projectFilters";

function Projects() {
  const { language } = useLanguage();
  const { projects } = projectsData;
  const ui = projectsData.ui[language] || projectsData.ui.en;
  const [selectedTechs, setSelectedTechs] = useState([]);

  // shuffle array and get random projects
  const getRandomProjects = (projectsArray, count) => {
    const shuffled = [...projectsArray].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  };

  let displayProjects;
  const galleryTitle = ui.myProjects;

  if (selectedTechs && selectedTechs.length > 0) {
    // filter projects that include all selected techs
    const filteredProjects = projects.filter((project) =>
      selectedTechs.every((tech) => matchesFilter(project, tech)),
    );
    displayProjects = getRandomProjects(filteredProjects, 4);
  } else {
    // show featured projects by default
    const featuredProjects = projects.filter(
      (project) => project.featured[0] === "y",
    );
    displayProjects = featuredProjects.slice(0, 4);
  }

  return (
    <Section title={galleryTitle} className="projects-gallery">
      <div id="toolkit" className="projects-toolkit">
        <Toolkit
          selectedTechs={selectedTechs}
          setSelectedTechs={setSelectedTechs}
          embedded
        />
      </div>
      <div className="gallery-grid">
        {displayProjects.map((project) => (
          <Card key={project.id} project={project} />
        ))}
      </div>
      <div className="see-more-container">
        <Link to="/projects" className="btn-primary">
          {ui.seeAllProjects}
        </Link>
      </div>
    </Section>
  );
}

export default Projects;
