import caseStudiesData from "./caseStudies.json";

// Filters shown under "by type" in the project filter, in display order
export const CASE_STUDY_FILTER = "Case study";
export const projectTypeFilters = ["Game", "Website", CASE_STUDY_FILTER];

// Project id -> case study slug
const caseStudySlugs = Object.fromEntries(
  caseStudiesData.caseStudies.map((study) => [study.projectId, study.slug]),
);

export const caseStudySlug = (project) => caseStudySlugs[project.id];
export const hasCaseStudy = (project) => project.id in caseStudySlugs;

// Shared by every list that uses the project filter
export function matchesFilter(project, filter) {
  if (filter === "Game") return project.tags.includes("Game");
  if (filter === "Website") return !project.tags.includes("Game");
  if (filter === CASE_STUDY_FILTER) return hasCaseStudy(project);
  return project.tags.includes(filter);
}
