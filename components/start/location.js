// A phone can need this long for a good position indoors.
const EXACT_WAIT_MS = 15000;
const ROUGH_WAIT_MS = 10000;
// With a bigger error than this, the nearest village may be a wrong one.
const ROUGH_METRES = 1000;

function askOnce(options) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

// Gives { lat, lon, isRough }, or null when the phone gives no position.
export async function findMyPlace() {
  if (!navigator.geolocation) return null;
  try {
    const { coords } = await askOnce({ enableHighAccuracy: true, timeout: EXACT_WAIT_MS, maximumAge: 0 })
      .catch((error) => {
        if (error.code === error.PERMISSION_DENIED) throw error;
        // A rough position, marked as rough, still helps more than none.
        return askOnce({ timeout: ROUGH_WAIT_MS });
      });
    return { lat: coords.latitude, lon: coords.longitude, isRough: coords.accuracy > ROUGH_METRES };
  } catch (error) {
    console.warn('The phone gave no location.', error.message);
    return null;
  }
}
