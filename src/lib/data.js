import coursesData from "./courses.generated.json";
import dataMeta from "./data-meta.json";
import specsData from "./specs.json";

export const courses = coursesData;
export const dataUpdatedAt = dataMeta.updatedAt;

export const course_codes = new Set(Object.keys(courses));

const toRequirement = ({ count, tooltip, courses: codes, anyCourse }) => ({
  count,
  tooltip,
  courses: anyCourse ? course_codes : new Set(codes),
});

const mapValues = (object, transform) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [key, transform(value)]));

export const specs = mapValues(specsData, (requirements) => mapValues(requirements, toRequirement));
