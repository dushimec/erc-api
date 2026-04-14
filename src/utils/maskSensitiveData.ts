/**
 * Utility functions to mask sensitive data in logs
 */

/**
 * Masks an email address, showing only first 2 chars and domain
 * Example: nishimwecelie@gmail.com -> ni***@gmail.com
 */
export const maskEmail = (email: string): string => {
    if (!email || !email.includes('@')) return '***';
    const [localPart, domain] = email.split('@');
    const maskedLocal = localPart.length > 2
        ? `${localPart.substring(0, 2)}***`
        : '***';
    return `${maskedLocal}@${domain}`;
};

/**
 * Masks a phone number, showing only last 4 digits
 * Example: +250788123456 -> ***3456
 */
export const maskPhone = (phone: string): string => {
    if (!phone || phone.length < 4) return '***';
    return `***${phone.slice(-4)}`;
};

/**
 * Masks sensitive configuration values
 * Shows only first 3 characters
 */
export const maskConfig = (value: string): string => {
    if (!value || value.length < 3) return '***';
    return `${value.substring(0, 3)}***`;
};

/**
 * Determines if we're in production environment
 */
export const isProduction = (): boolean => {
    return process.env.NODE_ENV === 'production';
};
