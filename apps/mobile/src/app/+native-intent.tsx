// Links that open the app go through here first. Google sign-in comes back to bleusim://auth-callback?code=…:
// the sign-in sheet reads that link itself, so the router must not try to open it as a screen (on Android it
// showed "Unmatched Route"). Everything else opens normally.
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  try {
    if (path.includes("auth-callback")) return initial ? "/" : null;
    return path;
  } catch {
    return initial ? "/" : null;
  }
}
