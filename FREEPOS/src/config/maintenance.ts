/**
 * Maintenance Mode Configuration
 *
 * Easy toggle:
 * - Set `MAINTENANCE_MODE` to `true` to enable maintenance mode across the entire app.
 * - Set `MAINTENANCE_MODE` to `false` to restore normal application access.
 *
 * Optional environment variable override (useful on Vercel / production):
 * - MAINTENANCE_MODE=true  (or false)
 * - NEXT_PUBLIC_MAINTENANCE_MODE=true  (or false)
 */
export const MAINTENANCE_MODE = true;

export const MAINTENANCE_CONFIG = {
  appName: "Spare Parts POS System",
  badge: "Under Maintenance",
  title: "We're Upgrading the System",
  message:
    "We're currently under maintenance and actively developing new updates to improve your experience. Your data is completely safe, and we'll be back online shortly. Thank you for your patience!",
} as const;

export function isMaintenanceModeEnabled(): boolean {
  const envValue = process.env.MAINTENANCE_MODE ?? process.env.NEXT_PUBLIC_MAINTENANCE_MODE;
  if (envValue !== undefined && envValue.trim() !== "") {
    return envValue.trim().toLowerCase() === "true";
  }
  return MAINTENANCE_MODE;
}
