import { createClient } from "@replit/revenuecat-sdk/client";

let connectionSettings:
  | { settings?: { access_token?: string }; expires_at?: string }
  | undefined;

async function getAccessToken(): Promise<string> {
  if (
    connectionSettings?.settings?.access_token &&
    connectionSettings.expires_at &&
    new Date(connectionSettings.expires_at).getTime() > Date.now()
  ) {
    return connectionSettings.settings.access_token;
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken =
    process.env.REPL_IDENTITY
      ? `repl ${process.env.REPL_IDENTITY}`
      : process.env.WEB_REPL_RENEWAL
        ? `depl ${process.env.WEB_REPL_RENEWAL}`
        : null;

  if (!xReplitToken) {
    throw new Error("X_REPLIT_TOKEN not found for repl/depl");
  }
  if (!hostname) {
    throw new Error("REPLIT_CONNECTORS_HOSTNAME not set");
  }

  const url = `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=revenuecat`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      X_REPLIT_TOKEN: xReplitToken,
    },
  });
  if (!res.ok) {
    throw new Error(`RevenueCat connector lookup failed: ${res.status} ${await res.text()}`);
  }
  const json = (await res.json()) as { items?: Array<typeof connectionSettings> };
  connectionSettings = json.items?.[0];
  const accessToken = connectionSettings?.settings?.access_token;
  if (!accessToken) {
    throw new Error(
      "RevenueCat is not connected. Set up the integration via Replit before running this script.",
    );
  }
  return accessToken;
}

export async function getUncachableRevenueCatClient() {
  const accessToken = await getAccessToken();
  return createClient({
    auth: () => `Bearer ${accessToken}`,
  });
}
