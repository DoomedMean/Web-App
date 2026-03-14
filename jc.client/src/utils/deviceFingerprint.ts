// Generate a unique device fingerprint based on browser and device properties
// This fingerprint persists across IP changes (WiFi to mobile data)
// and remains consistent even after browser restart or PC restart

export const getDeviceFingerprint = (): string => {
  // Check if we already have a stored device ID
  const storedDeviceId = localStorage.getItem('device_id');
  if (storedDeviceId) {
    return storedDeviceId;
  }

  // Generate new device fingerprint based on device properties
  const components: string[] = [];

  // Browser information
  components.push(navigator.userAgent);
  components.push(navigator.language);
  components.push(String(navigator.hardwareConcurrency || 0));
  components.push(String((navigator as any).deviceMemory || 0));

  // Screen information
  components.push(String(screen.width));
  components.push(String(screen.height));
  components.push(String(screen.colorDepth));
  components.push(String(window.devicePixelRatio));

  // Timezone
  components.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
  components.push(String(new Date().getTimezoneOffset()));

  // Platform
  components.push(navigator.platform);

  // Combine all components
  const fingerprint = components.join('|');

  // Create a hash (NO timestamp - so it's consistent for same device)
  const hash = simpleHash(fingerprint);
  const deviceId = `device-${hash}`;

  // Store for future use
  localStorage.setItem('device_id', deviceId);

  return deviceId;
};

// Simple hash function
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
};

// Clear device fingerprint (useful for logout from all devices)
export const clearDeviceFingerprint = (): void => {
  localStorage.removeItem('device_id');
};
