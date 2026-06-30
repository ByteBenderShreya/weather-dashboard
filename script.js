const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('cityInput');
const weatherCard = document.getElementById('weatherCard');
const errorMsg = document.getElementById('errorMsg');
const loader = document.getElementById('loader');

async function getCoordinates(city) {
    const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const geoData = await geoResponse.json();
    
    if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Check spelling!');
    }
    return geoData.results[0];
}

async function getWeather(city) {
    try {
        loader.classList.remove('hidden');
        weatherCard.classList.add('hidden');
        errorMsg.classList.add('hidden');

        const { latitude, longitude, name, country } = await getCoordinates(city);

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
        );

        if (!weatherResponse.ok) {
            throw new Error('Failed to fetch weather data. Try again.');
        }

        const weatherData = await weatherResponse.json();
        displayWeather(weatherData, name, country);

    } catch (error) {
        errorMsg.textContent = error.message;
        errorMsg.classList.remove('hidden');
        console.log('Error:', error); // Ye line add ki debugging ke liye
    } finally {
        loader.classList.add('hidden');
    }
}

function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Fog', 51: 'Light drizzle', 61: 'Slight rain', 63: 'Moderate rain',
        80: 'Rain showers', 95: 'Thunderstorm'
    };
    return weatherCodes[code] || 'Unknown';
}

function getWeatherIcon(code) {
    if (code === 0) return 'fa-sun';
    if (code >= 1 && code <= 3) return 'fa-cloud-sun';
    if (code >= 45 && code <= 48) return 'fa-smog';
    if (code >= 51 && code <= 67) return 'fa-cloud-rain';
    if (code >= 71 && code <= 77) return 'fa-snowflake';
    if (code >= 80 && code <= 82) return 'fa-cloud-showers-heavy';
    if (code >= 95) return 'fa-bolt';
    return 'fa-cloud';
}

function displayWeather(data, city, country) {
    const current = data.current;
    document.getElementById('cityName').textContent = `${city}, ${country}`;
    document.getElementById('date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('temperature').textContent = `${Math.round(current.temperature_2m)}°`;
    document.getElementById('description').textContent = getWeatherDescription(current.weather_code);
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('wind').textContent = `${current.wind_speed_10m} km/h`;
    
    const iconClass = getWeatherIcon(current.weather_code);
    document.getElementById('weatherIcon').className = `fas ${iconClass}`;
    
    weatherCard.classList.remove('hidden');
}

// Event Listeners - Ye most important hai
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        errorMsg.textContent = 'Please enter a city name';
        errorMsg.classList.remove('hidden');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
        } else {
            errorMsg.textContent = 'Please enter a city name';
            errorMsg.classList.remove('hidden');
        }
    }
});