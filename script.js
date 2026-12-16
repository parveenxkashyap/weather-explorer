const API_KEY = 'da5cc509bc967933cf9f957a7a06eb9b';

function setStatus(message, isError = false) {
    const statusEl = document.getElementById('statusMessage');
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.style.color = isError ? '#dc2626' : 'inherit';
}

async function getWeather() {
    const cityInput = document.getElementById('city');
    const city = cityInput ? cityInput.value.trim() : '';
    if (!city) {
        setStatus('Please enter a city name.', true);
        return;
    }

    const encodedCity = encodeURIComponent(city);
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${API_KEY}&units=metric`;
    const forecastWeatherUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${API_KEY}&units=metric`;

    setStatus('Loading weather...');

    try {
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastWeatherUrl),
        ]);

        if (!currentResponse.ok) {
            const msg = currentResponse.status === 404
                ? `City "${city}" not found. Please check the spelling.`
                : `Weather service error (${currentResponse.status}).`;
            setStatus(msg, true);
            return;
        }

        const currentData = await currentResponse.json();
        const condition = currentData.weather?.[0]?.main?.toLowerCase() || 'default';
        changeBackground(condition);

        document.getElementById('cityName').textContent = currentData.name;
        document.getElementById('temperature').textContent = `Temperature: ${Math.round(currentData.main.temp)}°C`;
        document.getElementById('description').textContent = currentData.weather?.[0]?.description || '';

        const currentIcon = currentData.weather?.[0]?.icon;
        if (currentIcon) {
            document.querySelector('.current-weather .icon').innerHTML =
                `<img src="https://openweathermap.org/img/wn/${currentIcon}@2x.png" alt="${condition} weather icon">`;
        }

        if (forecastResponse.ok) {
            const forecastData = await forecastResponse.json();
            const forecastDays = document.querySelectorAll('.day');
            forecastDays.forEach((day, index) => {
                const forecast = forecastData.list?.[index * 8];
                if (!forecast) return;
                const forecastIcon = forecast.weather?.[0]?.icon;
                const weekday = new Date(forecast.dt_txt).toLocaleDateString('en-US', { weekday: 'long' });
                day.querySelector('.weekday').textContent = weekday;
                if (forecastIcon) {
                    day.querySelector('.icon').innerHTML =
                        `<img src="https://openweathermap.org/img/wn/${forecastIcon}@2x.png" alt="forecast icon">`;
                }
                day.querySelector('.temp').textContent = `${Math.round(forecast.main.temp)}°C`;
            });
        }

        setStatus('');
    } catch (error) {
        console.error('Error fetching weather data:', error);
        setStatus('Network error while fetching weather data. Please try again.', true);
    }
}

function changeBackground(condition) {
    const body = document.body;
    body.className = '';

    switch (condition) {
        case 'clear':
            body.classList.add('clear');
            break;
        case 'clouds':
            body.classList.add('clouds');
            break;
        case 'rain':
        case 'drizzle':
        case 'thunderstorm':
            body.classList.add('rain');
            break;
        case 'snow':
            body.classList.add('snow');
            break;
        default:
            body.classList.add('default');
            break;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('searchForm');
    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            getWeather();
        });
    }
});
