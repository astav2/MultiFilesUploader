/**
 * Unit tests for NotificationManager component
 */

import { NotificationManager } from '../../../uploader2/components/Notifications/NotificationManager';

describe('NotificationManager', () => {
  let manager: NotificationManager;
  let container: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    container = document.createElement('div');
    container.id = 'container';
    document.body.appendChild(container);

    manager = new NotificationManager();
    manager.init(container);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    jest.clearAllTimers();
  });

  describe('Initialization', () => {
    test('should create notification container', () => {
      const notificationContainer = container.querySelector('#notification-container');
      expect(notificationContainer).toBeTruthy();
      expect(notificationContainer?.getAttribute('role')).toBe('alert');
      expect(notificationContainer?.getAttribute('aria-live')).toBe('polite');
    });
  });

  describe('Show Notifications', () => {
    test('should show success notification', () => {
      manager.show('Test success', 'success');

      const notification = container.querySelector('.notification-success');
      expect(notification).toBeTruthy();
      expect(notification?.textContent).toContain('Test success');
    });

    test('should show error notification', () => {
      manager.show('Test error', 'error');

      const notification = container.querySelector('.notification-error');
      expect(notification).toBeTruthy();
      expect(notification?.textContent).toContain('Test error');
    });

    test('should show warning notification', () => {
      manager.show('Test warning', 'warning');

      const notification = container.querySelector('.notification-warning');
      expect(notification).toBeTruthy();
      expect(notification?.textContent).toContain('Test warning');
    });

    test('should show info notification', () => {
      manager.show('Test info', 'info');

      const notification = container.querySelector('.notification-info');
      expect(notification).toBeTruthy();
      expect(notification?.textContent).toContain('Test info');
    });

    test('should include appropriate icon for each type', () => {
      manager.show('Test', 'success');
      let notification = container.querySelector('.notification-success');
      let svg = notification?.querySelector('svg');
      expect(svg).toBeTruthy();

      container.querySelector('#notification-container')!.innerHTML = '';

      manager.show('Test', 'error');
      notification = container.querySelector('.notification-error');
      svg = notification?.querySelector('svg');
      expect(svg).toBeTruthy();
    });
  });

  describe('Multiple Notifications', () => {
    test('should handle multiple notifications', () => {
      manager.show('First notification', 'success');
      manager.show('Second notification', 'error');
      manager.show('Third notification', 'warning');

      const notifications = container.querySelectorAll('.notification');
      expect(notifications.length).toBe(3);
    });
  });

  describe('Auto-dismiss', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test('should add show class after short delay', () => {
      manager.show('Test', 'success');

      const notification = container.querySelector('.notification');
      expect(notification?.classList.contains('notification-show')).toBe(false);

      jest.advanceTimersByTime(20);
      expect(notification?.classList.contains('notification-show')).toBe(true);
    });

    test('should remove notification after timeout', () => {
      manager.show('Test', 'success');

      let notification = container.querySelector('.notification');
      expect(notification).toBeTruthy();

      // Fast forward past show animation
      jest.advanceTimersByTime(20);

      // Fast forward to removal (4000ms)
      jest.advanceTimersByTime(4000);

      notification = container.querySelector('.notification');
      expect(notification?.classList.contains('notification-show')).toBe(false);

      // Fast forward past hide animation (300ms)
      jest.advanceTimersByTime(350);

      notification = container.querySelector('.notification');
      expect(notification).toBeFalsy();
    });
  });
});
