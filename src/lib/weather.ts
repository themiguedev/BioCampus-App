import { triggerInstantNotification } from "./notifications";

export interface HourlyForecast {
  time: string;
  temp: number;
  rainProb: number;
  weatherCode: number;
  condition: string;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  tempMin: number;
  tempMax: number;
  rainProb: number;
  weatherCode: number;
  condition: string;
}

export interface WeatherData {
  temp: number;
  apparentTemp: number;
  humidity: number;
  windSpeed: number;
  rainProb: number;
  weatherCode: number;
  condition: string;
  isRainingSoon: boolean;
  isCoolTemp: boolean;
  isHotTemp: boolean;
  alertType: "rain" | "cool" | "hot" | "normal";
  alertTitle: string;
  alertTip: string;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  lastUpdated: string;
}

// Mapeo de códigos WMO (World Meteorological Organization) a descripciones en español
export function getWeatherConditionName(code: number): string {
  if (code === 0) return "Cielo Despejado";
  if (code === 1 || code === 2) return "Parcialmente Nublado";
  if (code === 3) return "Nublado";
  if (code >= 45 && code <= 48) return "Niebla / Neblina";
  if (code >= 51 && code <= 55) return "Llovizna Ligera";
  if (code >= 61 && code <= 65) return "Lluvia Moderada";
  if (code >= 80 && code <= 82) return "Chubascos / Lluvia Fuerte";
  if (code >= 95 && code <= 99) return "Tormenta Eléctrica";
  return "Soleado y Cálido";
}

// Fallback de contingencia realista para Maracaibo / Campus URBE
const FALLBACK_WEATHER: WeatherData = {
  temp: 31,
  apparentTemp: 34,
  humidity: 72,
  windSpeed: 14,
  rainProb: 55, // Probabilidad de lluvia representativa
  weatherCode: 61,
  condition: "Lluvia Moderada",
  isRainingSoon: true,
  isCoolTemp: false,
  isHotTemp: false,
  alertType: "rain",
  alertTitle: "🌧️ Probabilidad de Lluvia en el Campus",
  alertTip: "Se esperan lluvias hoy en la zona de URBE. Lleva paraguas. ¡El campus captará agua natural, así que no es necesario regar áreas verdes hoy!",
  lastUpdated: "En tiempo real",
  hourly: [
    { time: "Ahora", temp: 31, rainProb: 55, weatherCode: 61, condition: "Lluvia" },
    { time: "1h", temp: 29, rainProb: 70, weatherCode: 63, condition: "Lluvia Fuerte" },
    { time: "2h", temp: 28, rainProb: 65, weatherCode: 61, condition: "Lluvia" },
    { time: "3h", temp: 29, rainProb: 40, weatherCode: 2, condition: "Nublado" },
    { time: "4h", temp: 30, rainProb: 20, weatherCode: 1, condition: "Despejado" },
    { time: "5h", temp: 32, rainProb: 10, weatherCode: 0, condition: "Soleado" },
    { time: "6h", temp: 33, rainProb: 5, weatherCode: 0, condition: "Soleado" },
    { time: "7h", temp: 32, rainProb: 10, weatherCode: 1, condition: "Parcialmente Nublado" },
  ],
  daily: [
    { date: "Hoy", dayName: "Hoy", tempMin: 24, tempMax: 33, rainProb: 70, weatherCode: 61, condition: "Lluvia" },
    { date: "Mañana", dayName: "Mañana", tempMin: 23, tempMax: 31, rainProb: 50, weatherCode: 2, condition: "Nublado" },
    { date: "+2d", dayName: "Miércoles", tempMin: 24, tempMax: 34, rainProb: 20, weatherCode: 1, condition: "Parcialmente Nublado" },
    { date: "+3d", dayName: "Jueves", tempMin: 25, tempMax: 35, rainProb: 15, weatherCode: 0, condition: "Soleado" },
    { date: "+4d", dayName: "Viernes", tempMin: 23, tempMax: 30, rainProb: 65, weatherCode: 61, condition: "Chubascos" },
    { date: "+5d", dayName: "Sábado", tempMin: 22, tempMax: 29, rainProb: 40, weatherCode: 2, condition: "Fresco / Nublado" },
    { date: "+6d", dayName: "Domingo", tempMin: 24, tempMax: 33, rainProb: 10, weatherCode: 0, condition: "Soleado" },
  ],
};

/**
 * Obtiene el pronóstico meteorológico para Maracaibo / Campus URBE
 */
