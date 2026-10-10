export const COLUMNS = [
    { key: "name", label: "Course", numeric: false, defaultDirection: "asc" },
    { key: "id", label: "Code", numeric: false, defaultDirection: "asc" },
    { key: "rating", label: "Rating", numeric: true, defaultDirection: "desc" },
    { key: "difficulty", label: "Difficulty", numeric: true, defaultDirection: "asc" },
    { key: "workload", label: "Workload", numeric: true, defaultDirection: "asc" },
    { key: "numReviews", label: "Reviews", numeric: true, defaultDirection: "desc" },
];

export const REVIEWS_COLUMN_KEY = "numReviews";
export const DEFAULT_SORT = { column: REVIEWS_COLUMN_KEY, direction: "desc" };

export const isColumnKey = (key) => COLUMNS.some((column) => column.key === key);
