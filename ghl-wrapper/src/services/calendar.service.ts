/**
 * Calendar Service for GHL API v2
 * Implements all calendar and appointment operations
 */

import { APIClient } from '../api';
import {
  Calendar,
  Appointment,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AppointmentSearchParams,
  AppointmentStatus,
  CalendarAvailability,
  TimeSlot,
  CalendarEvent,
  PaginatedResponse
} from '../models';

export class CalendarService {
  constructor(private apiClient: APIClient) {}

  /**
   * Get all calendars
   */
  async getCalendars(): Promise<Calendar[]> {
    const endpoint = '/v2/calendars';
    return await this.apiClient.get<Calendar[]>(endpoint);
  }

  /**
   * Get calendar by ID
   */
  async getCalendarById(calendarId: string): Promise<Calendar> {
    const endpoint = `/v2/calendars/${calendarId}`;
    return await this.apiClient.get<Calendar>(endpoint);
  }

  /**
   * Create an appointment
   */
  async createAppointment(data: CreateAppointmentRequest): Promise<Appointment> {
    const endpoint = '/v2/appointments';
    return await this.apiClient.post<Appointment>(endpoint, data);
  }

  /**
   * Get appointment by ID
   */
  async getAppointmentById(appointmentId: string): Promise<Appointment> {
    const endpoint = `/v2/appointments/${appointmentId}`;
    return await this.apiClient.get<Appointment>(endpoint);
  }

  /**
   * Update an appointment
   */
  async updateAppointment(
    appointmentId: string,
    data: UpdateAppointmentRequest
  ): Promise<Appointment> {
    const endpoint = `/v2/appointments/${appointmentId}`;
    return await this.apiClient.put<Appointment>(endpoint, data);
  }

  /**
   * Delete an appointment
   */
  async deleteAppointment(appointmentId: string): Promise<void> {
    const endpoint = `/v2/appointments/${appointmentId}`;
    await this.apiClient.delete(endpoint);
  }

  /**
   * Search appointments
   */
  async searchAppointments(
    params: AppointmentSearchParams
  ): Promise<PaginatedResponse<Appointment>> {
    const endpoint = '/v2/appointments';
    return await this.apiClient.get<PaginatedResponse<Appointment>>(endpoint, params);
  }

  /**
   * Cancel an appointment
   */
  async cancelAppointment(appointmentId: string, reason?: string): Promise<Appointment> {
    return await this.updateAppointment(appointmentId, {
      id: appointmentId,
      appointmentStatus: 'cancelled',
      notes: reason
    });
  }

  /**
   * Confirm an appointment
   */
  async confirmAppointment(appointmentId: string): Promise<Appointment> {
    return await this.updateAppointment(appointmentId, {
      id: appointmentId,
      appointmentStatus: 'confirmed'
    });
  }

  /**
   * Reschedule an appointment
   */
  async rescheduleAppointment(
    appointmentId: string,
    newStartTime: string,
    newEndTime: string
  ): Promise<Appointment> {
    return await this.updateAppointment(appointmentId, {
      id: appointmentId,
      startTime: newStartTime,
      endTime: newEndTime
    });
  }

  /**
   * Mark appointment as no-show
   */
  async markAsNoShow(appointmentId: string): Promise<Appointment> {
    return await this.updateAppointment(appointmentId, {
      id: appointmentId,
      appointmentStatus: 'noshow'
    });
  }

  /**
   * Mark appointment as showed
   */
  async markAsShowed(appointmentId: string): Promise<Appointment> {
    return await this.updateAppointment(appointmentId, {
      id: appointmentId,
      appointmentStatus: 'showed'
    });
  }

  /**
   * Get appointments by contact
   */
  async getAppointmentsByContact(
    contactId: string,
    params?: Omit<AppointmentSearchParams, 'contactId'>
  ): Promise<PaginatedResponse<Appointment>> {
    return await this.searchAppointments({
      ...params,
      contactId
    });
  }

  /**
   * Get appointments by calendar
   */
  async getAppointmentsByCalendar(
    calendarId: string,
    params?: Omit<AppointmentSearchParams, 'calendarId'>
  ): Promise<PaginatedResponse<Appointment>> {
    return await this.searchAppointments({
      ...params,
      calendarId
    });
  }

  /**
   * Get appointments by user
   */
  async getAppointmentsByUser(
    userId: string,
    params?: Omit<AppointmentSearchParams, 'userId'>
  ): Promise<PaginatedResponse<Appointment>> {
    return await this.searchAppointments({
      ...params,
      userId
    });
  }

