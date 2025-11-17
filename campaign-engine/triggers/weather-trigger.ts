/**
 * Weather Trigger Service
 * INDIA TEAM - Weather-based campaign automation
 */

import EventEmitter from 'events';
import axios from 'axios';
import { CampaignTrigger, WeatherTrigger, WeatherThreshold, LocationConfig } from '../core/types';

interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  forecast: ForecastData[];
  alerts: WeatherAlert[];
}

interface ForecastData {
  date: Date;
  tempHigh: number;
  tempLow: number;
  condition: string;
  precipProbability: number;
}

interface WeatherAlert {
  type: string;
  severity: string;
  message: string;
  startTime: Date;
  endTime: Date;
}

interface RegisteredTrigger {
  campaignId: string;
  trigger: CampaignTrigger;
  lastChecked: Date;
  lastTriggered?: Date;
  cooldownMinutes: number;
}

export class WeatherTriggerService extends EventEmitter {
  private apiKey: string;
  private checkInterval: number = 300000; // 5 minutes
  private registeredTriggers: Map<string, RegisteredTrigger[]>;
  private weatherCache: Map<string, { data: WeatherData; timestamp: Date }>;
  private isRunning: boolean = false;
  private checkTimer: NodeJS.Timeout | null = null;

  constructor(apiKey?: string) {
    super();
    this.apiKey = apiKey || process.env.WEATHER_API_KEY || '';
    this.registeredTriggers = new Map();
    this.weatherCache = new Map();
  }

