import { where } from 'firebase/firestore'
import { DatabaseService } from './database.service'
import { COLLECTIONS } from '../core/constants'
import { AppointmentStatus } from '../core/enums'
import type { AppointmentModel } from '../models/appointment.model'

const isToday = (a: AppointmentModel): boolean => {
  if (!a.date?.toDate) return false
  const d = a.date.toDate()
  const now = new Date()
  return d.getFullYear() === now.getFullYear()
    && d.getMonth()      === now.getMonth()
    && d.getDate()       === now.getDate()
}

const byDateAsc  = (a: AppointmentModel, b: AppointmentModel) =>
  (a.date?.toMillis?.() ?? 0) - (b.date?.toMillis?.() ?? 0)

const byDateDesc = (a: AppointmentModel, b: AppointmentModel) =>
  (b.date?.toMillis?.() ?? 0) - (a.date?.toMillis?.() ?? 0)

export class AppointmentService extends DatabaseService<AppointmentModel> {
  constructor() {
    super(COLLECTIONS.APPOINTMENTS)
  }

  async getByPatient(patientId: string): Promise<AppointmentModel[]> {
    const list = await this.getAll([where('patientId', '==', patientId)])
    return list.sort(byDateDesc)
  }

  async getByDoctor(doctorId: string): Promise<AppointmentModel[]> {
    const list = await this.getAll([where('doctorId', '==', doctorId)])
    return list.sort(byDateAsc)
  }

  async getTodayForDoctor(doctorId: string): Promise<AppointmentModel[]> {
    const list = await this.getAll([where('doctorId', '==', doctorId)])
    return list.filter(isToday).sort(byDateAsc)
  }

  async getAll_admin(): Promise<AppointmentModel[]> {
    const list = await this.getAll([])
    return list.sort(byDateDesc)
  }

  updateStatus(id: string, status: AppointmentStatus): Promise<void> {
    return this.update(id, { status } as Partial<AppointmentModel>)
  }

  cancelAppointment(id: string): Promise<void> {
    return this.updateStatus(id, AppointmentStatus.Cancelled)
  }

  subscribeToTodayForDoctor(
    doctorId: string,
    onData: (appointments: AppointmentModel[]) => void,
  ) {
    return this.subscribeToQuery(
      [where('doctorId', '==', doctorId)],
      appts => onData(appts.filter(isToday).sort(byDateAsc)),
    )
  }

  subscribeByPatient(patientId: string, onData: (a: AppointmentModel[]) => void) {
    return this.subscribeToQuery(
      [where('patientId', '==', patientId)],
      appts => onData(appts.sort(byDateDesc)),
    )
  }

  subscribeByDoctor(doctorId: string, onData: (appointments: AppointmentModel[]) => void) {
    return this.subscribeToQuery(
      [where('doctorId', '==', doctorId)],
      appts => onData(appts.sort(byDateAsc)),
    )
  }

  /**
   * Real-time subscription that returns the set of time strings already booked
   * for a given doctor on a specific calendar day.
   *
   * @param doctorId  – Firestore doctor UID
   * @param dateKey   – "YYYY-M-D" string representing the target day
   * @param onData    – callback receiving a Set<string> of taken time slots
   *
   * Slots auto-reset the next day because the date comparison always uses the
   * current day — no cleanup / cron job required.
   */
  subscribeToTakenSlots(
    doctorId: string,
    dateKey: string,
    onData: (taken: Set<string>) => void,
  ) {
    return this.subscribeToQuery(
      [where('doctorId', '==', doctorId)],
      appts => {
        const taken = new Set<string>()
        for (const appt of appts) {
          if (appt.status === AppointmentStatus.Cancelled) continue
          if (!appt.date?.toDate) continue
          const d = appt.date.toDate()
          const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
          if (key === dateKey) taken.add(appt.time)
        }
        onData(taken)
      },
    )
  }
}

export const appointmentService = new AppointmentService()
