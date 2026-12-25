# Weather App

A small React app that shows the current weather for any city, using the OpenWeather API.

## Features

- Search by city name
- Temperature, minimum, maximum, humidity and "feels like" values
- Picture and icon that change with the weather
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

- `src/SearchBox.jsx` sends the city name to `/api/weather`.
- `api/weather.js` runs on the server, adds the secret key and calls OpenWeather.
- `src/InfoBox.jsx` shows the result.

Built with React, Vite and Material UI.
