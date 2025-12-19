const API_KEY = "https://api.open-meteo.com/v1/forecast";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitBtn = document.getElementById("unitBtn");
const weatherBox = document.getElementById("weatherBox");
const favoritesList = document.getElementById("favoritesList");

const errorModal = document.getElementById("errorModal");
const errorText = document.getElementById("errorText");
const closeModal = document.getElementById("closeModal");

let unit = "C";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

renderFavorites();

searchBtn.addEventListener("click", () => {
    if (cityInput.value.trim()) {
        getCityWeather(cityInput.value.trim());
    }
});

locationBtn.addEventListener("click", getLocationWeather);

unitBtn.addEventListener("click", () => {
    unit = unit === "C" ? "F" : "C";
    unitBtn.textContent = `°${unit}`;
});

closeModal.addEventListener("click", () => {
    errorModal.classList.remove("active");
});

function showError(msg) {
    errorText.textContent = msg;
    errorModal.classList.add("active");
}

async function getCityWeather(city) {
    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
        const geoData = await geoRes.json();

        if (!geoData.results) throw "Ciudad no encontrada";

        const { latitude, longitude, name, country } = geoData.results[0];
        loadWeather(latitude, longitude, name, country);
    } catch (err) {
        showError(err);
    }
}

async function loadWeather(lat, lon, name, country) {
    const res = await fetch(`${API_KEY}?latitude=${lat}&longitude=${lon}&current_weather=true`);
    const data = await res.json();

    let temp = data.current_weather.temperature;
    if (unit === "F") temp = (temp * 9/5) + 32;

    weatherBox.innerHTML = `
        <h2>${name}, ${country}</h2>
        <div class="temp">${Math.round(temp)}°${unit}</div>
        <p>Viento: ${data.current_weather.windspeed} km/h</p>
        <button onclick="addFavorite('${name}')">⭐ Guardar</button>
    `;
}

function getLocationWeather() {
    navigator.geolocation.getCurrentPosition(
        pos => loadWeather(pos.coords.latitude, pos.coords.longitude, "Mi ubicación", ""),
        () => showError("No se pudo obtener la ubicación")
    );
}

function addFavorite(city) {
    if (!favorites.includes(city)) {
        favorites.push(city);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        renderFavorites();
    }
}

function renderFavorites() {
    favoritesList.innerHTML = "";
    if (favorites.length === 0) {
        favoritesList.innerHTML = `<li class="empty">No hay ciudades guardadas</li>`;
        return;
    }

    favorites.forEach(city => {
        const li = document.createElement("li");
        li.textContent = city;
        li.onclick = () => getCityWeather(city);
        favoritesList.appendChild(li);
    });
}
