import "server-only";
import { cookies } from "next/headers";

import { ACCESS_COOKIE } from "@/lib/auth-constants";
import { BackendUnavailableError, backendFetch } from "@/lib/backend";
import type { Course } from "@/types/course";

async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE)?.value ?? null;
}

async function requestCourses(suffix: string, accessToken: string) {
  return backendFetch(`/api/v1/courses${suffix}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

/**
 * The backend currently has placeholder course endpoints. Treat any
 * non-JSON, empty or unsuccessful response as "no data" so the catalog
 * renders an empty state instead of crashing the route.
 */
async function readJson<T>(response: Response): Promise<T | null> {
  if (!response.ok) {
    return null;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getCourses(): Promise<Course[]> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    return [];
  }

  try {
    const response = await requestCourses("", accessToken);
    const courses = await readJson<Course[]>(response);

    return Array.isArray(courses) ? courses : [];
  } catch (error) {
    if (!(error instanceof BackendUnavailableError)) {
      console.error("Course catalog request failed", error);
    }

    return [];
  }
}

export async function getCourse(slug: string): Promise<Course | null> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    return null;
  }

  try {
    const response = await requestCourses(
      "/" + encodeURIComponent(slug),
      accessToken,
    );

    if (!response.ok) {
      return null;
    }

    return await readJson<Course>(response);
  } catch (error) {
    if (!(error instanceof BackendUnavailableError)) {
      console.error("Course detail request failed", error);
    }

    return null;
  }
}
