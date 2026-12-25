// Runs on the server, so the OpenWeather key is never sent to the browser.
const API_URL = "https://api.openweathermap.org/data/2.5";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// OpenWeather condition codes: https://openweathermap.org/weather-conditions
function sceneFor(id) {
  if (id < 300) return "thunder";
  if (id < 600) return "rain";
  if (id < 700) return "snow";
  if (id < 800) return "mist";
  return id <= 801 ? "clear" : "clouds";
}

function condition({ id, icon, description }) {
  return { scene: sceneFor(id), isDay: icon.endsWith("d"), description };
}

// The forecast is an extra: if it fails, the current weather is still shown.
async function getForecast(query) {
  try {
    const response = await fetch(`${API_URL}/forecast?${query}&cnt=8`);
    if (!response.ok) return [];
    const { list } = await response.json();
    return list.map((item) => ({
      time: item.dt,
      temp: item.main.temp,
      rainChance: item.pop,
      ...condition(item.weather[0]),
    }));
  } catch {
    return [];
  }
}

export async function GET(request) {
  const city = new URL(request.url, "http://localhost").searchParams.get("city")?.trim();
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!city) return json({ error: "Please enter a city name." }, 400);
  if (!apiKey) return json({ error: "The weather service is not set up yet." }, 500);

  try {
    const query = new URLSearchParams({ q: city, appid: apiKey, units: "metric" });
    const [response, forecast] = await Promise.all([
      fetch(`${API_URL}/weather?${query}`),
      getForecast(query),
    ]);

    if (response.status === 404) return json({ error: "No such place exists." }, 404);
    if (!response.ok) return json({ error: "The weather service is not working right now." }, 502);

    const data = await response.json();
    return json({
      city: data.name,
      country: data.sys.country,
      time: data.dt,
      timezone: data.timezone,
      temp: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      visibility: data.visibility,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      ...condition(data.weather[0]),
      forecast,
    });
  } catch {
    return json({ error: "The weather service is not working right now." }, 502);
  }
}