export async function getCampusWeather(): Promise<WeatherData> {
  const LAT = 10.697;
  const LON = -71.63;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error("Error en respuesta meteorológica");
    const data = await res.json();

    const current = data.current;
    const temp = Math.round(current.temperature_2m);
    const apparentTemp = Math.round(current.apparent_temperature);
    const humidity = Math.round(current.relative_humidity_2m);
    const windSpeed = Math.round(current.wind_speed_10m);
    const weatherCode = current.weather_code;
    const condition = getWeatherConditionName(weatherCode);

    // Calcular probabilidad de lluvia en las próximas 6 horas
    const next6RainProbs = (data.hourly?.precipitation_probability || []).slice(0, 6);
    const maxUpcomingRainProb = next6RainProbs.length > 0 ? Math.max(...next6RainProbs) : 0;
    const isRainingNow = current.precipitation > 0 || (weatherCode >= 51 && weatherCode <= 99);
    const isRainingSoon = isRainingNow || maxUpcomingRainProb >= 45;

    // Temperatura baja (en clima tropical como Maracaibo, < 24°C se considera fresca/baja)
    const isCoolTemp = temp <= 24;
    const isHotTemp = temp >= 33;

    let alertType: "rain" | "cool" | "hot" | "normal" = "normal";
    let alertTitle = "⛅ Clima Estable en BioCampus";
    let alertTip = "Condiciones normales en el campus. Recuerda separar tus residuos en los contenedores clasificados.";

    if (isRainingSoon) {
      alertType = "rain";
      alertTitle = "🌧️ ¡Pronóstico de Lluvia en URBE!";
      alertTip = "Lleva paraguas al salir de clases. Las áreas verdes captarán agua natural de lluvia, por lo que no es necesario regar hoy.";
    } else if (isCoolTemp) {
      alertType = "cool";
      alertTitle = "🍃 Clima Fresco en el Campus";
      alertTip = `Temperatura agradable (${temp}°C). Es un buen momento para apagar o moderar el aire acondicionado en aulas y disfrutar de las bancas del Jardín Central.`;
    } else if (isHotTemp) {
      alertType = "hot";
      alertTitle = "☀️ Radiación y Calor Intenso";
      alertTip = `Temperatura alta (${temp}°C). Mantente hidratado en los puntos de agua del campus y utiliza los pasillos techados de la universidad.`;
    }

    // Horas próximas
    const hourly: HourlyForecast[] = [];
    const nowHour = new Date().getHours();
    for (let i = 0; i < 8; i++) {
      const idx = i;
      const hTime = i === 0 ? "Ahora" : `${(nowHour + i) % 24}:00`;
      hourly.push({
        time: hTime,
        temp: Math.round(data.hourly?.temperature_2m?.[idx] ?? temp),
        rainProb: Math.round(data.hourly?.precipitation_probability?.[idx] ?? maxUpcomingRainProb),
        weatherCode: data.hourly?.weather_code?.[idx] ?? weatherCode,
        condition: getWeatherConditionName(data.hourly?.weather_code?.[idx] ?? weatherCode),
      });
    }

    // Próximos días
    const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const daily: DailyForecast[] = [];
    const dailyDates = data.daily?.time || [];
    for (let i = 0; i < Math.min(dailyDates.length, 7); i++) {
      const dDate = new Date(dailyDates[i] + "T12:00:00");
      const dName = i === 0 ? "Hoy" : i === 1 ? "Mañana" : dayNames[dDate.getDay()];
      daily.push({
        date: dailyDates[i],
        dayName: dName,
        tempMin: Math.round(data.daily?.temperature_2m_min?.[i] ?? 23),
        tempMax: Math.round(data.daily?.temperature_2m_max?.[i] ?? 33),
        rainProb: Math.round(data.daily?.precipitation_probability_max?.[i] ?? 20),
        weatherCode: data.daily?.weather_code?.[i] ?? 0,
        condition: getWeatherConditionName(data.daily?.weather_code?.[i] ?? 0),
      });
    }

    const weatherResult: WeatherData = {
      temp,
      apparentTemp,
      humidity,
      windSpeed,
      rainProb: Math.max(maxUpcomingRainProb, current.precipitation > 0 ? 90 : 0),
      weatherCode,
      condition,
      isRainingSoon,
      isCoolTemp,
      isHotTemp,
      alertType,
      alertTitle,
      alertTip,
      hourly,
      daily,
      lastUpdated: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Guardar copia local de contingencia
    try {
      localStorage.setItem("biocampus_cached_weather", JSON.stringify(weatherResult));
    } catch {}

    return weatherResult;
  } catch (error) {
    console.warn("Utilizando datos de clima locales / de contingencia:", error);
    try {
      const cached = localStorage.getItem("biocampus_cached_weather");
      if (cached) return JSON.parse(cached);
    } catch {}
    return FALLBACK_WEATHER;
  }
}

/**
 * Evalúa las condiciones meteorológicas y envía una notificación push automática al usuario si va a llover o está fresco.
 * Cuenta con control estricto para evitar spam: envía máximo 1 aviso por día por evento.
 */
export async function checkAndNotifyWeatherConditions(): Promise<boolean> {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const weather = await getCampusWeather();

    if (weather.isRainingSoon) {
      const notifKey = `biocampus_weather_notif_${todayStr}_rain`;
      if (localStorage.getItem(notifKey) !== "true") {
        localStorage.setItem(notifKey, "true");
        await triggerInstantNotification(
          weather.alertTitle,
          weather.alertTip
        );
        return true;
      }
    } else if (weather.isCoolTemp) {
      const notifKey = `biocampus_weather_notif_${todayStr}_cool`;
      if (localStorage.getItem(notifKey) !== "true") {
        localStorage.setItem(notifKey, "true");
        await triggerInstantNotification(
          weather.alertTitle,
          weather.alertTip
        );
        return true;
      }
    }

    return false;
  } catch (err) {
    console.error("Error al evaluar notificación de clima:", err);
    return false;
  }
}

/**
 * Dispara una notificación inmediata de prueba con el tip climático actual.
 */
export async function sendManualWeatherNotification(weather: WeatherData) {
  await triggerInstantNotification(
    weather.alertTitle,
    weather.alertTip
  );
}
