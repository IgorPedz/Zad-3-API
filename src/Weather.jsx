import { useEffect, useState } from "react";

const Weather = ({ city }) => {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getCloudEmoji = (cloudPercent) => {
    if (cloudPercent <= 10) return "☀️";
    if (cloudPercent <= 30) return "🌤️";
    if (cloudPercent <= 60) return "⛅";
    if (cloudPercent <= 90) return "🌥️";
    return "☁️";
  };

  const degToCompass = (deg) => {
    const directions = [
      "N", "NNE", "NE", "ENE",
      "E", "ESE", "SE", "SSE",
      "S", "SSW", "SW", "WSW",
      "W", "WNW", "NW", "NNW"
    ];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  };

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        setError(null);

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error("Nie znaleziono miasta");
        }

        const cityData =
          geoData.results.find(
            (c) => c.name.toLowerCase() === city.toLowerCase()
          ) || geoData.results[0];

        const { latitude, longitude, name, country } = cityData;

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,wind_speed_10m,relative_humidity_2m,cloud_cover,wind_direction_10m&timezone=auto`;
        const weatherRes = await fetch(weatherUrl);
        const weatherJson = await weatherRes.json();

        const {
          time,
          temperature_2m,
          rain,
          wind_speed_10m,
          relative_humidity_2m,
          cloud_cover,
          wind_direction_10m
        } = weatherJson.hourly;

        const now = new Date();
        const today = now.toISOString().split("T")[0];

        const todayData = time
          .map((t, i) => ({
            time: new Date(t),
            temp: temperature_2m[i],
            rain: rain[i],
            wind: wind_speed_10m[i],
            humidity: relative_humidity_2m[i],
            clouds: cloud_cover[i],
            direction: wind_direction_10m[i],
          }))
          .filter(
            (entry) =>
              entry.time.toISOString().startsWith(today) &&
              entry.time >= now 
          );

        setForecast({ city: name, country, hours: todayData });
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Nie udało się pobrać danych pogodowych.");
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  if (loading) return <p>Pobieram pogodę... 🌦️</p>;
  if (error) return <p>{error}</p>;
  if (!forecast.hours || forecast.hours.length === 0)
    return <p>Brak danych od bieżącej godziny.</p>;

  return (
    <div className="daily-weather">
      <h2>
        Prognoza godzinowa dla {forecast.city}
      </h2>

      <table className="weather-table">
        <thead>
          <tr>
            <th>Godzina</th>
            <th>🌡️ Temp (°C)</th>
            <th>💧 Wilg. (%)</th>
            <th>🌧️ Opady (mm)</th>
            <th>💨 Wiatr (km/h)</th>
            <th>Kierunek</th>
            <th>🌥️ Zachmurzenie</th>
          </tr>
        </thead>
        <tbody>
          {forecast.hours.map((h, idx) => (
            <tr key={idx}>
              <td>{h.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
              <td>{h.temp.toFixed(1)}</td>
              <td>{h.humidity.toFixed(0)}</td>
              <td>{h.rain.toFixed(1)}</td>
              <td>{h.wind.toFixed(1)}</td>
              <td>{degToCompass(h.direction)}</td>
              <td>
                {getCloudEmoji(h.clouds)} {h.clouds}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Weather;
