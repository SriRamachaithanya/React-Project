// Made-up weather for the preview build. The real app never uses this file.
const HOUR = 3600;
const IST = 5.5 * HOUR;

// [scene, description, local hour, temp, feels like, humidity, wind m/s, visibility m, UTC offset, country]
const samples = {
  Bengaluru: ["clear", "clear sky", 10, 26, 27, 48, 3.1, 10000, IST, "IN"],
  Mumbai: ["rain", "moderate rain", 16, 28, 33, 88, 7.4, 4000, IST, "IN"],
  Delhi: ["mist", "mist", 8, 14, 13, 91, 1.4, 900, IST, "IN"],
  Manali: ["snow", "light snow", 13, -2, -6, 84, 2.8, 2500, IST, "IN"],
  Kolkata: ["thunder", "thunderstorm with rain", 18, 27, 31, 90, 10.2, 3000, IST, "IN"],
  London: ["clouds", "overcast clouds", 12, 9, 6, 76, 5.6, 10000, 0, "GB"],
  Dubai: ["clear", "clear sky", 21, 23, 23, 55, 3.9, 10000, 4 * HOUR, "AE"],
};

export async function getSampleWeather(name) {
  const city = Object.keys(samples).find((key) => key.toLowerCase() === name.trim().toLowerCase());
  if (!city) {
    throw new Error(`This preview only has ${Object.keys(samples).join(", ")}.`);
  }

  const [scene, description, hour, temp, feelsLike, humidity, windSpeed, visibility, timezone, country] = samples[city];
  const midnight = Date.UTC(2026, 11, 25) / 1000 - timezone;
  const time = midnight + hour * HOUR;
  const daylight = (h) => h % 24 >= 6 && h % 24 < 18;
  const warmth = (h) => Math.cos(((h - 14) / 12) * Math.PI) * 3.5;
  const wet = ["rain", "snow", "thunder"].includes(scene);

  return {
    city, country, time, timezone, temp, feelsLike, humidity, windSpeed, visibility,
    pressure: 1012, scene, description, isDay: daylight(hour) || hour === 18,
    sunrise: midnight + 6.4 * HOUR,
    sunset: midnight + 18.1 * HOUR,
    forecast: Array.from({ length: 8 }, (_, i) => {
      const h = hour + (i + 1) * 3;
      const clearing = wet && i > 4;
      return {
        time: midnight + h * HOUR,
        temp: temp + warmth(h) - warmth(hour),
        rainChance: wet ? [0.9, 0.85, 0.7, 0.6, 0.45, 0.25, 0.15, 0.1][i] : 0,
        scene: clearing ? "clouds" : scene,
        description,
        isDay: daylight(h),
      };
    }),
  };
}
