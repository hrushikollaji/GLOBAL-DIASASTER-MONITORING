// Real-time Disaster API Integration

export interface EarthquakeData {
  id: string;
  magnitude: number;
  location: string;
  latitude: number;
  longitude: number;
  depth: number;
  time: string;
  url: string;
}

export interface WeatherData {
  temperature: number;
  rainfall: number;
  windSpeed: number;
  humidity: number;
  description: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
}

export interface WildfireData {
  id: string;
  latitude: number;
  longitude: number;
  brightness: number;
  confidence: number;
  time: string;
}

// USGS Earthquake API
export async function fetchEarthquakes(): Promise<EarthquakeData[]> {
  try {
    const response = await fetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson'
    );
    const data = await response.json();
    
    return data.features.map((feature: any) => ({
      id: feature.id,
      magnitude: feature.properties.mag,
      location: feature.properties.place,
      latitude: feature.geometry.coordinates[1],
      longitude: feature.geometry.coordinates[0],
      depth: feature.geometry.coordinates[2],
      time: new Date(feature.properties.time).toISOString(),
      url: feature.properties.url,
    }));
  } catch (error) {
    console.error('Error fetching earthquakes:', error);
    return [];
  }
}

// OpenWeatherMap API
export async function fetchWeatherData(
  lat: number,
  lon: number,
  apiKey: string
): Promise<WeatherData | null> {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
    );
    const data = await response.json();
    
    const rainfall = data.rain?.['1h'] || 0;
    const windSpeed = data.wind?.speed || 0;
    
    // Calculate risk level based on weather conditions
    let riskLevel: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    
    if (rainfall > 50 || windSpeed > 25) {
      riskLevel = 'critical';
    } else if (rainfall > 25 || windSpeed > 15) {
      riskLevel = 'high';
    } else if (rainfall > 10 || windSpeed > 10) {
      riskLevel = 'moderate';
    }
    
    return {
      temperature: data.main.temp,
      rainfall,
      windSpeed,
      humidity: data.main.humidity,
      description: data.weather[0].description,
      riskLevel,
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return null;
  }
}

// NASA FIRMS Wildfire API (using public data)
export async function fetchWildfires(): Promise<WildfireData[]> {
  try {
    // Using NASA FIRMS public data endpoint
    // Note: For production, you'll need to register for an API key at https://firms.modaps.eosdis.nasa.gov/api/
    const response = await fetch(
      'https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Global_24h.csv'
    );
    const csvText = await response.text();
    
    // Parse CSV
    const lines = csvText.split('\n');
    const headers = lines[0].split(',');
    
    const wildfires: WildfireData[] = [];
    
    for (let i = 1; i < Math.min(lines.length, 1000); i++) {
      const values = lines[i].split(',');
      if (values.length < 5) continue;
      
      const latitude = parseFloat(values[0]);
      const longitude = parseFloat(values[1]);
      const brightness = parseFloat(values[2]);
      const confidence = parseFloat(values[8] || '0');
      const acqDate = values[5];
      const acqTime = values[6];
      
      if (!isNaN(latitude) && !isNaN(longitude)) {
        wildfires.push({
          id: `fire-${i}`,
          latitude,
          longitude,
          brightness,
          confidence,
          time: `${acqDate} ${acqTime}`,
        });
      }
    }
    
    return wildfires;
  } catch (error) {
    console.error('Error fetching wildfires:', error);
    return [];
  }
}

// Calculate severity color based on magnitude/intensity
export function getSeverityColor(value: number, type: 'earthquake' | 'weather' | 'fire'): string {
  switch (type) {
    case 'earthquake':
      if (value >= 7) return '#FF4444'; // Critical
      if (value >= 5.5) return '#FF8C42'; // High
      if (value >= 4) return '#FFD93D'; // Moderate
      return '#00FF88'; // Low
      
    case 'weather':
      // Based on risk level
      return '#FFD93D'; // Default moderate
      
    case 'fire':
      if (value >= 400) return '#FF4444'; // High brightness
      if (value >= 350) return '#FF8C42';
      return '#FFD93D';
      
    default:
      return '#00D9FF';
  }
}

// Calculate risk level text
export function getRiskLevel(value: number, type: 'earthquake' | 'weather' | 'fire'): string {
  switch (type) {
    case 'earthquake':
      if (value >= 7) return 'Critical';
      if (value >= 5.5) return 'High';
      if (value >= 4) return 'Moderate';
      return 'Low';
      
    case 'fire':
      if (value >= 400) return 'High';
      if (value >= 350) return 'Moderate';
      return 'Low';
      
    default:
      return 'Moderate';
  }
}
