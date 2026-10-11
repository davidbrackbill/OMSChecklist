import { courses, specs } from "./data.js";
import { assignToBuckets } from "./buckets.js";
import { averageOf, sumOf } from "./stats.js";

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

export function semesterPlan(plan) {
    return Object.fromEntries(
        plan.semesters
            .filter((codes) => codes.length > 0)
            .map((codes, index) => {
                const semesterCourses = codes.map((code) => courses[code]);
                return [
                    `Semester ${index + 1}`,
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

export function exportPlan(track, activeCourses, plan) {
    const plans = specs[track] ? { [track]: specializationPlan(specs[track], activeCourses) } : {};

    const json = JSON.stringify({ ...plans, semesterPlan: semesterPlan(plan) }, null, JSON_INDENT);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), OBJECT_URL_REVOKE_DELAY_MS);
}
