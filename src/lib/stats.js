const isNumber = (value) => typeof value === "number";

const numbersOf = (courseList, field) => courseList.map((course) => course[field]).filter(isNumber);

export function sumOf(courseList, field) {
    return numbersOf(courseList, field).reduce((total, value) => total + value, 0);
}

export function averageOf(courseList, field) {
    const values = numbersOf(courseList, field);
    return values.length ? sumOf(courseList, field) / values.length : null;
}

export function compareNullsLast(a, b, direction) {
    if (a == null || b == null) return (a == null) - (b == null);
    const comparison = typeof a === "string" ? a.localeCompare(b) : a - b;
    return direction === "asc" ? comparison : -comparison;
}
