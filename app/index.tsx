import { Redirect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";

export default function Index() {
  const { signed } = useAuth();

  if (signed) {
    return <Redirect href="/(authenticated)/dashboard" />;
  }

  return <Redirect href="/login" />;
}
