/**
 * Feature flags. This build is the "front-only storefront" (no backend).
 * Flip these to true only when the matching backend/service really exists.
 */
export const FEATURES = {
  accounts: false,        // login / register / forgot password
  admin: false,           // admin dashboard
  onlineCheckout: false,  // card / gateway payment
  whatsappOrder: true,    // order request through WhatsApp (works without backend)
};
export const WHATSAPP_NUMBER = "989177892994";
