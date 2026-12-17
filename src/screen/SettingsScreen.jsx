import { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { saveAiConfig, fetchModels, loadAiConfig } from "../services/aiService";
import GlassSurface from "../components/GlassSurface";
import BottomNav from "../components/BottomNav";
import { colors, radius } from "../theme/theme";

const PROVIDERS = [
  { key: "gemini", label: "Gemini" },
  { key: "openrouter", label: "OpenRouter" },
  { key: "custom", label: "Custom" },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [provider, setProvider] = useState("gemini");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    loadAiConfig().then((c) => {
      setProvider(c.provider || "gemini");
      setApiKey(c.apiKey || "");
      setBaseUrl(c.baseUrl || "");
      setModel(c.model || "");
    });
  }, []);

  const handleProviderChange = (p) => {
    setProvider(p);
    setApiKey("");
    setModel("");
    setModels([]);
  };

  const handleFetchModels = async () => {
    if (!apiKey.trim()) {
      Alert.alert("API Key kosong", "Masukkan API Key terlebih dahulu.");
      return;
    }
    if (provider === "custom" && !baseUrl.trim()) {
      Alert.alert("Base URL kosong", "Masukkan base URL terlebih dahulu.");
      return;
    }
    setLoadingModels(true);
    try {
      const fetched = await fetchModels({
        provider,
        apiKey: apiKey.trim(),
        baseUrl: baseUrl.trim(),
      });
      setModels(fetched);
      if (fetched.length && !model) setModel(fetched[0]);
    } catch (e) {
      Alert.alert("Gagal mengambil model", e.message || "Tidak dapat menghubungi server.");
    } finally {
      setLoadingModels(false);
    }
  };

  const handleSave = async () => {
    const newCfg = {
      provider,
      apiKey: apiKey.trim(),
      baseUrl: provider === "custom" ? baseUrl.trim() : "",
      model: model || undefined,
    };
    await saveAiConfig(newCfg);
    Alert.alert("Tersimpan", "Konfigurasi AI berhasil disimpan.");
  };

  const handleRemove = () => {
    Alert.alert(
      "Hapus konfigurasi?",
      "Aplikasi akan kembali ke API Key bawaan (jika ada).",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          onPress: async () => {
            await AsyncStorage.removeItem("@ai_config");
            setApiKey("");
            setBaseUrl("");
            setModel("");
            setModels([]);
            Alert.alert("Dihapus", "Konfigurasi AI dihapus.");
          },
        },
      ],
    );
  };

  return (
    <LinearGradient colors={colors.surfaceGradient} style={styles.flex}>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.headerTitle}>Pengaturan</Text>
          <Text style={styles.headerSubtitle}>Sumber AI & preferensi</Text>

          <GlassSurface style={styles.card}>
            <Text style={styles.cardTitle}>Sumber AI</Text>
            <Text style={styles.cardSubtitle}>Pilih penyedia model</Text>

            <View style={styles.segmentControl}>
              {PROVIDERS.map((p) => {
                const active = provider === p.key;
                return (
                  <Pressable
                    key={p.key}
                    style={[styles.segment, active && styles.segmentActive]}
                    onPress={() => handleProviderChange(p.key)}
                  >
                    <Text
                      style={[styles.segmentText, active && styles.segmentTextActive]}
                      numberOfLines={1}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {provider === "custom" && (
              <>
                <Text style={styles.label}>Base URL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://api.contoh.com"
                  placeholderTextColor={colors.onSurfaceMuted}
                  value={baseUrl}
                  onChangeText={setBaseUrl}
                  autoCapitalize="none"
                />
              </>
            )}

            <Text style={styles.label}>API Key</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan API Key"
              placeholderTextColor={colors.onSurfaceMuted}
              secureTextEntry
              value={apiKey}
              onChangeText={setApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              style={styles.fetchBtn}
              onPress={handleFetchModels}
              disabled={loadingModels}
            >
              {loadingModels ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Text style={styles.fetchText}>Fetch Daftar Model</Text>
              )}
            </Pressable>
          </GlassSurface>

          <GlassSurface style={styles.card}>
            <Text style={styles.cardTitle}>Model</Text>
            <Text style={styles.cardSubtitle}>
              {models.length > 0 ? `${models.length} model tersedia` : "Model default untuk chat"}
            </Text>

            {models.length > 0 && (
              <FlatList
                data={models}
                keyExtractor={(item, i) => `${item}-${i}`}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const active = model === item;
                  return (
                    <Pressable
                      style={[styles.modelItem, active && styles.modelItemActive]}
                      onPress={() => setModel(item)}
                    >
                      <View style={[styles.radio, active && styles.radioActive]}>
                        {active && <Text style={styles.checkText}>✓</Text>}
                      </View>
                      <Text
                        style={[styles.modelText, active && styles.modelTextActive]}
                        numberOfLines={1}
                      >
                        {item}
                      </Text>
                      {active && <Text style={styles.activeLabel}>Aktif</Text>}
                    </Pressable>
                  );
                }}
              />
            )}

            <Text style={styles.label}>Model (bisa diketik manual)</Text>
            <TextInput
              style={styles.input}
              placeholder="mis. gemini-2.0-flash-lite"
              placeholderTextColor={colors.onSurfaceMuted}
              value={model}
              onChangeText={setModel}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </GlassSurface>

          <Pressable
            style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Simpan Pengaturan</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
            onPress={handleRemove}
          >
            <Text style={styles.removeText}>Hapus API Key</Text>
          </Pressable>

          <Text style={styles.version}>Arus Dana v1.0.0</Text>
        </ScrollView>

        <BottomNav active="Settings" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.onSurface,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
    marginBottom: 18,
  },
  card: {
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.onSurface,
  },
  cardSubtitle: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 2,
    marginBottom: 12,
  },
  segmentControl: {
    flexDirection: "row",
    backgroundColor: colors.surfaceContainer,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: 4,
  },
  segment: {
    flex: 1,
    height: 36,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  segmentActive: {
    backgroundColor: colors.primaryContainer,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.onSurfaceVariant,
  },
  segmentTextActive: {
    fontWeight: "700",
    color: colors.primaryDark,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3F4A3F",
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.onSurface,
  },
  fetchBtn: {
    marginTop: 12,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    paddingVertical: 12,
    alignItems: "center",
  },
  fetchText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  modelItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 13,
    marginBottom: 8,
    gap: 10,
  },
  modelItemActive: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#B9C6B9",
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.white,
  },
  modelText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    color: "#3F4A3F",
  },
  modelTextActive: {
    fontWeight: "600",
    color: colors.primaryDark,
  },
  activeLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
  },
  saveText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  removeBtn: {
    backgroundColor: colors.errorContainer,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.pill,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 16,
  },
  removeText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.error,
  },
  version: {
    textAlign: "center",
    fontSize: 11,
    color: colors.onSurfaceMuted,
  },
  pressed: {
    opacity: 0.85,
  },
});
