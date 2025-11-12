import { useState } from "react";
import Weather from "./Weather";
import "./index.css"

function App() {
  const [city, setCity] = useState("");       
  const [submittedCity, setSubmittedCity] = useState(""); 

  const getCityName = () => {
    setSubmittedCity(city);
  };

  return (
    <div className="weather-card">
      <h1>Wpisz miasto, by sprawdzić pogodę</h1>
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="np. Gdańsk"
        className="city-input"
      />
      <button onClick={getCityName} className="submit-btn">Sprawdź</button>

      {submittedCity && <Weather city={submittedCity} />}
    </div>
  );
}

export default App;
