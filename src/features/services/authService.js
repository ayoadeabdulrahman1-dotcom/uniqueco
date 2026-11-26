/*
 * Authentication service interface for UNIQUECO.
 *
 * These methods are placeholders, not real authentication.
 * Replace their implementations when a provider/backend is configured.
 */

export const authService = {
  async signInWithEmail({ email, password }) {
    throw new Error("Email sign-in is not connected yet.");
  },

  async signUpWithEmail({ name, email, phone, password }) {
    throw new Error("Account registration is not connected yet.");
  },

  async signInWithGoogle() {
    throw new Error("Google authentication is not connected yet.");
  },

  async requestPhoneCode({ phone }) {
    throw new Error("Phone verification is not connected yet.");
  },

  async verifyPhoneCode({ phone, code }) {
    throw new Error("Phone verification is not connected yet.");
  },

  async requestPasswordReset({ email }) {
    throw new Error("Password reset is not connected yet.");
  },

  async signOut() {
    throw new Error("Sign-out is not connected yet.");
  },
};
