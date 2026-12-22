import { toast } from "sonner";

export interface UserSession {
  authenticated: boolean;
  user: {
    username: string;
    admin: boolean;
    id: number;
    iat: number;
    exp: number;
  } | null;
}

export async function userSessionCheck(): Promise<UserSession> {
  try {
    const responseSess = await fetch("/api/auth/session");

    // If the response status is 401 or 403 return this
    if (responseSess.status === 401 || responseSess.status === 403) {
      return {
        authenticated: false,
        user: null,
      };
    }

    // If response is not ok
    if (!responseSess.ok) {
      throw new Error(`Error fetching session`);
    }

    // Define data with the response
    const dataSess: UserSession = await responseSess.json();

    // Check for authenticated users
    if (dataSess.authenticated !== true) {
      return {
        authenticated: false,
        user: null,
      };
    }

    // Return data from session
    return dataSess;
  } catch (error) {
    console.error("Session error:", error);

    toast.error(error instanceof Error ? error.message : String(error));

    // If there is an error return these 2
    return {
      authenticated: false,
      user: null,
    };
  }
}
