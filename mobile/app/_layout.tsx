import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function RootLayout() {
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(() => {});
    return () => data.subscription.unsubscribe();
  }, []);

  return <>
    <StatusBar style="dark" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#f8f6fb" } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" options={{ presentation: "modal", headerShown: true, title: "ورود به MEG Market", headerTintColor: "#54218d" }} />
      <Stack.Screen name="product/[id]" options={{ headerShown: true, title: "جزئیات آگهی", headerTintColor: "#54218d" }} />
    </Stack>
  </>;
}