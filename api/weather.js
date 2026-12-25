// Runs on the server, so the OpenWeather key is never sent to the browser.
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function GET(request) {
  const city = new URL(request.url, "http://localhost").searchParams.get("city")?.trim();
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!city) return json({ error: "Please enter a city name." }, 400);
  if (!apiKey) return json({ error: "The weather service is not set up yet." }, 500);

  try {
    const query = new URLSearchParams({ q: city, appid: apiKey, units: "metric" });
    const response = await fetch(`${API_URL}?${query}`);

    if (response.status === 404) return json({ error: "No such place exists." }, 404);
    if (!response.ok) return json({ error: "The weather service is not working right now." }, 502);

    const data = await response.json();
    return json({
      city: data.name,
      temp: data.main.temp,
      tempMin: data.main.temp_min,
      tempMax: data.main.temp_max,
      humidity: data.main.humidity,
      feelsLike: data.main.feels_like,
      weather: data.weather[0].description,
    });
  } catch {
    return json({ error: "The weather service is not working right now." }, 502);
  }
}
