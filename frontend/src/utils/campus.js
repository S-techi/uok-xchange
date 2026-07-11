export const campusLabels = {
  main: 'Main Campus',
  kericho_town: 'Town Campus',
  kapkatet: 'Kapkatet Campus'
};

export function getCampusLabel(value) {
  return campusLabels[value] || value;
}