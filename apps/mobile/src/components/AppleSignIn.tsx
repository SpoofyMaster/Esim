// "Continue with Apple" (iOS only). Apple returns an identity token that the API verifies with Apple's keys.
// Apple shares the person's name only the first time, so it is sent along then.
import { useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { useSession } from "@/lib/session";
import { R } from "@/lib/theme";
import { useI18n } from "@/i18n";

export function useAppleSignInAvailable() {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (Platform.OS === "ios") AppleAuthentication.isAvailableAsync().then(setOk).catch(() => setOk(false)); }, []);
  return ok;
}

export function AppleSignInButton({ onDone }: { onDone?: () => void }) {
  const { signInSocial } = useSession();
  const { t } = useI18n();
  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={R.pill}
      style={{ alignSelf: "stretch", height: 56 }}
      onPress={async () => {
        try {
          const c = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL] });
          if (!c.identityToken) throw new Error("no token");
          const name = [c.fullName?.givenName, c.fullName?.familyName].filter(Boolean).join(" ") || undefined;
          await signInSocial("apple", c.identityToken, name);
          onDone?.();
        } catch (e) {
          if ((e as { code?: string }).code === "ERR_REQUEST_CANCELED") return;
          Alert.alert(t.auth.failed);
        }
      }}
    />
  );
}
