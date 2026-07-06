// Standard donor-to-recipient blood compatibility rules.
// donateTo[X] = list of recipient blood groups a donor with group X can give to.
export const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

export const DONATE_TO = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

/**
 * Given a recipient's blood group, return every donor blood group
 * that is compatible (i.e. could legally/medically donate to them).
 */
export function compatibleDonorGroups(recipientGroup) {
  return BLOOD_GROUPS.filter((donorGroup) =>
    DONATE_TO[donorGroup].includes(recipientGroup)
  );
}

/**
 * Rank a list of donors for a given request: compatible + available first,
 * same city ranked above others, incompatible donors excluded entirely.
 */
export function matchDonors(donors, request) {
  const compatible = compatibleDonorGroups(request.bloodGroup);
  return donors
    .filter((d) => d.available && compatible.includes(d.bloodGroup))
    .sort((a, b) => {
      const aCity = a.city === request.city ? 0 : 1;
      const bCity = b.city === request.city ? 0 : 1;
      return aCity - bCity;
    });
}

/**
 * A donor should be auto-marked unavailable for ~90 days after donating,
 * matching standard whole-blood donation guidance.
 */
export function isEligibleToDonate(lastDonatedAt, minDaysBetweenDonations = 90) {
  if (!lastDonatedAt) return true;
  const last = new Date(lastDonatedAt);
  const daysSince = (Date.now() - last.getTime()) / (1000 * 60 * 60 * 24);
  return daysSince >= minDaysBetweenDonations;
}
