import {
  Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Droplets, Eye, Gauge, Moon, Sun, Sunrise, Sunset, Wind,
} from "lucide-react";

const ICONS = { clouds: Cloud, mist: CloudFog, thunder: CloudLightning, rain: CloudRain, snow: CloudSnow };

function ConditionIcon({ scene, isDay }) {
  const Icon = ICONS[scene] ?? (isDay ? Sun : Moon);
  return <Icon size={24} strokeWidth={1.8} aria-hidden="true" />;
}

// Shows the clock of the searched city, not of the person looking.
function localTime(seconds, timezone, options) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options }).format((seconds + timezone) * 1000);
}

const degrees = (value) => `${Math.round(value) || 0}°`;

function Detail({ icon, label, value }) {
  const Icon = icon;
  return (
    <div>
      <dt><Icon size={18} aria-hidden="true" /> {label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Forecast({ forecast, timezone }) {
  const temps = forecast.map((item) => item.temp);
  const max = Math.max(...temps);
  const range = max - Math.min(...temps) || 1;

  return (
    <section className="forecast">
      <h3>Next 24 hours</h3>
      <ol>
        {forecast.map((item) => (
          <li key={item.time}>
            <span>{localTime(item.time, timezone, { hour: "numeric", hour12: true })}</span>
            <ConditionIcon scene={item.scene} isDay={item.isDay} />
            <strong style={{ "--drop": (max - item.temp) / range }}>{degrees(item.temp)}</strong>
            <span className="chance">
              <Droplets size={14} aria-hidden="true" /> {Math.round(item.rainChance * 100)}%
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function WeatherInfo({ info }) {
  const time = (seconds) => localTime(seconds, info.timezone, { hour: "numeric", minute: "2-digit", hour12: true });
  const details = [
    [Droplets, "Humidity", `${info.humidity}%`],
    [Wind, "Wind", `${Math.round(info.windSpeed * 3.6)} km/h`],
    // OpenWeather sometimes leaves visibility out.
    [Eye, "Visibility", info.visibility == null ? "Not known" : `${+(info.visibility / 1000).toFixed(1)} km`],
    [Gauge, "Pressure", `${info.pressure} hPa`],
    [Sunrise, "Sunrise", time(info.sunrise)],
    [Sunset, "Sunset", time(info.sunset)],
  ];

  return (
    <>
      <section className="now" aria-live="polite">
        <h2>{info.city}, {info.country}</h2>
        <p>{localTime(info.time, info.timezone, { weekday: "long", hour: "numeric", minute: "2-digit", hour12: true })}</p>
        <p className="temp">{degrees(info.temp)}</p>
        <p className="description">{info.description}</p>
        <p>Feels like {degrees(info.feelsLike)}</p>
      </section>

      <div className="panels">
        {info.forecast.length > 0 && <Forecast forecast={info.forecast} timezone={info.timezone} />}
        <dl className="details">
          {details.map(([icon, label, value]) => (
            <Detail key={label} icon={icon} label={label} value={value} />
          ))}
        </dl>
      </div>
    </>
  );
}
