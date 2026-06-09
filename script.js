
// 和风天气API配置（已替换为你的API_HOST和API_KEY）
const WEATHER_API_KEY = '30adf2d1cd634cbdaed239d5a365905c';
const WEATHER_API_HOST = 'nx63ywbnax.re.qweatherapi.com';
const WEATHER_API_BASE_URL = `https://${WEATHER_API_HOST}/v7`;
const WEATHER_GEO_API_URL = `https://${WEATHER_API_HOST}/geo/v2/city/lookup`; // 城市搜索API

// 页面导航功能
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();
        const page = this.getAttribute('data-page');
        showPage(page);
    });
});

document.getElementById('back-home').addEventListener('click', function (e) {
    e.preventDefault();
    showPage('home');
});

function showPage(page) {
    if (page === 'home') {
        document.getElementById('home-page').style.display = 'block';
        document.getElementById('weather-page').style.display = 'none';
    } else if (page === 'weather') {
        document.getElementById('home-page').style.display = 'none';
        document.getElementById('weather-page').style.display = 'block';
        // 默认加载醴陵天气（直接使用醴陵城市ID：101250303，提升加载速度）
        getWeatherDataByCityId('101250303', '醴陵');
    }
}

// 轮播图功能
let currentSlide = 0;
const slides = document.querySelector('.slider-inner');
const totalSlides = document.querySelectorAll('.slide').length;

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    slides.style.transform = `translateX(-${currentSlide * 100 / totalSlides}%)`;
}

setInterval(nextSlide, 2000);

// 置顶按钮功能
const toTopBtn = document.querySelector('.to-top');

window.addEventListener('scroll', function () {
    if (window.pageYOffset > 300) {
        toTopBtn.classList.add('show');
    } else {
        toTopBtn.classList.remove('show');
    }
});

toTopBtn.addEventListener('click', function () {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// 登录功能相关脚本
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('loginModal');
const closeLogin = document.getElementById('closeLogin');
const loginForm = document.getElementById('loginForm');
const passwordError = document.getElementById('passwordError');

// 显示登录模态框
loginBtn.addEventListener('click', function (e) {
    e.preventDefault();
    loginModal.style.display = 'flex';
});

// 关闭登录模态框
closeLogin.addEventListener('click', function () {
    loginModal.style.display = 'none';
});

// 点击模态框外部区域关闭
window.addEventListener('click', function (e) {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
});

// 登录表单提交处理
loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // 这里应该调用后端API进行验证
    // 以下是模拟登录验证
    if (password === '123456') { // 简单模拟验证
        // 登录成功
        alert(`欢迎回来，${username}！`);
        loginModal.style.display = 'none';
        loginBtn.textContent = username;
        passwordError.style.display = 'none';
    } else {
        // 登录失败
        passwordError.style.display = 'block';
    }
});

// 天气功能相关脚本
const searchBtn = document.getElementById('search-btn');
const citySearch = document.getElementById('city-search');

// 搜索天气（通过城市名）
searchBtn.addEventListener('click', function () {
    const city = citySearch.value.trim();
    if (city) {
        searchCityAndGetWeather(city);
    }
});

// 回车搜索
citySearch.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        const city = citySearch.value.trim();
        if (city) {
            searchCityAndGetWeather(city);
        }
    }
});

// 1. 搜索城市并获取天气（按文档中的城市搜索API格式）
async function searchCityAndGetWeather(cityName) {
    document.querySelector('.loading').style.display = 'block';
    document.getElementById('current-weather').style.display = 'none';
    document.getElementById('forecast').style.display = 'none';

    try {
        // 调用城市搜索API（匹配文档中的接口格式）
        const geoResponse = await fetch(`${WEATHER_GEO_API_URL}?location=${encodeURIComponent(cityName)}&key=${WEATHER_API_KEY}`);
        const geoData = await geoResponse.json();

        if (geoData.code !== '200' || !geoData.location || geoData.location.length === 0) {
            throw new Error('未找到该城市，请检查名称是否正确');
        }

        // 获取第一个匹配城市的ID和名称
        const cityId = geoData.location[0].id;
        const cityRealName = geoData.location[0].name;

        // 2. 根据城市ID获取天气数据
        await getWeatherDataByCityId(cityId, cityRealName);

    } catch (error) {
        console.error('城市搜索失败:', error);
        document.querySelector('.loading').style.display = 'none';
        alert('获取天气失败：' + error.message);
    }
}

