const API_KEY = "43dd3b7c2f81f795c06c9ad868f40553"; 
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityNameEl = document.getElementById("cityName");
const tempEl = document.getElementById("temperature");
const condEl = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const hourlyContainer = document.getElementById("hourlyContainer");
const dailyContainer = document.getElementById("dailyContainer");

const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const uvEl = document.getElementById("uvIndex");
const visibilityEl = document.getElementById("visibility");
const sunriseEl = document.getElementById("sunrise");
const sunsetEl = document.getElementById("sunset");

async function getCurrentWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 401) throw new Error("Invalid or restricted API key.");
    if (res.status === 404) throw new Error("City not found");
    throw new Error(`Current weather failed (${res.status})`);
  }
  return await res.json();
}

async function getForecastByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 401) throw new Error("Invalid or restricted API key.");
    if (res.status === 404) throw new Error("City not found");
    throw new Error(`Forecast fetch failed (${res.status})`);
  }
  return await res.json();
}

async function renderCityWeather(city) {
  try {
    const currentData = await getCurrentWeatherByCity(city);
    const forecastData = await getForecastByCity(city);


    const currentWeather = Array.isArray(currentData.weather) && currentData.weather.length ? currentData.weather[0] : null;

    cityNameEl.textContent = currentData.name || city;
    tempEl.textContent = Number.isFinite(currentData.main?.temp) ? `${Math.round(currentData.main.temp)}°C` : "--°";
    condEl.textContent = currentWeather?.description || "—";
    if (currentWeather?.icon) {
      weatherIcon.src = `https://openweathermap.org/img/wn/${currentWeather.icon}@2x.png`;
      weatherIcon.style.display = "";
    } else {
      weatherIcon.removeAttribute("src");
      weatherIcon.style.display = "none";
    }

    hourlyContainer.innerHTML = "";
    if (Array.isArray(forecastData.list)) {
      forecastData.list.slice(0, 4).forEach(item => {
        const el = document.createElement("div");
        el.className = "hourly-card";
        const time = new Date(item.dt * 1000).toLocaleTimeString([], {hour: '2-digit'});
        const hourIcon = Array.isArray(item.weather) && item.weather[0]?.icon ? item.weather[0].icon : null;
        el.innerHTML = `
        <div>${time}</div>
        ${hourIcon ? `<img src="https://openweathermap.org/img/wn/${hourIcon}.png" alt="">` : ""}
        <div>${Number.isFinite(item.main?.temp) ? Math.round(item.main.temp) + '°C' : '--°'}</div>
      `;
        hourlyContainer.appendChild(el);
      });
    }

    dailyContainer.innerHTML = "";
    if (Array.isArray(forecastData.list)) {
      const byDay = {};
      forecastData.list.forEach(item => {
        const d = new Date(item.dt * 1000);
        const key = d.toISOString().slice(0,10);
        const max = item.main?.temp_max;
        const min = item.main?.temp_min;
        if (!byDay[key]) {
          byDay[key] = { max: -Infinity, min: Infinity, icon: item.weather?.[0]?.icon || null, middayScore: Math.abs(d.getHours() - 12) };
        }
        byDay[key].max = Number.isFinite(max) ? Math.max(byDay[key].max, max) : byDay[key].max;
        byDay[key].min = Number.isFinite(min) ? Math.min(byDay[key].min, min) : byDay[key].min;
        const score = Math.abs(d.getHours() - 12);
        if (score < byDay[key].middayScore && item.weather?.[0]?.icon) {
          byDay[key].icon = item.weather[0].icon;
          byDay[key].middayScore = score;
        }
      });

      Object.keys(byDay).slice(0, 7).forEach(key => {
        const el = document.createElement("div");
        el.className = "daily-card";
        const dt = new Date(key);
        const label = dt.toLocaleDateString("en-US", { weekday: "short" });
        const info = byDay[key];
        el.innerHTML = `
        <div>${label}</div>
        ${info.icon ? `<img src="https://openweathermap.org/img/wn/${info.icon}.png" alt="">` : ""}
        <div>${Number.isFinite(info.max) ? Math.round(info.max) : '--'}° / ${Number.isFinite(info.min) ? Math.round(info.min) : '--'}°</div>
      `;
        dailyContainer.appendChild(el);
      });
    }

    humidityEl.textContent = Number.isFinite(currentData.main?.humidity) ? `${currentData.main.humidity}%` : "--%";
    windEl.textContent = Number.isFinite(currentData.wind?.speed) ? `${currentData.wind.speed} m/s` : "-- m/s";
    pressureEl.textContent = Number.isFinite(currentData.main?.pressure) ? `${currentData.main.pressure} hPa` : "-- hPa";
    uvEl.textContent = "--"; 
    visibilityEl.textContent = Number.isFinite(currentData.visibility) ? `${(currentData.visibility / 1000).toFixed(1)} km` : "-- km";
    sunriseEl.textContent = currentData.sys?.sunrise ? new Date(currentData.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "--";
    sunsetEl.textContent = currentData.sys?.sunset ? new Date(currentData.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "--";

  } catch (err) {
    alert("Error: " + err.message);
    console.error(err);
  }
}

searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim()) renderCityWeather(cityInput.value.trim());
});


cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchBtn.click();
  }
});


renderCityWeather("Mumbai");
