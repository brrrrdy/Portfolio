import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/languageContext";
import projectsData from "../../content/projects.json";
import { caseStudySlug } from "../../content/projectFilters";
import "../../styles/case-study-link.css";

// "view case study" button; renders nothing for projects without one
function CaseStudyLink({ project }) {
  const { language } = useLanguage();
  const slug = caseStudySlug(project);
  if (!slug) return null;

  const ui = projectsData.ui[language] || projectsData.ui.en;

  return (
    <Link to={`/case-studies#${slug}`} className="case-study-link">
      {ui.viewCaseStudy}
      <span aria-hidden="true"> →</span>
    </Link>
  );
}

export default CaseStudyLink;
