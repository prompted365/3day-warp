/**
 * Segment Engine
 * INDIA TEAM - Smart audience segmentation
 */

import { AudienceSegment, SegmentCriteria } from './types';

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  industry?: string;
  location?: {
    city: string;
    state: string;
    zipCode: string;
    coordinates?: { lat: number; lng: number };
  };
  tags: string[];
  lastServiceDate?: Date;
  totalSpent: number;
  serviceHistory: ServiceRecord[];
  preferences: CustomerPreferences;
  createdAt: Date;
  updatedAt: Date;
}

interface ServiceRecord {
  id: string;
  date: Date;
  type: string;
  value: number;
  notes?: string;
}

interface CustomerPreferences {
  communicationChannel: 'sms' | 'email' | 'phone';
  frequency: 'daily' | 'weekly' | 'monthly';
  optOut: boolean;
  interests: string[];
}

export class SegmentEngine {
  private customers: Map<string, Customer>;

  constructor() {
    this.customers = new Map();
    this.initializeSampleData();
  }

  /**
   * Get audience based on segment criteria
   */
  async getAudience(segment: AudienceSegment): Promise<Customer[]> {
    const allCustomers = Array.from(this.customers.values());
    
    const filtered = allCustomers.filter(customer => 
      this.matchesSegment(customer, segment)
    );

    return filtered;
  }

  /**
   * Create dynamic segment
   */
  async createSegment(
    name: string,
    criteria: SegmentCriteria[],
    tags: string[] = []
  ): Promise<AudienceSegment> {
    const customers = await this.getCustomersByCriteria(criteria);
    
    const segment: AudienceSegment = {
      id: this.generateSegmentId(),
      name,
      criteria,
      estimatedSize: customers.length,
      tags
    };

    return segment;
  }

  /**
   * Get customers by criteria
   */
  private async getCustomersByCriteria(criteria: SegmentCriteria[]): Promise<Customer[]> {
    const allCustomers = Array.from(this.customers.values());
    
    return allCustomers.filter(customer => {
      // All criteria must match (AND logic by default)
      return criteria.every(criterion => 
        this.matchesCriterion(customer, criterion)
      );
    });
  }

  /**
   * Check if customer matches segment
   */
  private matchesSegment(customer: Customer, segment: AudienceSegment): boolean {
    // Check if customer is opted out
    if (customer.preferences.optOut) {
      return false;
    }

    // Check segment criteria
    return segment.criteria.every(criterion => 
      this.matchesCriterion(customer, criterion)
    );
  }

  /**
   * Check if customer matches individual criterion
   */
  private matchesCriterion(customer: Customer, criterion: SegmentCriteria): boolean {
    const fieldValue = this.getFieldValue(customer, criterion.field);
    
    switch (criterion.operator) {
      case 'equals':
        return fieldValue === criterion.value;
      
      case 'not_equals':
        return fieldValue !== criterion.value;
      
      case 'contains':
        return String(fieldValue).toLowerCase().includes(String(criterion.value).toLowerCase());
      
      case 'not_contains':
        return !String(fieldValue).toLowerCase().includes(String(criterion.value).toLowerCase());
      
      case 'greater_than':
        return Number(fieldValue) > Number(criterion.value);
      
      case 'less_than':
        return Number(fieldValue) < Number(criterion.value);
      
      case 'greater_equal':
        return Number(fieldValue) >= Number(criterion.value);
      
      case 'less_equal':
        return Number(fieldValue) <= Number(criterion.value);
      
      case 'in':
        return Array.isArray(criterion.value) && criterion.value.includes(fieldValue);
      
      case 'not_in':
        return Array.isArray(criterion.value) && !criterion.value.includes(fieldValue);
      
      case 'starts_with':
        return String(fieldValue).toLowerCase().startsWith(String(criterion.value).toLowerCase());
      
      case 'ends_with':
        return String(fieldValue).toLowerCase().endsWith(String(criterion.value).toLowerCase());
      
      case 'is_empty':
        return !fieldValue || fieldValue === '';
      
      case 'is_not_empty':
        return fieldValue && fieldValue !== '';
      
      case 'date_before':
        return new Date(fieldValue) < new Date(criterion.value);
      
      case 'date_after':
        return new Date(fieldValue) > new Date(criterion.value);
      
      case 'date_between':
        if (!Array.isArray(criterion.value) || criterion.value.length !== 2) {
          return false;
        }
        const date = new Date(fieldValue);
        return date >= new Date(criterion.value[0]) && date <= new Date(criterion.value[1]);
      
      case 'has_tag':
        return customer.tags.includes(String(criterion.value));
      
      case 'not_has_tag':
        return !customer.tags.includes(String(criterion.value));
      
      default:
        return false;
    }
  }

