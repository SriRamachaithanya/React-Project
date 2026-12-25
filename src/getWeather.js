// VITE_DEMO=true builds a preview that uses sample weather instead of the server.
export const isDemo = import.meta.env.VITE_DEMO === "true";

export async function getWeather(city) {
  if (isDemo) {
    const { getSampleWeather } = await import("./sampleWeather");
    return getSampleWeather(city);
  }

  const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new Error(data?.error || "Something went wrong. Please try again.");
  }
  return data;
}
