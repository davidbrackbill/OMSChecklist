import { courses, specs } from "./data.js";
import { assignToBuckets } from "./buckets.js";
import { averageOf, sumOf } from "./stats.js";
import { getFromStorage, STORAGE_KEYS } from "./state.js";

const SEMESTERS_SECTION = "Semesters";
const TENTHS = 10;
const JSON_INDENT = 2;
const OBJECT_URL_REVOKE_DELAY_MS = 1000;

const roundToTenth = (value) => Math.round(value * TENTHS) / TENTHS;

function specializationPlan(requirements, selectedCourses) {
    const buckets = assignToBuckets(selectedCourses, requirements);
    return Object.fromEntries(
        Object.entries(requirements).map(([name, requirement], index) => [
            name,
            {
                required: requirement.count,
                selected: buckets[index].length,
                courses: buckets[index].map((code) => courses[code].name),
            },
        ]),
    );
}

function semesterPlan() {
    const pinnedSemesters = getFromStorage(STORAGE_KEYS.pinnedSemesters, {});
    return Object.fromEntries(
        Object.entries(pinnedSemesters)
            .filter(([, codes]) => codes.length > 0)
            .map(([semesterIndex, codes]) => {
                const semesterCourses = codes.map((code) => courses[code]).filter(Boolean);
                return [
                    `Semester ${parseInt(semesterIndex) + 1}`,
                    {
                        courses: semesterCourses.map((course) => course.name),
                        courseCount: semesterCourses.length,
                        averageDifficulty: roundToTenth(averageOf(semesterCourses, "difficulty") ?? 0),
                        totalWorkload: roundToTenth(sumOf(semesterCourses, "workload")),
                    },
                ];
            }),
    );
}

export function exportPlan(activeSections, activeCourses) {
    const plans = Object.fromEntries(
        [...activeSections]
            .filter((name) => name !== SEMESTERS_SECTION && specs[name])
            .map((name) => [name, specializationPlan(specs[name], activeCourses)]),
    );

    const json = JSON.stringify({ ...plans, semesterPlan: semesterPlan() }, null, JSON_INDENT);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), OBJECT_URL_REVOKE_DELAY_MS);
}