  /**
   * Get field value from customer object
   */
  private getFieldValue(customer: Customer, field: string): any {
    const parts = field.split('.');
    let value: any = customer;

    for (const part of parts) {
      if (value && typeof value === 'object') {
        value = value[part];
      } else {
        return undefined;
      }
    }

    return value;
  }

  /**
   * Get segment suggestions based on customer data
   */
  async getSegmentSuggestions(): Promise<Array<{
    name: string;
    description: string;
    criteria: SegmentCriteria[];
    estimatedSize: number;
    useCase: string;
  }>> {
    const suggestions = [];

    // High-value customers
    const highValueCriteria: SegmentCriteria[] = [{
      field: 'totalSpent',
      operator: 'greater_than',
      value: 5000,
      logic: 'AND'
    }];
    const highValueCustomers = await this.getCustomersByCriteria(highValueCriteria);
    
    suggestions.push({
      name: 'High-Value Customers',
      description: 'Customers who have spent more than $5,000',
      criteria: highValueCriteria,
      estimatedSize: highValueCustomers.length,
      useCase: 'Premium service offers and loyalty programs'
    });

    // Recent customers
    const recentCriteria: SegmentCriteria[] = [{
      field: 'lastServiceDate',
      operator: 'date_after',
      value: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      logic: 'AND'
    }];
    const recentCustomers = await this.getCustomersByCriteria(recentCriteria);
    
    suggestions.push({
      name: 'Recent Customers',
      description: 'Customers serviced within the last 30 days',
      criteria: recentCriteria,
      estimatedSize: recentCustomers.length,
      useCase: 'Follow-up surveys and additional service offers'
    });

    // Inactive customers
    const inactiveCriteria: SegmentCriteria[] = [{
      field: 'lastServiceDate',
      operator: 'date_before',
      value: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      logic: 'AND'
    }];
    const inactiveCustomers = await this.getCustomersByCriteria(inactiveCriteria);
    
    suggestions.push({
      name: 'Inactive Customers',
      description: 'Customers not serviced in the last 90 days',
      criteria: inactiveCriteria,
      estimatedSize: inactiveCustomers.length,
      useCase: 'Reactivation campaigns and special offers'
    });

    // HVAC customers
    const hvacCriteria: SegmentCriteria[] = [{
      field: 'industry',
      operator: 'equals',
      value: 'hvac',
      logic: 'AND'
    }];
    const hvacCustomers = await this.getCustomersByCriteria(hvacCriteria);
    
    suggestions.push({
      name: 'HVAC Customers',
      description: 'Customers in the HVAC industry',
      criteria: hvacCriteria,
      estimatedSize: hvacCustomers.length,
      useCase: 'Seasonal maintenance reminders and emergency services'
    });

    return suggestions;
  }

  /**
   * Add customer to database
   */
  addCustomer(customer: Customer): void {
    this.customers.set(customer.id, customer);
  }

  /**
   * Update customer
   */
  updateCustomer(customerId: string, updates: Partial<Customer>): void {
    const customer = this.customers.get(customerId);
    if (customer) {
      const updatedCustomer = { ...customer, ...updates, updatedAt: new Date() };
      this.customers.set(customerId, updatedCustomer);
    }
  }

  /**
   * Get customer by ID
   */
  getCustomer(customerId: string): Customer | undefined {
    return this.customers.get(customerId);
  }

  /**
   * Search customers
   */
  searchCustomers(query: string): Customer[] {
    const searchTerm = query.toLowerCase();
    return Array.from(this.customers.values()).filter(customer =>
      customer.firstName.toLowerCase().includes(searchTerm) ||
      customer.lastName.toLowerCase().includes(searchTerm) ||
      customer.email.toLowerCase().includes(searchTerm) ||
      customer.phone.includes(searchTerm) ||
      (customer.company && customer.company.toLowerCase().includes(searchTerm))
    );
  }

