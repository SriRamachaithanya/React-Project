# Weather App

A small React app that shows the current weather for any city, using the OpenWeather API.

## Features

- Search by city name
- A 3D island that changes with the weather: sun, clouds, rain, snow, thunderstorm and mist, by day and by night
- The windmill turns faster when the wind is stronger, and you can drag the island to turn it
- Temperature, "feels like", humidity, wind, visibility, pressure, sunrise and sunset
- Forecast for the next 24 hours
- Works on phones, and stays still for people who turn off animations
- Clear messages while searching and when a city is not found
- The API key stays on the server and is never sent to the browser

## Run it on your computer

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env`
3. Put your OpenWeather key in `.env`. Never commit this file.
4. Start the app: `npm run dev`

## Put it online with Vercel

1. Import this repository in Vercel.
2. Add `OPENWEATHER_API_KEY` under Settings > Environment Variables.
3. Deploy.

## How it works

- `src/getWeather.js` sends the city name to `/api/weather`.
- `api/weather.js` runs on the server, adds the secret key and calls OpenWeather.
- `src/WeatherInfo.jsx` shows the numbers and the forecast.
- `src/WeatherScene.jsx` draws the 3D island.
- `src/sampleWeather.js` holds made-up weather, used only by preview builds made with `VITE_DEMO=true`.

Built with React, Vite, Three.js, React Three Fiber and Lucide icons.
