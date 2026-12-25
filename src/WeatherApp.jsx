import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import SearchBox from "./SearchBox";
import WeatherInfo from "./WeatherInfo";
import SceneBoundary from "./SceneBoundary";
import { getWeather, isDemo } from "./getWeather";

// three.js is large, so the text appears first and the 3D scene follows.
const WeatherScene = lazy(() => import("./WeatherScene"));

const FIRST_CITY = "Bengaluru";
const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Manali", "Kolkata", "London", "Dubai"];

export default function WeatherApp() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const search = useCallback(async (city) => {
    const request = ++latest.current;
    setError("");
    setLoading(true);
    try {
      const data = await getWeather(city);
      if (request === latest.current) setInfo(data);
      return true;
    } catch (err) {
      if (request === latest.current) setError(err.message);
      return false;
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    search(FIRST_CITY);
  }, [search]);

  const scene = info?.scene ?? "clear";
  const isDay = info?.isDay ?? true;

  return (
    <div className="app" data-scene={scene} data-time={isDay ? "day" : "night"}>
      <div className="stage" aria-hidden="true">
        <SceneBoundary>
          <Suspense fallback={null}>
            <WeatherScene scene={scene} isDay={isDay} windSpeed={info?.windSpeed ?? 2} />
          </Suspense>
        </SceneBoundary>
      </div>

      <header>
        <h1>Weather App</h1>
        <SearchBox onSearch={search} loading={loading} error={error} />
      </header>

      <nav aria-label="Popular cities">
        {CITIES.map((city) => (
          <button
            key={city}
            type="button"
            aria-pressed={info?.city === city}
            onClick={() => search(city)}
          >
            {city}
          </button>
        ))}
      </nav>

      <main aria-busy={loading}>
        {info ? <WeatherInfo info={info} /> : <p className="empty">{loading ? "Checking the sky..." : "Search for a city to see its weather."}</p>}
      </main>

      {isDemo && <p className="note">Preview with sample weather, not live readings.</p>}
    </div>
  );
}
