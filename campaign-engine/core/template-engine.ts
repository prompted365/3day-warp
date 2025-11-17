/**
 * Template Engine
 * INDIA TEAM - Dynamic message personalization
 */

import { MessageTemplate, TemplateVariable } from './types';

interface TemplateContext {
  campaign: any;
  recipient: any;
  variant?: any;
  weather?: any;
  custom?: Record<string, any>;
}

interface RenderedMessage {
  subject?: string;
  body: string;
  mediaUrls?: string[];
  callToAction?: {
    text: string;
    url: string;
    trackingCode: string;
  };
}

export class TemplateEngine {
  private templates: Map<string, MessageTemplate>;
  private functions: Map<string, (context: TemplateContext) => any>;

  constructor() {
    this.templates = new Map();
    this.functions = new Map();
    this.initializeBuiltinFunctions();
  }

  /**
   * Render a template with context
   */
  async render(template: MessageTemplate, context: TemplateContext): Promise<RenderedMessage> {
    const rendered: RenderedMessage = {
      body: await this.renderText(template.body, context)
    };

    if (template.subject) {
      rendered.subject = await this.renderText(template.subject, context);
    }

    if (template.mediaUrls) {
      rendered.mediaUrls = await Promise.all(
        template.mediaUrls.map(url => this.renderText(url, context))
      );
    }

    if (template.callToAction) {
      rendered.callToAction = {
        text: await this.renderText(template.callToAction.text, context),
        url: await this.renderText(template.callToAction.url, context),
        trackingCode: template.callToAction.trackingCode
      };
    }

    return rendered;
  }

  /**
   * Render text with variable substitution
   */
  private async renderText(text: string, context: TemplateContext): Promise<string> {
    let result = text;

    // Replace variables with {{variable}} syntax
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const matches = Array.from(text.matchAll(variableRegex));

    for (const match of matches) {
      const variableName = match[1].trim();
      const value = await this.resolveVariable(variableName, context);
      result = result.replace(match[0], value);
    }

    // Process functions with {function(args)} syntax
    const functionRegex = /\{([^}]+)\}/g;
    const functionMatches = Array.from(result.matchAll(functionRegex));

    for (const match of functionMatches) {
      const functionCall = match[1].trim();
      const value = await this.processFunction(functionCall, context);
      result = result.replace(match[0], value);
    }

