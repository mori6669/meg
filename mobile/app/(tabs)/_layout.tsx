import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const purple = "#64289b";
export default function TabLayout() {
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: purple,
    tabBarInactiveTintColor: "#8a8292",
    tabBarStyle: { height: 66, paddingTop: 7, paddingBottom: 8, backgroundColor: "#fff", borderTopColor: "#eee7f5" },
    tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
  }}>
    <Tabs.Screen name="index" options={{ title: "خانه", tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} /> }} />
    <Tabs.Screen name="categories" options={{ title: "دسته‌ها", tabBarIcon: ({ color, size }) => <Ionicons name="grid" color={color} size={size} /> }} />
    <Tabs.Screen name="sell" options={{ title: "ثبت آگهی", tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" color={color} size={size + 7} /> }} />
    <Tabs.Screen name="profile" options={{ title: "حساب من", tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" color={color} size={size} /> }} />
  </Tabs>;
}