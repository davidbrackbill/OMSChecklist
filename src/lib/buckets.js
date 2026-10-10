const ELECTIVES_BUCKET = "Electives";

export function assignToBuckets(selectedCourses, requirements) {
    const bucketNames = Object.keys(requirements);
    const buckets = bucketNames.map(() => []);
    const electivesIndex = bucketNames.indexOf(ELECTIVES_BUCKET);

    for (const course of selectedCourses) {
        const hasRoom = (name, index) =>
            name !== ELECTIVES_BUCKET &&
            requirements[name].courses.has(course) &&
            buckets[index].length < requirements[name].count;

        const specificIndex = bucketNames.findIndex(hasRoom);
        const destination = specificIndex !== -1 ? specificIndex : electivesIndex;
        if (destination !== -1) buckets[destination].push(course);
    }

    return buckets;
}
