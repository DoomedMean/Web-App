// Simple notification utility using browser notifications and modal dialogs

export type NotificationType = 'info' | 'warning' | 'error' | 'success';

interface NotificationOptions {
  title: string;
  message: string;
  type: NotificationType;
  duration?: number;
  onClose?: () => void;
  allowDismiss?: boolean; // Whether clicking overlay should dismiss the modal
}

/**
 * Show a styled modal notification
 */
export function showNotification({ title, message, type, duration = 0, onClose, allowDismiss = true }: NotificationOptions): void {
  // Create modal overlay
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    animation: fadeIn 0.2s ease-in;
  `;

  // Create modal container
  const modal = document.createElement('div');
  modal.style.cssText = `
    background: white;
    border-radius: 8px;
    padding: 24px;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    animation: slideIn 0.3s ease-out;
  `;

  // Color based on type
  const colors = {
    info: '#3b82f6',
    warning: '#f59e0b',
    error: '#ef4444',
    success: '#10b981'
  };

  const icons = {
    info: '??',
    warning: '??',
    error: '??',
    success: '?'
  };

  // Modal content
  modal.innerHTML = `
    <style>
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideIn {
        from { transform: translateY(-20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
    </style>
    <div style="display: flex; align-items: flex-start; gap: 16px;">
      <div style="font-size: 32px; flex-shrink: 0;">
        ${icons[type]}
      </div>
      <div style="flex: 1;">
        <h3 style="margin: 0 0 12px 0; color: ${colors[type]}; font-size: 18px; font-weight: 600;">
          ${title}
        </h3>
        <p style="margin: 0 0 20px 0; color: #374151; font-size: 14px; line-height: 1.5; white-space: pre-line;">
          ${message}
        </p>
        <button 
          id="notification-close-btn"
          style="
            background: ${colors[type]};
            color: white;
            border: none;
            border-radius: 6px;
            padding: 10px 20px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: opacity 0.2s;
          "
          onmouseover="this.style.opacity='0.9'"
          onmouseout="this.style.opacity='1'"
        >
          OK
        </button>
      </div>
    </div>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Close handler
  const closeModal = () => {
    overlay.style.animation = 'fadeIn 0.2s ease-out reverse';
    setTimeout(() => {
      document.body.removeChild(overlay);
      // Call onClose callback after modal is removed
      if (onClose) {
        onClose();
      }
    }, 200);
  };

  // Add event listeners
  const closeBtn = modal.querySelector('#notification-close-btn');
  closeBtn?.addEventListener('click', closeModal);
  
  // Only allow dismissing by clicking overlay if allowDismiss is true
  if (allowDismiss) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    });
  }

  // Auto close if duration specified
  if (duration > 0) {
    setTimeout(closeModal, duration);
  }
}

/**
 * Show session replaced notification
 */
export function showSessionReplacedNotification(
  details: {
    newLoginIp: string;
    newLoginTime: string;
    yourPreviousIp: string;
  },
  onClose?: () => void
): void {
  showNotification({
    type: 'warning',
    title: 'Account Logged In Elsewhere',
    message: 
      `Someone logged in to your account from another device.\n\n` +
      `New login details:\n` +
      `• IP Address: ${details.newLoginIp}\n` +
      `• Time: ${details.newLoginTime}\n\n` +
      //`Your previous IP: ${details.yourPreviousIp}\n\n` +
      `If this wasn't you, please change your password immediately after logging in again.`,
    onClose,
    allowDismiss: false // User MUST click OK button
  });
}

/**
 * Show session expired notification
 */
export function showSessionExpiredNotification(
  details: { expiredAt: string },
  onClose?: () => void
): void {
  showNotification({
    type: 'info',
    title: 'Session Expired',
    message: 
      `Your session has expired. Please login again.\n\n` +
      `Expired at: ${details.expiredAt}`,
    onClose,
    allowDismiss: false // User MUST click OK button
  });
}

/**
 * Show session terminated notification
 */
export function showSessionTerminatedNotification(
  details: {
    revokedAt: string;
    revokedByIp: string;
  },
  onClose?: () => void
): void {
  showNotification({
    type: 'error',
    title: 'Session Terminated',
    message: 
      `Your session has been terminated. Please login again.\n\n` +
      `Details:\n` +
      `• Revoked at: ${details.revokedAt}\n` +
      `• Revoked by IP: ${details.revokedByIp}`,
    onClose,
    allowDismiss: false // User MUST click OK button
  });
}
