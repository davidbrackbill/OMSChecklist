const OMSCENTRAL_COURSES_URL = "https://www.omscentral.com/courses";

export function kebabCase(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

export function reviewUrl(courseName) {
    return `${OMSCENTRAL_COURSES_URL}/${kebabCase(courseName)}/reviews`;
}
