import { useLanguage } from "../../contexts/languageContext";
import projectsData from "../../content/projects.json";
import TableBasic from "../ui/TableBasic";
import "../../styles/allprojects.css";

export default function AllProjects() {
  const { projects, pageCopy } = projectsData;
  const { language } = useLanguage();
  const content = pageCopy[language] || pageCopy.en;
  // Newest first, matching the homepage timeline
  const sortedProjects = [...projects].sort((a, b) => b.year - a.year);

  return (
    <section id="all-projects">
      <div className="projects-container">
        <h1>{content.pageTitle}</h1>
        <div className="intro-box">{content.intro}</div>
        <TableBasic projects={sortedProjects} content={content} />
      </div>
    </section>
  );
}
