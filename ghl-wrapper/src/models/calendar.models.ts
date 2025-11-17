/**
 * Calendar and appointment models for GHL API v2
 */

import { Address, Timestamps, ResourceIdentifier } from './common.models';

export interface Calendar extends ResourceIdentifier, Timestamps {
  name: string;
  description?: string;
  slug?: string;
  teamMembers?: string[];
  eventColor?: string;
  eventType?: EventType;
  eventDuration?: number;
  slotInterval?: number;
  slotBuffer?: number;
  isActive?: boolean;
  settings?: CalendarSettings;
}

export interface Appointment extends ResourceIdentifier, Timestamps {
  calendarId: string;
  contactId: string;
  title: string;
  appointmentStatus: AppointmentStatus;
  assignedUserId?: string;
  users?: string[];
  startTime: string;
  endTime: string;
  timezone?: string;
  address?: Address;
  notes?: string;
  confirmationUrl?: string;
  cancelUrl?: string;
  rescheduleUrl?: string;
  meetingUrl?: string;
  customFields?: Record<string, any>;
}

export interface CreateAppointmentRequest {
  calendarId: string;
  contactId: string;
  title?: string;
  startTime: string;
  endTime: string;
  timezone?: string;
  address?: Address;
  notes?: string;
  assignedUserId?: string;
  users?: string[];
  customFields?: Record<string, any>;
}

export interface UpdateAppointmentRequest extends Partial<CreateAppointmentRequest> {
  id: string;
  appointmentStatus?: AppointmentStatus;
}

export interface AppointmentSearchParams {
  calendarId?: string;
  contactId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  status?: AppointmentStatus;
  limit?: number;
  offset?: number;
}

export type AppointmentStatus = 'confirmed' | 'cancelled' | 'pending' | 'showed' | 'noshow' | 'invalid';

export type EventType = 'appointment' | 'service' | 'class' | 'round_robin' | 'collective';

export interface CalendarSettings {
  allowReschedule?: boolean;
  allowCancellation?: boolean;
  autoConfirm?: boolean;
  requirePayment?: boolean;
  enableReminders?: boolean;
  reminderSettings?: ReminderSettings;
}

export interface ReminderSettings {
  firstReminder?: {
    enabled: boolean;
    hours: number;
    type: 'email' | 'sms' | 'both';
  };
  secondReminder?: {
    enabled: boolean;
    hours: number;
    type: 'email' | 'sms' | 'both';
  };
}

export interface CalendarAvailability {
  calendarId: string;
  date: string;
  slots: TimeSlot[];
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface CalendarEvent {
  id: string;
  calendarId: string;
  title: string;
  startTime: string;
  endTime: string;
  isBlocked?: boolean;
  recurringEventId?: string;
}