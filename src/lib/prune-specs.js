export function specCourseCodes(specsData) {
  return new Set(
    Object.values(specsData).flatMap((requirements) =>
      Object.values(requirements).flatMap((requirement) => requirement.courses ?? []),
    ),
  );
}

export function pruneSpecs(specsData, offeredCodes) {
  const removedCodes = new Set();

  const keepOffered = (code) => {
    const isOffered = offeredCodes.has(code);
    if (!isOffered) removedCodes.add(code);
    return isOffered;
  };

  const pruneRequirement = (requirement) =>
    requirement.courses ? { ...requirement, courses: requirement.courses.filter(keepOffered) } : requirement;

  const pruned = Object.fromEntries(
    Object.entries(specsData).map(([track, requirements]) => [
      track,
      Object.fromEntries(
        Object.entries(requirements).map(([name, requirement]) => [name, pruneRequirement(requirement)]),
      ),
    ]),
  );

  return { specs: pruned, removedCodes: [...removedCodes].sort() };
}