  /**
   * Get appointments for date range
   */
  async getAppointmentsForDateRange(
    startDate: string,
    endDate: string,
    params?: Omit<AppointmentSearchParams, 'startDate' | 'endDate'>
  ): Promise<PaginatedResponse<Appointment>> {
    return await this.searchAppointments({
      ...params,
      startDate,
      endDate
    });
  }

  /**
   * Get calendar availability
   */
  async getAvailability(
    calendarId: string,
    date: string,
    timezone?: string
  ): Promise<CalendarAvailability> {
    const endpoint = `/v2/calendars/${calendarId}/availability`;
    return await this.apiClient.get<CalendarAvailability>(endpoint, {
      date,
      timezone
    });
  }

  /**
   * Get available time slots
   */
  async getAvailableSlots(
    calendarId: string,
    startDate: string,
    endDate: string,
    timezone?: string
  ): Promise<TimeSlot[]> {
    const endpoint = `/v2/calendars/${calendarId}/available-slots`;
    return await this.apiClient.get<TimeSlot[]>(endpoint, {
      startDate,
      endDate,
      timezone
    });
  }

  /**
   * Check if slot is available
   */
  async isSlotAvailable(
    calendarId: string,
    startTime: string,
    endTime: string
  ): Promise<boolean> {
    const endpoint = `/v2/calendars/${calendarId}/check-availability`;
    const result = await this.apiClient.post<{ available: boolean }>(endpoint, {
      startTime,
      endTime
    });
    return result.available;
  }

  /**
   * Block calendar time
   */
  async blockTime(
    calendarId: string,
    startTime: string,
    endTime: string,
    reason?: string
  ): Promise<CalendarEvent> {
    const endpoint = `/v2/calendars/${calendarId}/blocked-slots`;
    return await this.apiClient.post<CalendarEvent>(endpoint, {
      startTime,
      endTime,
      title: reason || 'Blocked',
      isBlocked: true
    });
  }

  /**
   * Get calendar events
   */
  async getCalendarEvents(
    calendarId: string,
    params: {
      startDate: string;
      endDate: string;
      includeBlocked?: boolean;
    }
  ): Promise<CalendarEvent[]> {
    const endpoint = `/v2/calendars/${calendarId}/events`;
    return await this.apiClient.get<CalendarEvent[]>(endpoint, params);
  }

  /**
   * Get appointment reminders
   */
  async getAppointmentReminders(appointmentId: string): Promise<{
    firstReminder?: {
      sent: boolean;
      sentAt?: string;
      type: 'email' | 'sms' | 'both';
    };
    secondReminder?: {
      sent: boolean;
      sentAt?: string;
      type: 'email' | 'sms' | 'both';
    };
  }> {
    const endpoint = `/v2/appointments/${appointmentId}/reminders`;
    return await this.apiClient.get(endpoint);
  }

  /**
   * Send appointment reminder
   */
  async sendReminder(
    appointmentId: string,
    type: 'email' | 'sms' | 'both'
  ): Promise<void> {
    const endpoint = `/v2/appointments/${appointmentId}/send-reminder`;
    await this.apiClient.post(endpoint, { type });
  }

  /**
   * Get appointment statistics
   */
  async getAppointmentStats(params: {
    calendarId?: string;
    userId?: string;
    startDate: string;
    endDate: string;
  }): Promise<{
    total: number;
    confirmed: number;
    cancelled: number;
    noshow: number;
    showed: number;
    pending: number;
    showRate: number;
    cancellationRate: number;
  }> {
    const appointments = await this.searchAppointments({
      ...params,
      limit: 1000
    });
    
    const stats = {
      total: appointments.meta.total,
      confirmed: 0,
      cancelled: 0,
      noshow: 0,
      showed: 0,
      pending: 0,
      showRate: 0,
      cancellationRate: 0
    };
    
    appointments.data.forEach(apt => {
      switch (apt.appointmentStatus) {
        case 'confirmed':
          stats.confirmed++;
          break;
        case 'cancelled':
          stats.cancelled++;
          break;
        case 'noshow':
          stats.noshow++;
          break;
        case 'showed':
          stats.showed++;
          break;
        case 'pending':
          stats.pending++;
          break;
      }
    });
    
    if (stats.total > 0) {
      stats.showRate = (stats.showed / (stats.showed + stats.noshow)) * 100;
      stats.cancellationRate = (stats.cancelled / stats.total) * 100;
    }
    
    return stats;
  }

  /**
   * Build MCP resource URI
   */
  buildResourceUri(type: 'calendar' | 'appointment', id?: string): string {
    const locationId = this.apiClient['locationId'];
    if (id) {
      return `${type}://${locationId}/${id}`;
    }
    return `${type}s://${locationId}`;
  }
}