  /**
   * Get customer statistics
   */
  getCustomerStats(): {
    total: number;
    byIndustry: Record<string, number>;
    byLocation: Record<string, number>;
    averageSpent: number;
    recentlyActive: number;
  } {
    const customers = Array.from(this.customers.values());
    const total = customers.length;
    
    const byIndustry: Record<string, number> = {};
    const byLocation: Record<string, number> = {};
    let totalSpent = 0;
    let recentlyActive = 0;
    
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    for (const customer of customers) {
      // Industry stats
      const industry = customer.industry || 'unknown';
      byIndustry[industry] = (byIndustry[industry] || 0) + 1;
      
      // Location stats
      const location = customer.location?.city || 'unknown';
      byLocation[location] = (byLocation[location] || 0) + 1;
      
      // Spending stats
      totalSpent += customer.totalSpent;
      
      // Activity stats
      if (customer.lastServiceDate && customer.lastServiceDate > thirtyDaysAgo) {
        recentlyActive++;
      }
    }

    return {
      total,
      byIndustry,
      byLocation,
      averageSpent: total > 0 ? totalSpent / total : 0,
      recentlyActive
    };
  }

  /**
   * Generate segment ID
   */
  private generateSegmentId(): string {
    return `segment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Initialize sample data
   */
  private initializeSampleData(): void {
    const sampleCustomers: Customer[] = [
      {
        id: 'cust_1',
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        phone: '555-0101',
        company: 'Smith HVAC',
        industry: 'hvac',
        location: {
          city: 'Phoenix',
          state: 'AZ',
          zipCode: '85001',
          coordinates: { lat: 33.4484, lng: -112.0740 }
        },
        tags: ['premium', 'commercial'],
        lastServiceDate: new Date('2024-01-15'),
        totalSpent: 12500,
        serviceHistory: [
          { id: 'svc_1', date: new Date('2024-01-15'), type: 'maintenance', value: 2500 },
          { id: 'svc_2', date: new Date('2023-12-10'), type: 'repair', value: 1800 }
        ],
        preferences: {
          communicationChannel: 'email',
          frequency: 'monthly',
          optOut: false,
          interests: ['maintenance', 'energy_efficiency']
        },
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'cust_2',
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@example.com',
        phone: '555-0102',
        company: 'Johnson Plumbing',
        industry: 'plumbing',
        location: {
          city: 'Tucson',
          state: 'AZ',
          zipCode: '85701'
        },
        tags: ['residential', 'loyal'],
        lastServiceDate: new Date('2024-01-20'),
        totalSpent: 3200,
        serviceHistory: [
          { id: 'svc_3', date: new Date('2024-01-20'), type: 'installation', value: 1200 },
          { id: 'svc_4', date: new Date('2023-11-15'), type: 'maintenance', value: 800 }
        ],
        preferences: {
          communicationChannel: 'sms',
          frequency: 'weekly',
          optOut: false,
          interests: ['emergency_service', 'water_heater']
        },
        createdAt: new Date('2023-02-15'),
        updatedAt: new Date('2024-01-20')
      },
      {
        id: 'cust_3',
        firstName: 'Mike',
        lastName: 'Davis',
        email: 'mike.davis@example.com',
        phone: '555-0103',
        industry: 'electrical',
        location: {
          city: 'Mesa',
          state: 'AZ',
          zipCode: '85201'
        },
        tags: ['new_customer'],
        lastServiceDate: new Date('2023-09-10'),
        totalSpent: 850,
        serviceHistory: [
          { id: 'svc_5', date: new Date('2023-09-10'), type: 'consultation', value: 150 },
          { id: 'svc_6', date: new Date('2023-08-20'), type: 'repair', value: 700 }
        ],
        preferences: {
          communicationChannel: 'phone',
          frequency: 'monthly',
          optOut: false,
          interests: ['electrical_upgrade', 'safety']
        },
        createdAt: new Date('2023-08-01'),
        updatedAt: new Date('2023-09-10')
      }
    ];

    for (const customer of sampleCustomers) {
      this.customers.set(customer.id, customer);
    }
  }
}