// 2. 根据城市ID获取天气数据（优化：直接用ID请求，避免重复搜索）
async function getWeatherDataByCityId(cityId, cityName) {
    document.querySelector('.loading').style.display = 'block';

    try {
        // 并行获取当前天气和未来三天预报
        const [currentWeatherRes, forecastRes] = await Promise.all([
            fetch(`${WEATHER_API_BASE_URL}/weather/now?location=${cityId}&key=${WEATHER_API_KEY}`),
            fetch(`${WEATHER_API_BASE_URL}/weather/3d?location=${cityId}&key=${WEATHER_API_KEY}`)
        ]);

        const currentWeatherData = await currentWeatherRes.json();
        const forecastData = await forecastRes.json();

        // 验证返回状态
        if (currentWeatherData.code !== '200' || !currentWeatherData.now) {
            throw new Error('获取实时天气失败');
        }
        if (forecastData.code !== '200' || !forecastData.daily) {
            throw new Error('获取预报数据失败');
        }

        // 更新当前天气UI
        document.getElementById('current-city').textContent = cityName;
        document.getElementById('current-temp').textContent = `${currentWeatherData.now.temp}°C`;
        document.getElementById('current-desc').textContent = currentWeatherData.now.text;
        document.querySelector('.weather-icon').textContent = getWeatherIcon(currentWeatherData.now.icon);
        document.getElementById('humidity').textContent = `${currentWeatherData.now.humidity}%`;
        document.getElementById('wind-speed').textContent = `${currentWeatherData.now.windSpeed} km/h`;
        document.getElementById('pressure').textContent = `${currentWeatherData.now.pressure} hPa`;
        document.getElementById('visibility').textContent = `${currentWeatherData.now.vis} km`;

        // 更新未来三天预报UI
        const forecastContainer = document.getElementById('forecast');
        forecastContainer.innerHTML = '';
        const threeDayForecast = forecastData.daily.slice(0, 3); // 取前三天

        threeDayForecast.forEach(day => {
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                        <div class="forecast-date">${formatDate(day.fxDate)}</div>
                        <div class="forecast-icon">${getWeatherIcon(day.iconDay)}</div>
                        <div class="forecast-temp">${day.tempMin}°C / ${day.tempMax}°C</div>
                        <div class="forecast-desc">${day.textDay}</div>
                    `;
            forecastContainer.appendChild(forecastItem);
        });

        // 显示天气信息，隐藏加载动画
        document.querySelector('.loading').style.display = 'none';
        document.getElementById('current-weather').style.display = 'flex';
        document.getElementById('forecast').style.display = 'grid';

    } catch (error) {
        console.error('天气数据获取失败:', error);
        document.querySelector('.loading').style.display = 'none';
        alert('获取天气失败：' + error.message);
    }
}

// 天气图标映射（按和风天气标准iconCode）
function getWeatherIcon(iconCode) {
    const iconMap = {
        '100': '☀️', '101': '🌤️', '102': '⛅', '103': '☁️', '104': '☁️',
        '150': '🌙', '151': '☁️', '152': '☁️', '153': '☁️',
        '300': '🌧️', '301': '🌧️', '302': '⛈️', '303': '⛈️', '304': '🌨️',
        '305': '🌧️', '306': '🌧️', '307': '🌧️', '308': '🌧️', '309': '🌧️',
        '310': '🌧️', '311': '🌧️', '312': '🌧️', '313': '🌧️', '314': '🌧️',
        '315': '🌧️', '316': '🌧️', '317': '🌧️', '318': '🌧️', '399': '🌧️',
        '400': '❄️', '401': '❄️', '402': '❄️', '403': '❄️', '404': '🌨️',
        '405': '🌨️', '406': '🌨️', '407': '🌨️', '408': '❄️', '409': '❄️',
        '410': '❄️', '499': '❄️',
        '500': '🌫️', '501': '🌫️', '502': '🌫️', '503': '💨', '504': '💨',
        '507': '💨', '508': '💨', '509': '🌫️', '510': '🌫️', '511': '🌫️',
        '512': '🌫️', '513': '🌫️', '514': '🌫️', '515': '🌫️'
    };
    return iconMap[iconCode] || '☀️';
}

// 日期格式化（YYYY-MM-DD 转 月/日 星期X）
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];
    return `${month}/${day} ${weekDay}`;
}

// 页面加载时默认显示首页
showPage('home');
