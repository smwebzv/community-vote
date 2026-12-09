"use server";
import { refreshAccessToken } from "@/app/actions/user/refresh-token/actions";
import { cookies } from "next/headers";

/**
 * One request to the API. A network failure (API down, DNS, timeout) comes
 * back as a 503 response instead of an exception, so every caller handles it
 * on its normal `!res.ok` path instead of crashing the page.
 */
async function send(
  path: string,
  options: RequestInit,
  accessToken: string | undefined,
): Promise<Response> {
  try {
    return await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    return new Response(null, { status: 503, statusText: "API unreachable" });
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const cookieStore = await cookies();

  let accessToken = cookieStore.get("access_token")?.value;

  let response = await send(path, options, accessToken);


  if (response.status === 401) {
     const newAccessToken =
           await refreshAccessToken();

    if (!newAccessToken?.accessToken) {
      return response;
    }

    accessToken = newAccessToken.accessToken;

    response = await send(path, options, accessToken);
  }

  return response;
}