    return result;
  }

  /**
   * Resolve variable value from context
   */
  private async resolveVariable(variableName: string, context: TemplateContext): Promise<string> {
    const parts = variableName.split('.');
    let value: any = context;

    for (const part of parts) {
      if (value && typeof value === 'object') {
        value = value[part];
      } else {
        value = undefined;
        break;
      }
    }

    return this.formatValue(value);
  }

  /**
   * Process function call
   */
  private async processFunction(functionCall: string, context: TemplateContext): Promise<string> {
    // Parse function name and arguments
    const functionMatch = functionCall.match(/^(\w+)\((.*)\)$/);
    if (!functionMatch) {
      return functionCall;
    }

    const functionName = functionMatch[1];
    const argsString = functionMatch[2];

    // Parse arguments
    const args = argsString ? argsString.split(',').map(arg => arg.trim()) : [];

    // Execute function
    const func = this.functions.get(functionName);
    if (!func) {
      return `[Function ${functionName} not found]`;
    }

    try {
      const result = await func(context);
      return this.formatValue(result);
    } catch (error) {
      return `[Error in ${functionName}: ${error.message}]`;
    }
  }

  /**
   * Format value for output
   */
  private formatValue(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number') {
      return value.toString();
    }

    if (typeof value === 'boolean') {
      return value ? 'true' : 'false';
    }

    if (value instanceof Date) {
      return value.toLocaleDateString();
    }

    if (Array.isArray(value)) {
      return value.join(', ');
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  /**
   * Initialize built-in functions
   */
  private initializeBuiltinFunctions(): void {
    // Date functions
    this.functions.set('now', () => new Date());
    this.functions.set('today', () => new Date().toDateString());
    this.functions.set('tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toDateString();
    });

    // Weather functions
    this.functions.set('weather_temp', (context) => {
      if (context.weather?.temperature) {
        return `${Math.round(context.weather.temperature)}°F`;
      }
      return 'pleasant';
    });

    this.functions.set('weather_condition', (context) => {
      return context.weather?.condition || 'clear';
    });

    // Customer functions
    this.functions.set('first_name', (context) => {
      return context.recipient?.firstName || context.recipient?.name?.split(' ')[0] || 'valued customer';
    });

    this.functions.set('last_name', (context) => {
      return context.recipient?.lastName || context.recipient?.name?.split(' ').slice(1).join(' ') || '';
    });

    this.functions.set('full_name', (context) => {
      return context.recipient?.name || 
             `${context.recipient?.firstName || ''} ${context.recipient?.lastName || ''}`.trim() ||
             'valued customer';
    });

    // Business functions
    this.functions.set('company_name', (context) => {
      return context.recipient?.company || 'your business';
    });

    this.functions.set('service_area', (context) => {
      return context.recipient?.serviceArea || 'your area';
    });

    // Campaign functions
    this.functions.set('campaign_name', (context) => {
      return context.campaign?.name || 'special offer';
    });

    this.functions.set('urgency', (context) => {
      const urgencyLevels = ['limited time', 'while supplies last', 'this week only', 'act now'];
      return urgencyLevels[Math.floor(Math.random() * urgencyLevels.length)];
    });

    // Seasonal functions
    this.functions.set('season', () => {
      const month = new Date().getMonth();
      if (month >= 2 && month <= 4) return 'spring';
      if (month >= 5 && month <= 7) return 'summer';
      if (month >= 8 && month <= 10) return 'fall';
      return 'winter';
    });

    this.functions.set('season_service', (context) => {
      const season = this.functions.get('season')!();
      const services = {
        spring: ['spring cleaning', 'maintenance check', 'seasonal preparation'],
        summer: ['cooling system service', 'summer maintenance', 'heat protection'],
        fall: ['winterization', 'fall cleanup', 'preparation service'],
        winter: ['heating service', 'winter protection', 'cold weather maintenance']
      };
      const seasonServices = services[season as keyof typeof services];
      return seasonServices[Math.floor(Math.random() * seasonServices.length)];
    });

    // Formatting functions
    this.functions.set('currency', (context) => {
      const amount = context.custom?.amount || 0;
      return `$${amount.toFixed(2)}`;
    });

    this.functions.set('phone', (context) => {
      const phone = context.recipient?.phone || '(555) 123-4567';
      return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    });

    // Personalization functions
    this.functions.set('greeting', (context) => {
      const hour = new Date().getHours();
      const name = this.functions.get('first_name')!(context);
      
      if (hour < 12) return `Good morning, ${name}!`;
      if (hour < 17) return `Good afternoon, ${name}!`;
      return `Good evening, ${name}!`;
    });

    this.functions.set('casual_greeting', (context) => {
      const greetings = ['Hi', 'Hey', 'Hello'];
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      const name = this.functions.get('first_name')!(context);
      return `${greeting} ${name}`;
    });

    // Dynamic content functions
    this.functions.set('random_benefit', () => {
      const benefits = [
        'save money',
        'increase efficiency',
        'improve reliability',
        'enhance comfort',
        'ensure safety',
        'prevent problems',
        'extend equipment life'
      ];
      return benefits[Math.floor(Math.random() * benefits.length)];
    });

    this.functions.set('social_proof', () => {
      const proofs = [
        'Join thousands of satisfied customers',
        'Trusted by local businesses',
        'Over 500 5-star reviews',
        'Family-owned and operated',
        'Serving the community for 15+ years'
      ];
      return proofs[Math.floor(Math.random() * proofs.length)];
    });

    // Emergency/urgency functions
    this.functions.set('emergency_time', () => {
      const responses = [
        'within 2 hours',
        'same day',
        'immediately',
        'as soon as possible',
        'right away'
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    });

    this.functions.set('weather_impact', (context) => {
      const condition = context.weather?.condition?.toLowerCase() || 'clear';
      const temp = context.weather?.temperature || 70;
      
      if (condition.includes('rain')) return 'protect your property from water damage';
      if (condition.includes('snow')) return 'prepare for winter conditions';
      if (temp > 85) return 'keep your cooling system running efficiently';
      if (temp < 40) return 'ensure your heating system is working properly';
      return 'maintain your systems for optimal performance';
    });
  }

  /**
   * Register custom function
   */
  registerFunction(name: string, func: (context: TemplateContext) => any): void {
    this.functions.set(name, func);
  }

  /**
   * Get available functions
   */
  getAvailableFunctions(): string[] {
    return Array.from(this.functions.keys());
  }

  /**
   * Validate template
   */
  validateTemplate(template: MessageTemplate): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check required fields
    if (!template.id) {
      errors.push('Template ID is required');
    }

    if (!template.body) {
      errors.push('Template body is required');
    }

    // Check for unresolved variables
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const functionRegex = /\{([^}]+)\}/g;

    const checkText = (text: string, context: string) => {
      const variableMatches = Array.from(text.matchAll(variableRegex));
      for (const match of variableMatches) {
        const variableName = match[1].trim();
        // Could add validation for known variables
      }

      const functionMatches = Array.from(text.matchAll(functionRegex));
      for (const match of functionMatches) {
        const functionCall = match[1].trim();
        const functionMatch = functionCall.match(/^(\w+)\((.*)\)$/);
        if (functionMatch) {
          const functionName = functionMatch[1];
          if (!this.functions.has(functionName)) {
            warnings.push(`Unknown function '${functionName}' in ${context}`);
          }
        }
      }
    };

    checkText(template.body, 'body');
    if (template.subject) {
      checkText(template.subject, 'subject');
    }

    // Check variables definition
    if (template.variables) {
      for (const variable of template.variables) {
        if (!variable.key || !variable.source) {
          errors.push(`Variable ${variable.key} is missing required fields`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
}