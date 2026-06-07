import { orderBy, where, serverTimestamp } from 'firebase/firestore'
import { DatabaseService } from './database.service'
import { COLLECTIONS } from '../core/constants'
import { NotificationType, NotificationPriority } from '../core/enums'
import type { NotificationModel } from '../models/notification.model'

export class NotificationService extends DatabaseService<NotificationModel> {
  constructor() {
    super(COLLECTIONS.NOTIFICATIONS)
  }

  /**
   * Convenience method — creates a fully-formed notification document.
   * Callers only need to supply the meaningful fields; boilerplate defaults
   * (isRead, isDeleted, groupKey, payload) are filled in automatically.
   */
  send(params: {
    userId:   string
    title:    string
    body:     string
    type:     NotificationType
    priority: NotificationPriority
    entityId?: string | null
    route?:    string | null
  }): Promise<string> {
    return this.create({
      userId:    params.userId,
      title:     params.title,
      body:      params.body,
      type:      params.type,
      priority:  params.priority,
      entityId:  params.entityId  ?? null,
      route:     params.route     ?? null,
      isRead:    false,
      isDeleted: false,
      groupKey:  null,
      payload:   null,
      createdAt: serverTimestamp(),
    })
  }

  getForUser(userId: string): Promise<NotificationModel[]> {
    return this.getWhere('userId', '==', userId, [
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc'),
    ])
  }

  getUnreadCount(userId: string): Promise<number> {
    return this.getAll([
      where('userId', '==', userId),
      where('isRead', '==', false),
      where('isDeleted', '==', false),
    ]).then(items => items.length)
  }

  markAsRead(id: string): Promise<void> {
    return this.update(id, { isRead: true })
  }

  markAllAsRead(userId: string): Promise<void[]> {
    return this.getForUser(userId).then(items =>
      Promise.all(items.filter(n => !n.isRead).map(n => this.markAsRead(n.id))),
    )
  }

  softDelete(id: string): Promise<void> {
    return this.update(id, { isDeleted: true })
  }

  subscribeToUser(userId: string, onData: (notifications: NotificationModel[]) => void) {
    return this.subscribeToQuery(
      [
        where('userId', '==', userId),
        where('isDeleted', '==', false),
        orderBy('createdAt', 'desc'),
      ],
      onData,
    )
  }
}

export const notificationService = new NotificationService()
