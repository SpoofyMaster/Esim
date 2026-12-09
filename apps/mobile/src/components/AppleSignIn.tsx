// "Continue with Apple" (iOS only): Apple's own button and sheet; the identity token becomes a BleuSIM session.
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { useSession } from "@/lib/session";
import { R } from "@/lib/theme";

export function useAppleSignInAvailable() {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (Platform.OS === "ios") AppleAuthentication.isAvailableAsync().then(setOk).catch(() => setOk(false)); }, []);
  return ok;
}

export function AppleSignInButton({ onDone, onError }: { onDone?: () => void; onError?: () => void }) {
  const { signInApple } = useSession();
  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={R.pill}
      style={{ alignSelf: "stretch", height: 56 }}
      onPress={async () => {
        try { if (await signInApple()) onDone?.(); } catch { onError?.(); }
      }}
    />
  );
}
