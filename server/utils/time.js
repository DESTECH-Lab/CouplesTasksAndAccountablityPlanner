/**
 * Time utilities for enforcing server-side cutoffs with user timezone awareness
 */

/**
 * Get current user local time from UTC and timezone offset
 * @param {number} timezoneOffset - Hours offset from UTC (e.g., -5 for EST)
 * @returns {Date} Local time as Date object
 */
export const getUserLocalTime = (timezoneOffset) => {
    const now = new Date();
    const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
    const localTime = new Date(utcTime + timezoneOffset * 3600000);
    return localTime;
};

/**
 * Check if current time is before cutoff for a given user
 * @param {number} timezoneOffset - Hours offset from UTC
 * @param {number} cutoffHour - Hour cutoff (0-23)
 * @param {number} cutoffMinute - Minute cutoff (0-59), default 0
 * @returns {boolean} True if current time is before cutoff
 */
export const isBeforeCutoff = (timezoneOffset, cutoffHour, cutoffMinute = 0) => {
    const localTime = getUserLocalTime(timezoneOffset);
    const currentHour = localTime.getHours();
    const currentMinute = localTime.getMinutes();

    if (currentHour < cutoffHour) return true;
    if (currentHour === cutoffHour && currentMinute < cutoffMinute) return true;
    return false;
};

/**
 * Check if a date is today for a given user
 * @param {number} timezoneOffset - Hours offset from UTC
 * @param {Date} date - Date to check
 * @returns {boolean} True if date is today in user's timezone
 */
export const isToday = (timezoneOffset, date) => {
    const localTime = getUserLocalTime(timezoneOffset);
    return (
        date.getDate() === localTime.getDate() &&
        date.getMonth() === localTime.getMonth() &&
        date.getFullYear() === localTime.getFullYear()
    );
};

/**
 * Get start of day in UTC for a given user
 * @param {number} timezoneOffset - Hours offset from UTC
 * @returns {Date} Start of today (00:00:00) in UTC
 */
export const getStartOfDay = (timezoneOffset) => {
    const localTime = getUserLocalTime(timezoneOffset);
    const startLocal = new Date(
        localTime.getFullYear(),
        localTime.getMonth(),
        localTime.getDate(),
        0, 0, 0, 0
    );
    // Convert back to UTC
    const utcTime = startLocal.getTime() - timezoneOffset * 3600000;
    return new Date(utcTime);
};

/**
 * Get end of day in UTC for a given user
 * @param {number} timezoneOffset - Hours offset from UTC
 * @returns {Date} End of today (23:59:59) in UTC
 */
export const getEndOfDay = (timezoneOffset) => {
    const localTime = getUserLocalTime(timezoneOffset);
    const endLocal = new Date(
        localTime.getFullYear(),
        localTime.getMonth(),
        localTime.getDate(),
        23, 59, 59, 999
    );
    // Convert back to UTC
    const utcTime = endLocal.getTime() - timezoneOffset * 3600000;
    return new Date(utcTime);
};

export default {
    getUserLocalTime,
    isBeforeCutoff,
    isToday,
    getStartOfDay,
    getEndOfDay,
};