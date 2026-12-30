import axios from "axios";

/** What to tell someone when a request fails. Translate the result with t(). */
export function errorMessage(err: unknown) {
  if (!axios.isAxiosError(err)) return "Something went wrong!";
  if (!err.response) return "Couldn't reach the site. Check your internet and try again.";

  const { status, data } = err.response;
  if (status === 401) return "Sign in again to continue.";
  if (status === 403) return "You don't have permission to do that.";
  if ([400, 404, 409, 428, 429, 503].includes(status) && typeof data === "string" && data.length > 0 && data.length < 200 && !data.startsWith("<")) return data;
  return "Something went wrong!";
}
