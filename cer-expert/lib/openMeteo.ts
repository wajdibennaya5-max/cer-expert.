/**
 * Module "Météo GPS" : géolocalise l'utilisateur puis interroge l'API
 * Open-Meteo (gratuite, sans clé) pour pré-remplir la météo du Journal.
 */

export interface GpsWeatherResult {
  temperatureC: number;
  weatherCode: number;
  ensoleille: boolean;
  nuageux: boolean;
  pluvieux: boolean;
  venteux: boolean;
  windSpeedKmh: number;
}

function classifyWeatherCode(code: number, windKmh: number) {
  // Codes WMO (Open-Meteo) regroupés vers les 4 booléens de l'Excel d'origine.
  const ensoleille = code === 0 || code === 1;
  const nuageux = code === 2 || code === 3 || (code >= 45 && code <= 48);
  const pluvieux = (code >= 51 && code <= 67) || (code >= 80 && code <= 99);
  const venteux = windKmh >= 30;
  return { ensoleille, nuageux, pluvieux, venteux };
}

export function getBrowserLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("La géolocalisation n'est pas disponible sur cet appareil."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
    });
  });
}

export async function fetchGpsWeather(lat: number, lon: number): Promise<GpsWeatherResult> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Impossible de récupérer la météo (Open-Meteo).");
  const data = await res.json();
  const current = data.current;
  const flags = classifyWeatherCode(current.weather_code, current.wind_speed_10m);
  return {
    temperatureC: current.temperature_2m,
    weatherCode: current.weather_code,
    windSpeedKmh: current.wind_speed_10m,
    ...flags,
  };
}
