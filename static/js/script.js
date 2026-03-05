document.addEventListener("DOMContentLoaded", function () {
const cityInput = document.getElementById("cityInput");
const daysSelect = document.getElementById("daysSelect");
const searchBtn = document.getElementById("searchBtn");
const statusMsg = document.getElementById("statusMsg");

const currentSection = document.getElementById("currentSection");
const forecastSection = document.getElementById("forecastSection");
const forecastGrid = document.getElementById("forecastGrid");

const placeName = document.getElementById("placeName");
const localTime = document.getElementById("localTime");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const conditionIcon = document.getElementById("conditionIcon");

const mapSection = document.getElementById("mapSection");
const coords = document.getElementById("coords");
const appRoot = document.getElementById("appRoot");
const rainLayer = document.getElementById("rainLayer");
const windLayer = document.getElementById("windLayer");

function setStatus(msg) {
    statusMsg.textContent = msg;
}

function classifyWeather(text) {
    const t = text.toLowerCase();

    if (t.includes("rain") || t.includes("drizzle") || t.includes("shower") || t.includes("thunder")) {
        return "rainy";
    }
    if (t.includes("wind")) {
        return "windy";
    }
    if (t.includes("cloud") || t.includes("overcast") || t.includes("fog") || t.includes("mist")) {
        return "cloudy";
    }
    return "sunny";
}

function applyBackground(type) {
    appRoot.classList.remove("sunny", "rainy", "windy", "cloudy");
    appRoot.classList.add(type);

    rainLayer.hidden = type !== "rainy";
    windLayer.hidden = type !== "windy";
}

function renderForecast(days) {
    forecastGrid.innerHTML = "";
    days.forEach(d => {
        const card = document.createElement("div");
        card.className = "card";
        const iconUrl = d.condition_icon.startsWith("//") ? "https:" + d.condition_icon : d.condition_icon;

        card.innerHTML = `
        <strong>${d.date}</strong><br>
        <img src="${iconUrl}" alt="icon">
        <div>${d.condition_text}</div>
        <div>Min: ${d.min_c}°C</div>
        <div>Max: ${d.max_c}°C</div>
        <div>Avg Humidity: ${Math.round(d.humidity)}%</div>
        `;

         forecastGrid.appendChild(card);
  });
}

async function fetchWeather() {
  const city = cityInput.value.trim();
  const days = daysSelect.value;

  if (!city) {
    setStatus("Type a city name first (e.g., Lagos).");
    return;
  }

  setStatus("Loading weather...");
  currentSection.hidden = true;
  forecastSection.hidden = true;
  mapSection.hidden = true;

  try {
    const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}&days=${encodeURIComponent(days)}`);
    const data = await res.json();

    if (!res.ok) {
      setStatus(data?.error ? `${data.error}` : "Something went wrong.");
      return;
    }

    placeName.textContent = `${data.location.name}, ${data.location.country}`;
    localTime.textContent = `Local time: ${data.location.localtime}`;
    temp.textContent = `${data.current.temp_c}°C`;
    condition.textContent = `Condition: ${data.current.condition_text}`;
    humidity.textContent = `Humidity: ${data.current.humidity}%`;
    wind.textContent = `Wind: ${data.current.wind_kph} kph`;

    const iconUrl = data.current.condition_icon.startsWith("//")
      ? "https:" + data.current.condition_icon
      : data.current.condition_icon;

    conditionIcon.src = iconUrl;

    const type = classifyWeather(data.current.condition_text);
    applyBackground(type);

    renderForecast(data.forecast);

    coords.textContent = `Lat: ${data.location.lat}, Lon: ${data.location.lon}`;
    mapSection.hidden = false;

    currentSection.hidden = false;
    forecastSection.hidden = false;

    setStatus("");
  } catch (err) {
    setStatus("Network/server error. Check your internet and try again.");
  }
}

searchBtn.addEventListener("click", fetchWeather);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchWeather();
});

});