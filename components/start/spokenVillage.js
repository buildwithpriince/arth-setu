import { nearestVillages } from './answers';

// Finds the village a person said. Returns null when no place, or more than one, has exactly this name,
// because a guess could pick the wrong one. Then the person chooses.
export async function findSpokenVillage(villages, name) {
  const wanted = name.trim().toLowerCase();
  const withThisName = (places) => places.filter((place) => place.name.toLowerCase() === wanted);
  const onlyOne = (places) => (places.length === 1 ? places[0] : null);
  const ours = withThisName(villages);
  if (ours.length > 0) return onlyOne(ours);
  try {
    // Places outside our list, such as towns in other districts. The search knows them.
    const response = await fetch(`/api/villages?q=${encodeURIComponent(name.trim())}`);
    if (!response.ok) return null;
    const found = withThisName((await response.json()).villages);
    // There is a Padra in Rajasthan too. The one near our villages is the one people here mean.
    return onlyOne(found) ?? onlyOne(found.filter((place) => nearestVillages(villages, place).length > 0));
  } catch (error) {
    console.warn('The spoken village could not be searched.', error);
    return null;
  }
}
