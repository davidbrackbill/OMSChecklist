import coursesData from "./courses.generated.json";
import dataMeta from "./data-meta.json";

export const courses = coursesData;
export const dataUpdatedAt = dataMeta.updatedAt;

export const course_codes = new Set(Object.keys(courses));

export const specs = {
  "Computing Systems": {
    "Algorithms": {
      "category": "Algorithms",
      "count": 1,
      "courses": new Set([
        "CS-6515"
      ])
    },
    "Core": {
      "category": "Core",
      "count": 2,
      "courses": new Set([
        "CS-6210",
        "CS-6250",
        "CS-6290",
        "CS-6300",
        "CS-6400"
      ])
    },
    "Systems Electives": {
      "category": "Systems Electives",
      "count": 3,
      "tooltip": "Pick 3 additional courses that count toward the Computing Systems specialization.",
      "courses": new Set([
        "CS-6035",
        "CS-6200",
        "CS-6238",
        "CS-6260",
        "CS-6262",
        "CS-6263",
        "CS-6291",
        "CS-6310",
        "CS-6340",
        "CS-6422",
        "CS-6675",
        "CS-7210",
        "CS-7280",
        "CSE-6220",
        "CS-6211",
        "CS-7400",
        "CS-6264",
        "CS-8803-O08",
        "CS-7295",
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 4,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  },
  "Robotics": {
    "Algorithms": {
      "category": "Algorithms",
      "count": 1,
      "courses": new Set([
        "CS-6515",
        "CSE-6140"
      ])
    },
    "AI/ML": {
      "category": "AI/ML",
      "count": 1,
      "courses": new Set([
        "CS-6601",
        "CS-7641"
      ])
    },
    "Perception": {
      "category": "Perception",
      "count": 1,
      "courses": new Set([
        "CS-6475",
        "CS-6476",
        "CS-7639",
        "CS-7650"
      ])
    },
    "Robotics": {
      "category": "Robotics",
      "count": 1,
      "courses": new Set([
        "CS-7638",
      ])
    },
    "Robotics Elective": {
      "category": "Robotics Elective",
      "count": 1,
      "tooltip": "Pick 1 additional course from Perception or Robotics. The specialization requires 3 total from these sub-areas.",
      "courses": new Set([
        "CS-6475",
        "CS-6476",
        "CS-7639",
        "CS-7650",
        "CS-7638",
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 5,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  },
  "Artificial Intelligence": {
    "Algorithms": {
      "category": "Algorithms",
      "count": 1,
      "courses": new Set([
        "CSE-6140",
        "CS-6300",
        "CS-6515"
      ])
    },
    "AI": {
      "category": "AI",
      "count": 2,
      "courses": new Set([
        "CS-6601",
        "CS-7637",
        "CS-7641"
      ])
    },
    "AI Electives": {
      "category": "AI Electives",
      "count": 2,
      "tooltip": "Pick 2 additional courses that count toward the AI specialization.",
      "courses": new Set([
        "CS-6440",
        "CS-6460",
        "CS-6603",
        "CS-6750",
        "CS-6476",
        "CS-7632",
        "CS-7643",
        "CS-7650",
        "CS-6795",
        "CS-8803"
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 5,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  },
  "Human Computer Interaction": {
    "Mobile": {
      "category": "Mobile",
      "count": 1,
      "courses": new Set([
        "CS-7470"
      ])
    },
    "HCI": {
      "category": "HCI",
      "count": 1,
      "courses": new Set([
        "CS-6750"
      ])
    },
    "Design": {
      "category": "Design",
      "count": 1,
      "courses": new Set([
        "CS-6435",
        "CS-6457",
        "CS-6460",
        "CS-6795",
      ])
    },
    "Interaction": {
      "category": "Interaction",
      "count": 1,
      "courses": new Set([
        "CS-6440",
        "CS-7470",
        "CS-7632"
      ])
    },
    "HCI Elective": {
      "category": "HCI Elective",
      "count": 1,
      "tooltip": "Pick 1 additional course from Design or Interaction. HCI requires 3 total from these sub-areas.",
      "courses": new Set([
        "CS-6435",
        "CS-6457",
        "CS-6460",
        "CS-6795",
        "CS-6440",
        "CS-7470",
        "CS-7632"
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 5,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  },
  "Machine Learning": {
    "Algorithms": {
      "category": "Algorithms",
      "count": 1,
      "courses": new Set([
        "CS-6515",
        "CSE-6140"
      ])
    },
    "ML": {
      "category": "ML",
      "count": 1,
      "courses": new Set([
        "CS-7641",
      ])
    },
    "ML Electives": {
      "category": "ML Electives",
      "count": 3,
      "tooltip": "Pick 3 courses where at least 1/3 of graded content is Machine Learning based.",
      "courses": new Set([
        "CS-6476",
        "CS-6603",
        "CS-7280",
        "CS-7642",
        "CS-7643",
        "CS-7646",
        "CS-7650",
        "CS-8803",
        "CSE-6240",
        "CSE-6242",
        "CSE-6250",
        "ISYE-6416",
        "ISYE-6420",
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 5,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  },
  "Computer Graphics": {
    "Graphics": {
      "category": "Graphics",
      "count": 1,
      "courses": new Set([
        "CS-6491",
        "CS-6457",
        "CS-7496"
      ])
    },
    "Algorithms": {
      "category": "Algorithms",
      "count": 1,
      "courses": new Set([
        "CS-6515"
      ])
    },
    "Graphics Electives": {
      "category": "Graphics Electives",
      "count": 3,
      "tooltip": "Pick 3 additional courses that count toward the Computer Graphics specialization.",
      "courses": new Set([
        "CS-6457",
        "CS-6475",
        "CS-6476",
        "CS-6491",
        "CS-7496"
      ])
    },
    "Electives": {
      "category": "Electives",
      "count": 5,
      "tooltip": "Any OMSCS courses. Note: Maximum 6 credit hours (2 courses) may have a subject code other than CS or CSE.",
      "courses": course_codes
    }
  }
};
