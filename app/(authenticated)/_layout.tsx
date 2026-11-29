import { Stack } from "expo-router";

export const unstable_settings = {
  initialRouteName: "dashboard",
};

export default function AuthenticatedLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="order" />
    </Stack>
  );
}
