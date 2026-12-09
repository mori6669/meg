import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";
import { api, type Product } from "@/lib/api";

const purple = "#64289b";
const money = (value: number) => new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 3 }).format(value);

export default function HomeScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const selectedCategory = typeof params.category === "string" ? params.category : undefined;
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { setError(""); const result = await api.products(selectedCategory); setProducts(result.products ?? []); }
    catch (e) { setError(e instanceof Error ? e.message : "خطا در دریافت آگهی‌ها"); }
    finally { setLoading(false); }
  }, [selectedCategory]);
  useEffect(() => { void load(); }, [load]);
  const filtered = products.filter(p => (p.title + " " + p.description + " " + p.category).toLowerCase().includes(query.trim().toLowerCase()));

  return <View style={s.screen}>
    <FlatList
      data={filtered}
      keyExtractor={item => item.id}
      numColumns={2}
      columnWrapperStyle={s.row}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={purple} />}
      ListHeaderComponent={<>
        <View style={s.brandRow}><View style={s.logo}><Text style={s.pi}>π</Text></View><View><Text style={s.brand}>MEG MARKET</Text><Text style={s.tag}>بازار خرید و فروش جامعه Pi</Text></View></View>
        <View style={s.hero}><Text style={s.heroTitle}>خرید و فروش آسان</Text><Text style={s.heroText}>کالای موردنظرت را پیدا کن یا آگهی خودت را ثبت کن.</Text><Text style={s.heroPi}>π</Text></View>
        <TextInput value={query} onChangeText={setQuery} placeholder="جست‌وجو در آگهی‌ها..." placeholderTextColor="#8b8295" style={s.search} textAlign="right" />
        <View style={s.sectionHead}><Text style={s.sectionTitle}>آگهی‌های جدید</Text><Text style={s.count}>{filtered.length} آگهی</Text></View>
        {!!error && <Pressable onPress={load} style={s.error}><Text style={s.errorText}>{error}  •  تلاش دوباره</Text></Pressable>}
        {loading && products.length === 0 ? <ActivityIndicator color={purple} style={{ margin: 28 }} /> : null}
        {!loading && filtered.length === 0 ? <Text style={s.empty}>هنوز آگهی فعالی وجود ندارد.</Text> : null}
      </>}
      renderItem={({ item }) => <Link href={{ pathname: "/product/[id]", params: { id: item.id } }} asChild><Pressable style={s.card}>
        {item.image_urls?.[0] ? <Image source={{ uri: item.image_urls[0] }} style={s.image} /> : <View style={[s.image, s.imageEmpty]}><Text style={s.imageIcon}>π</Text></View>}
        <Text style={s.productTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={s.price}>{money(item.price)} π</Text>
        <Text style={s.location} numberOfLines={1}>{item.location || "بدون موقعیت"}</Text>
      </Pressable></Link>}
    />
  </View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8f6fb" }, content: { padding: 16, paddingBottom: 30 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 18 },
  logo: { width: 48, height: 48, borderRadius: 16, backgroundColor: purple, alignItems: "center", justifyContent: "center" },
  pi: { color: "#ffd15a", fontSize: 31, fontWeight: "900" }, brand: { color: "#54218d", fontWeight: "900", fontSize: 19, letterSpacing: .5 },
  tag: { color: "#87729a", fontSize: 11, marginTop: 2 },
  hero: { backgroundColor: "#54218d", borderRadius: 23, padding: 22, minHeight: 145, overflow: "hidden", marginBottom: 16 },
  heroTitle: { color: "#fff", fontSize: 23, fontWeight: "900", textAlign: "right" },
  heroText: { color: "#eee3fa", fontSize: 13, textAlign: "right", marginTop: 8, maxWidth: "78%", lineHeight: 22 },
  heroPi: { position: "absolute", left: 13, bottom: -25, color: "rgba(255,209,90,.18)", fontSize: 125, fontWeight: "900" },
  search: { backgroundColor: "#fff", borderColor: "#e9e0f1", borderWidth: 1, borderRadius: 15, paddingHorizontal: 15, height: 49, color: "#30243b", marginBottom: 20 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sectionTitle: { color: "#3d2852", fontSize: 17, fontWeight: "900" }, count: { color: "#8a7a98", fontSize: 12 },
  row: { gap: 12 }, card: { flex: 1, backgroundColor: "#fff", borderRadius: 17, padding: 9, marginBottom: 12, borderWidth: 1, borderColor: "#eee7f4" },
  image: { width: "100%", height: 125, borderRadius: 12, backgroundColor: "#f0eaf6" }, imageEmpty: { alignItems: "center", justifyContent: "center" },
  imageIcon: { color: "#a88ac4", fontSize: 54, fontWeight: "900" }, productTitle: { color: "#33243e", fontSize: 13, fontWeight: "700", textAlign: "right", marginTop: 9, minHeight: 38 },
  price: { color: purple, fontSize: 14, fontWeight: "900", textAlign: "right", marginTop: 6 }, location: { color: "#8b8292", fontSize: 11, textAlign: "right", marginTop: 5 },
  empty: { color: "#807487", textAlign: "center", padding: 28 }, error: { padding: 12, backgroundColor: "#fff1f0", borderRadius: 12, marginBottom: 12 },
  errorText: { color: "#a3322b", textAlign: "right", fontSize: 12 },
});