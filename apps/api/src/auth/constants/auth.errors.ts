import type { ApiErrorCode } from '@community-vote/shared';

// Codes marked `satisfies ApiErrorCode` are ones the site acts on
// (packages/shared/src/errors.ts): renaming one fails both builds.
export const AuthErrorCodes = {
  USER_ALREADY_EXISTS: "COMMUNITY_USER_ALREADY_EXISTS",
  AUTH_USER_CREATION_FAILED: "COMMUNITY_AUTH_USER_CREATION_FAILED",
  USER_CREATION_FAILED: "COMMUNITY_USER_CREATION_FAILED",
  COMMUNITY_CREATION_FAILED: "COMMUNITY_CREATION_FAILED",
  COMMUNITY_NOT_FOUND: "COMMUNITY_NOT_FOUND",
  USER_ALREADY_IN_COMMUNITY: "COMMUNITY_USER_ALREADY_IN_COMMUNITY",
  COMMUNITY_MEMBER_CREATION_FAILED: "COMMUNITY_MEMBER_CREATION_FAILED",
  EMAIL_NOT_CONFIRMED: "EMAIL_NOT_CONFIRMED" satisfies ApiErrorCode,
  EMAIL_CONFIRM_INVALID: "EMAIL_CONFIRM_INVALID" satisfies ApiErrorCode,
  PASSWORD_RESET_INVALID: "PASSWORD_RESET_INVALID" satisfies ApiErrorCode,
  PASSWORD_RESET_FAILED: "PASSWORD_RESET_FAILED" satisfies ApiErrorCode,
  PASSWORD_TOO_LONG: "PASSWORD_TOO_LONG" satisfies ApiErrorCode,
} as const;

export const AuthErrors = {
  USER_ALREADY_EXISTS: {
    code: AuthErrorCodes.USER_ALREADY_EXISTS,
    message: "User with this email already exists!",
  },

  AUTH_USER_CREATION_FAILED: {
    code: AuthErrorCodes.AUTH_USER_CREATION_FAILED,
    message: "Failed to create auth user!",
  },

  USER_CREATION_FAILED: {
    code: AuthErrorCodes.USER_CREATION_FAILED,
    message: "Failed to create user!",
  },

  COMMUNITY_CREATION_FAILED: {
    code: AuthErrorCodes.COMMUNITY_CREATION_FAILED,
    message: "Failed to create community!",
  },

  COMMUNITY_NOT_FOUND: {
    code: AuthErrorCodes.COMMUNITY_NOT_FOUND,
    message: "Community not found!",
  },

  USER_ALREADY_IN_COMMUNITY: {
    code: AuthErrorCodes.USER_ALREADY_IN_COMMUNITY,
    message: "User already exists in this community!",
  },

  COMMUNITY_MEMBER_CREATION_FAILED: {
    code: AuthErrorCodes.COMMUNITY_MEMBER_CREATION_FAILED,
    message: "Failed to add user to community!",
  },

  EMAIL_NOT_CONFIRMED: {
    code: AuthErrorCodes.EMAIL_NOT_CONFIRMED,
    message: "Please confirm your email address first.",
  },

  EMAIL_CONFIRM_INVALID: {
    code: AuthErrorCodes.EMAIL_CONFIRM_INVALID,
    message: "This confirmation link is invalid or has expired.",
  },

  PASSWORD_RESET_INVALID: {
    code: AuthErrorCodes.PASSWORD_RESET_INVALID,
    message: "This password reset link is invalid or has expired.",
  },

  PASSWORD_RESET_FAILED: {
    code: AuthErrorCodes.PASSWORD_RESET_FAILED,
    message: "The password could not be changed. Please request a new link.",
  },

  PASSWORD_TOO_LONG: {
    code: AuthErrorCodes.PASSWORD_TOO_LONG,
    message: "Password is too long (72 bytes at most).",
  },
} as const;
