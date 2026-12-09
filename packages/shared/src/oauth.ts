// The "Allow Claude?" page (/oauth/consent on the site) and the API routes
// behind it. Supabase's OAuth server keeps the request; the API passes these
// answers on unchanged, so the shapes are Supabase's own.

/** GET /oauth/authorizations/:id while the user still has to decide. */
export type OAuthAuthorizationRequest = {
  authorization_id: string;
  /** Where the browser goes after the decision (Claude's callback). */
  redirect_uri: string;
  client: { id: string; name: string; uri: string; logo_uri: string };
  user: { id: string; email: string };
  scope: string;
};

/**
 * Where to send the browser next. GET answers with only this when the user
 * already allowed this app; POST .../consent always answers with it.
 */
export type OAuthRedirect = { redirect_url: string };

export type OAuthAuthorization = OAuthAuthorizationRequest | OAuthRedirect;

/** POST /oauth/authorizations/:id/consent */
export type OAuthConsentBody = { action: "approve" | "deny" };