  /**
   * Start the weather monitoring service
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.emit('service:started');

    // Start checking weather
    this.startWeatherChecking();
  }

  /**
   * Stop the weather monitoring service
   */
  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.checkTimer) {
      clearInterval(this.checkTimer);
      this.checkTimer = null;
    }

    this.emit('service:stopped');
  }

  /**
   * Register a campaign for weather triggers
   */
  async registerCampaign(campaignId: string, trigger: CampaignTrigger): Promise<void> {
    const locationKey = this.getLocationKey(trigger);
    
    if (!this.registeredTriggers.has(locationKey)) {
      this.registeredTriggers.set(locationKey, []);
    }

    const triggers = this.registeredTriggers.get(locationKey)!;
    
    // Check if already registered
    const existingIndex = triggers.findIndex(t => 
      t.campaignId === campaignId && 
      JSON.stringify(t.trigger) === JSON.stringify(trigger)
    );

    if (existingIndex >= 0) {
      // Update existing
      triggers[existingIndex] = {
        campaignId,
        trigger,
        lastChecked: new Date(),
        cooldownMinutes: 60 // Default 1 hour cooldown
      };
    } else {
      // Add new
      triggers.push({
        campaignId,
        trigger,
        lastChecked: new Date(),
        cooldownMinutes: 60
      });
    }

    this.emit('trigger:registered', { campaignId, trigger });
  }

  /**
   * Unregister a campaign
   */
  async unregisterCampaign(campaignId: string): Promise<void> {
    for (const [location, triggers] of this.registeredTriggers) {
      const filtered = triggers.filter(t => t.campaignId !== campaignId);
      if (filtered.length > 0) {
        this.registeredTriggers.set(location, filtered);
      } else {
        this.registeredTriggers.delete(location);
      }
    }

    this.emit('trigger:unregistered', { campaignId });
  }

  /**
   * Get current weather for a location
   */
  async getCurrentWeather(location: any): Promise<WeatherData> {
    const cacheKey = this.getCacheKey(location);
    const cached = this.weatherCache.get(cacheKey);

    // Return cached data if fresh (less than 5 minutes old)
    if (cached && (Date.now() - cached.timestamp.getTime()) < 300000) {
      return cached.data;
    }

    // Fetch fresh weather data
    const weatherData = await this.fetchWeatherData(location);
    
    // Cache the data
    this.weatherCache.set(cacheKey, {
      data: weatherData,
      timestamp: new Date()
    });

    return weatherData;
  }

  /**
   * Start the weather checking loop
   */
  private startWeatherChecking(): void {
    this.checkTimer = setInterval(async () => {
      if (!this.isRunning) return;

      try {
        await this.checkAllTriggers();
      } catch (error) {
        this.emit('error', error);
      }
    }, this.checkInterval);

    // Do initial check
    this.checkAllTriggers();
  }

  /**
   * Check all registered triggers
   */
  private async checkAllTriggers(): Promise<void> {
    const locations = Array.from(this.registeredTriggers.keys());
    
    for (const location of locations) {
      try {
        await this.checkLocationTriggers(location);
      } catch (error) {
        this.emit('location:error', { location, error });
      }
    }
  }

  /**
   * Check triggers for a specific location
   */
  private async checkLocationTriggers(locationKey: string): Promise<void> {
    const triggers = this.registeredTriggers.get(locationKey);
    if (!triggers || triggers.length === 0) {
      return;
    }

    // Get weather data for location
    const location = this.parseLocationKey(locationKey);
    const weatherData = await this.getCurrentWeather(location);

    // Check each trigger
    for (const registeredTrigger of triggers) {
      try {
        const shouldTrigger = this.evaluateTrigger(
          registeredTrigger.trigger,
          weatherData,
          registeredTrigger
        );

        if (shouldTrigger) {
          // Check cooldown
          if (this.isInCooldown(registeredTrigger)) {
            continue;
          }

          // Emit trigger event
          this.emit('trigger:activated', {
            campaignId: registeredTrigger.campaignId,
            triggerData: {
              type: registeredTrigger.trigger.type,
              weather: weatherData,
              location: location,
              timestamp: new Date()
            }
          });

          // Update last triggered time
          registeredTrigger.lastTriggered = new Date();
        }

        // Update last checked time
        registeredTrigger.lastChecked = new Date();

      } catch (error) {
        this.emit('trigger:error', {
          campaignId: registeredTrigger.campaignId,
          error
        });
      }
    }
  }

  /**
   * Evaluate if a trigger should fire based on weather data
   */
  private evaluateTrigger(
    trigger: CampaignTrigger,
    weatherData: WeatherData,
    registeredTrigger: RegisteredTrigger
  ): boolean {
    // Check each condition
    for (const condition of trigger.conditions) {
      if (!this.evaluateCondition(condition, weatherData)) {
        return false; // All conditions must be met
      }
    }

    return true;
  }

  /**
   * Evaluate a single trigger condition
   */
  private evaluateCondition(condition: any, weatherData: WeatherData): boolean {
    switch (condition.field) {
      case 'temperature':
        return this.evaluateTemperature(condition, weatherData.temperature);
      
      case 'condition':
        return this.evaluateWeatherCondition(condition, weatherData.condition);
      
      case 'humidity':
        return this.evaluateNumeric(condition, weatherData.humidity);
      
      case 'windSpeed':
        return this.evaluateNumeric(condition, weatherData.windSpeed);
      
      case 'forecast':
        return this.evaluateForecast(condition, weatherData.forecast);
      
      case 'alert':
        return this.evaluateAlert(condition, weatherData.alerts);
      
      default:
        return false;
    }
  }

  /**
   * Evaluate temperature condition
   */
  private evaluateTemperature(condition: any, temperature: number): boolean {
    const value = condition.value;

    switch (condition.operator) {
      case 'greater_than':
        return temperature > value;
      
      case 'less_than':
        return temperature < value;
      
      case 'equals':
        return Math.abs(temperature - value) < 1;
      
      case 'between':
        return temperature >= value[0] && temperature <= value[1];
      
      default:
        return false;
    }
  }

  /**
   * Evaluate weather condition
   */
  private evaluateWeatherCondition(condition: any, current: string): boolean {
    const values = Array.isArray(condition.value) ? condition.value : [condition.value];
    
    switch (condition.operator) {
      case 'equals':
        return values.includes(current.toLowerCase());
      
      case 'contains':
        return values.some(v => current.toLowerCase().includes(v.toLowerCase()));
      
      default:
        return false;
    }
  }

  /**
   * Evaluate numeric condition
   */
  private evaluateNumeric(condition: any, value: number): boolean {
    switch (condition.operator) {
      case 'greater_than':
        return value > condition.value;
      
      case 'less_than':
        return value < condition.value;
      
      case 'equals':
        return value === condition.value;
      
      case 'between':
        return value >= condition.value[0] && value <= condition.value[1];
      
      default:
        return false;
    }
  }

  /**
   * Evaluate forecast condition
   */
  private evaluateForecast(condition: any, forecast: ForecastData[]): boolean {
    // Look at next N days
    const daysAhead = condition.threshold || 3;
    const relevantDays = forecast.slice(0, daysAhead);

    switch (condition.field) {
      case 'temperature_trend':
        return this.evaluateTemperatureTrend(condition, relevantDays);
      
      case 'precipitation':
        return this.evaluatePrecipitation(condition, relevantDays);
      
      default:
        return false;
    }
  }

  /**
   * Evaluate temperature trend
   */
  private evaluateTemperatureTrend(condition: any, forecast: ForecastData[]): boolean {
    if (forecast.length < 2) return false;

    const trend = forecast[forecast.length - 1].tempHigh - forecast[0].tempHigh;

    switch (condition.value) {
      case 'rising':
        return trend > 5; // More than 5 degrees increase
      
      case 'falling':
        return trend < -5; // More than 5 degrees decrease
      
      case 'stable':
        return Math.abs(trend) <= 5;
      
      default:
        return false;
    }
  }

  /**
   * Evaluate precipitation
   */
  private evaluatePrecipitation(condition: any, forecast: ForecastData[]): boolean {
    const avgProbability = forecast.reduce((sum, day) => 
      sum + day.precipProbability, 0
    ) / forecast.length;

    switch (condition.operator) {
      case 'greater_than':
        return avgProbability > condition.value;
      
      case 'less_than':
        return avgProbability < condition.value;
      
      default:
        return false;
    }
  }

  /**
   * Evaluate weather alerts
   */
  private evaluateAlert(condition: any, alerts: WeatherAlert[]): boolean {
    if (alerts.length === 0) {
      return condition.value === 'none';
    }

    switch (condition.field) {
      case 'severity':
        return alerts.some(alert => alert.severity === condition.value);
      
      case 'type':
        return alerts.some(alert => alert.type === condition.value);
      
      default:
        return false;
    }
  }

  /**
   * Check if trigger is in cooldown period
   */
  private isInCooldown(trigger: RegisteredTrigger): boolean {
    if (!trigger.lastTriggered) {
      return false;
    }

    const cooldownMs = trigger.cooldownMinutes * 60 * 1000;
    const timeSinceLastTrigger = Date.now() - trigger.lastTriggered.getTime();

    return timeSinceLastTrigger < cooldownMs;
  }

  /**
   * Fetch weather data from API
   */
  private async fetchWeatherData(location: any): Promise<WeatherData> {
    try {
      // Using OpenWeatherMap API as example
      const { lat, lng } = this.getCoordinates(location);
      const url = `https://api.openweathermap.org/data/2.5/onecall`;
      
      const response = await axios.get(url, {
        params: {
          lat,
          lon: lng,
          appid: this.apiKey,
          units: 'imperial',
          exclude: 'minutely,hourly'
        }
      });

      const data = response.data;

      return {
        temperature: data.current.temp,
        condition: data.current.weather[0].main,
        humidity: data.current.humidity,
        windSpeed: data.current.wind_speed,
        forecast: data.daily.slice(1, 8).map((day: any) => ({
          date: new Date(day.dt * 1000),
          tempHigh: day.temp.max,
          tempLow: day.temp.min,
          condition: day.weather[0].main,
          precipProbability: day.pop * 100
        })),
        alerts: (data.alerts || []).map((alert: any) => ({
          type: alert.event,
          severity: this.mapAlertSeverity(alert.tags),
          message: alert.description,
          startTime: new Date(alert.start * 1000),
          endTime: new Date(alert.end * 1000)
        }))
      };

    } catch (error) {
      // Fallback to mock data for development
      return this.getMockWeatherData(location);
    }
  }

  /**
   * Get mock weather data for development
   */
  private getMockWeatherData(location: any): WeatherData {
    const baseTemp = 75;
    const variation = Math.random() * 20 - 10;

    return {
      temperature: baseTemp + variation,
      condition: ['Clear', 'Cloudy', 'Rain', 'Snow'][Math.floor(Math.random() * 4)],
      humidity: 50 + Math.random() * 40,
      windSpeed: Math.random() * 30,
      forecast: Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() + (i + 1) * 86400000),
        tempHigh: baseTemp + variation + Math.random() * 10,
        tempLow: baseTemp + variation - Math.random() * 10,
        condition: ['Clear', 'Cloudy', 'Rain', 'Snow'][Math.floor(Math.random() * 4)],
        precipProbability: Math.random() * 100
      })),
      alerts: []
    };
  }

  /**
   * Map alert severity from tags
   */
  private mapAlertSeverity(tags: string[]): string {
    if (tags.includes('Extreme')) return 'extreme';
    if (tags.includes('Severe')) return 'high';
    if (tags.includes('Moderate')) return 'medium';
    return 'low';
  }

  /**
   * Get location key for caching
   */
  private getLocationKey(trigger: CampaignTrigger): string {
    // Extract location from trigger conditions
    const locationCondition = trigger.conditions.find(c => c.field === 'location');
    if (locationCondition) {
      return JSON.stringify(locationCondition.value);
    }
    return 'default';
  }

  /**
   * Parse location key back to location object
   */
  private parseLocationKey(key: string): any {
    try {
      return JSON.parse(key);
    } catch {
      return { type: 'default' };
    }
  }

  /**
   * Get cache key for location
   */
  private getCacheKey(location: any): string {
    if (location.coordinates) {
      return `${location.coordinates.lat},${location.coordinates.lng}`;
    }
    return JSON.stringify(location);
  }

  /**
   * Get coordinates from location
   */
  private getCoordinates(location: any): { lat: number; lng: number } {
    if (location.coordinates) {
      return location.coordinates;
    }

    // Default coordinates (would use geocoding in production)
    return { lat: 40.7128, lng: -74.0060 }; // New York
  }
}