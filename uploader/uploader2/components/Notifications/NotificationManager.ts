/**
 * Notification manager for displaying toast notifications
 */

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export class NotificationManager {
  private container: HTMLDivElement | null = null;

  /**
   * Initialize the notification system
   */
  init(parentContainer: HTMLElement): void {
    this.container = document.createElement("div");
    this.container.id = "notification-container";
    this.container.className = "notification-container";
    this.container.setAttribute("role", "alert");
    this.container.setAttribute("aria-live", "polite");
    parentContainer.appendChild(this.container);
  }

  /**
   * Show a notification
   */
  show(message: string, type: NotificationType): void {
    if (!this.container) return;

    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.setAttribute("role", "alert");

    const icon = this.getNotificationIcon(type);
    const text = document.createElement("span");
    text.textContent = message;

    notification.innerHTML = icon;
    notification.appendChild(text);

    this.container.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.classList.add("notification-show");
    }, 10);

    // Remove after 4 seconds
    setTimeout(() => {
      notification.classList.remove("notification-show");
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 4000);
  }

  /**
   * Get SVG icon for notification type
   */
  private getNotificationIcon(type: string): string {
    switch (type) {
      case 'success':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
      case 'error':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
      case 'warning':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`;
      case 'info':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
      default:
        return '';
    }
  }
}
