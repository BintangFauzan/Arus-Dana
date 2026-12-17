import { useContext, useState, useRef, useEffect } from "react";
import * as ImagePicker from "expo-image-picker";
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { TabunganContext } from "../context/TabunganContext";
import { askAI, getAiConfigStatus } from "../services/aiService";
import ModalPopup from "../components/ModalPopup";
import BottomNav from "../components/BottomNav";
import GlassSurface from "../components/GlassSurface";
import { colors, radius } from "../theme/theme";

// Ambil blok data transaksi dari jawaban AI. Blok hanya dianggap valid jika
// berisi transaksi nyata, supaya sapaan/pertanyaan tidak memicu popup konfirmasi.
function parseTransactionAnswer(answer) {
  const regex = /(?:###DATA_START###|```json\s*)([\s\S]*?)(?:###DATA_END###|```)/;
  const match = answer.match(regex);
  if (!match) return { data: null, text: answer };

  const text = answer.replace(regex, "").trim();
  try {
    const data = JSON.parse(match[1]);
    const nominal = Number(String(data.nominal ?? "").replace(/[^\d-]/g, ""));
    const validType = data.type === "makan" || data.type === "tabungan";
    if (!data.deskripsi || !validType || !nominal || nominal <= 0) {
      return { data: null, text };
    }
    return { data, text };
  } catch (e) {
    return { data: null, text };
  }
}

export default function AiScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState("");
  const [message, setMessage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [pendingData, setPendingData] = useState(null);
  const scrollViewRef = useRef(null);

  const {
    dataUang,
    dataPengeluaran,
    sisaTabungan,
    sisaUangMakan,
    submitPengeluaran,
  } = useContext(TabunganContext);

  useEffect(() => {
    if (scrollViewRef.current && message.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [message]);

  const checkAiConfiguration = async () => {
    const status = await getAiConfigStatus();
    if (!status.hasKey) {
      Alert.alert(
        "AI Belum Dapat Digunakan",
        "Anda belum menambahkan API Key. Buka Settings dan masukkan API Key terlebih dahulu.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Buka Settings", onPress: () => navigation.navigate("Settings") },
        ],
      );
      return false;
    }
    if (!status.hasModel) {
      Alert.alert(
        "AI Belum Dapat Digunakan",
        "Anda belum memilih model AI. Buka Settings dan pilih model terlebih dahulu.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Buka Settings", onPress: () => navigation.navigate("Settings") },
        ],
      );
      return false;
    }
    return true;
  };

  const handleCamera = async () => {
    const ok = await checkAiConfiguration();
    if (!ok) return;
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled) {
      setLoading(true);
      setMessage((prevState) => [
        ...prevState,
        { from: "user", text: "[Foto Struk]" },
      ]);
      try {
        const answer = await askAI(
          "Analisis struk belanja ini dan ekstrak datanya",
          buildContext(),
          result.assets[0].base64,
        );
        const { data: extractedData, text: cleanMsg } = parseTransactionAnswer(answer);
        if (extractedData) {
          setPendingData(extractedData);
          setMessage((prevState) => [...prevState, { from: "ai", text: cleanMsg }]);
          setIsModalVisible(true);
        } else {
          setMessage((prevState) => [...prevState, { from: "ai", text: cleanMsg }]);
        }
      } catch (e) {
        console.error("Error in handleCamera:", e);
      } finally {
        setLoading(false);
      }
    }
  };

  function buildContext() {
    const tabungan = dataUang?.tabungan?.dana ?? 0;
    const makan = dataUang?.makan?.dana ?? 0;
    const now = new Date();
    const tigaPuluhHariLalu = now - 30 * 24 * 60 * 60 * 1000;
    const sebulanLalu = new Date(tigaPuluhHariLalu);

    const recentTransactions = dataPengeluaran
      .filter((t) => {
        const cleanDate = t.tanggal.includes("/")
          ? t.tanggal.split("/").reverse().join("-")
          : t.tanggal;
        const itemDate = new Date(cleanDate + "T" + t.jam);
        return itemDate >= sebulanLalu;
      })
      .map((t) => {
        const cleanDate = t.tanggal.includes("/")
          ? t.tanggal.split("/").reverse().join("-")
          : t.tanggal;
        const finalItemDate = new Date(cleanDate + "T" + t.jam);
        return `${finalItemDate.toLocaleDateString("id-ID")} ${finalItemDate.toLocaleTimeString("id-ID")}: ${t.deskripsi} (Rp ${t.nominal.toLocaleString("id-ID")}) [${t.type}]`;
      })
      .join("\n");

    return `
              Tanggal Hari Ini:
              ${now.toLocaleDateString("id-ID")}

              Saldo Awal:
              - Tabungan: Rp ${tabungan.toLocaleString("id-ID")}
              - Makan: Rp ${makan.toLocaleString("id-ID")}

              Sisa Saat Ini:
              - Sisa Tabungan: Rp ${(sisaTabungan || 0).toLocaleString("id-ID")}
              - Sisa Makan: Rp ${(sisaUangMakan || 0).toLocaleString("id-ID")}

              Riwayat Transaksi 30 Hari Terakhir":
              ${recentTransactions || "Belum ada transaksi."}
    `.trim();
  }

  async function sendMessage() {
    const ok = await checkAiConfiguration();
    if (!ok) return;
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessage((prevState) => [...prevState, { from: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const answer = await askAI(userMessage, buildContext());
      const { data: extractedData, text: cleanMsg } = parseTransactionAnswer(answer);

      if (extractedData) {
        setPendingData(extractedData);
        setMessage((prevState) => [...prevState, { from: "ai", text: cleanMsg }]);
        setIsModalVisible(true);
      } else {
        setMessage((prevState) => [...prevState, { from: "ai", text: cleanMsg }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleConfirmAiInput = async () => {
    if (pendingData) {
      const ok = await submitPengeluaran(pendingData.type, pendingData);
      if (ok) {
        setIsModalVisible(false);
        setPendingData(null);
      }
    }
  };

  const examples = [
    "Berapa sisa tabungan saya?",
    "Berapa total pengeluaran makan?",
    "Bakso 15rb",
  ];

  return (
    <LinearGradient colors={colors.surfaceGradient} style={styles.flex}>
      <View style={styles.container}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ModalPopup
            visible={isModalVisible}
            data={pendingData}
            CloseModal={() => setIsModalVisible(false)}
            onConfirm={handleConfirmAiInput}
          />

          <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
            <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>←</Text>
            </Pressable>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Asisten AI</Text>
              <Text style={styles.headerSubtitle}>Catat pengeluaran lewat chat</Text>
            </View>
            <View style={styles.sparkle}>
              <Text style={styles.sparkleText}>✦</Text>
            </View>
          </View>

          <ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps="handled"
            style={styles.flex}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            {message.length === 0 ? (
              <View style={styles.welcome}>
                <GlassSurface style={styles.welcomeBubble}>
                  <Text style={styles.welcomeTitle}>Halo! Saya Asisten AI</Text>
                  <Text style={styles.welcomeText}>
                    Ketik pengeluaran seperti "Bakso 15rb" atau tanya soal keuanganmu.
                  </Text>
                </GlassSurface>
                <View style={styles.chipsRow}>
                  {examples.map((contoh) => (
                    <Pressable
                      key={contoh}
                      style={styles.chip}
                      onPress={() => setInput(contoh)}
                    >
                      <Text style={styles.chipText}>{contoh}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : (
              message.map((msg, idx) =>
                msg.from === "user" ? (
                  <View key={idx} style={styles.userBubble}>
                    <Text style={styles.userText}>{msg.text}</Text>
                  </View>
                ) : (
                  <GlassSurface key={idx} style={styles.aiBubble}>
                    <Text style={styles.aiText}>{msg.text}</Text>
                  </GlassSurface>
                ),
              )
            )}
            {loading && (
              <View style={styles.loading}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.loadingText}>AI sedang mengetik...</Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.inputRow}>
            <Pressable style={styles.photoBtn} onPress={handleCamera}>
              <Text style={styles.photoText}>Foto</Text>
            </Pressable>
            <GlassSurface style={styles.inputBar}>
              <TextInput
                multiline
                style={styles.input}
                placeholder="Tulis pengeluaran..."
                placeholderTextColor={colors.onSurfaceMuted}
                value={input}
                onChangeText={setInput}
                editable={!loading}
              />
              <Pressable
                style={[styles.sendBtn, loading && styles.sendDisabled]}
                onPress={sendMessage}
                disabled={loading}
              >
                <Text style={styles.sendText}>→</Text>
              </Pressable>
            </GlassSurface>
          </View>
        </KeyboardAvoidingView>

        <BottomNav active="AiScreen" />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  backText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.onSurface,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onSurface,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  sparkle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  sparkleText: {
    fontSize: 16,
    color: colors.primaryDark,
  },
  chatContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  welcome: {
    flex: 1,
    paddingTop: 24,
    alignItems: "center",
  },
  welcomeBubble: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
    borderBottomLeftRadius: 6,
    padding: 16,
    maxWidth: "92%",
    alignSelf: "flex-start",
  },
  welcomeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onSurface,
    marginBottom: 4,
  },
  welcomeText: {
    fontSize: 13,
    color: colors.onSurface,
    lineHeight: 19,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
  },
  chip: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.primaryContainer,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 10,
    maxWidth: "80%",
  },
  userText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primaryDark,
  },
  aiBubble: {
    alignSelf: "flex-start",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 10,
    maxWidth: "85%",
  },
  aiText: {
    fontSize: 13,
    color: "#1A1C19",
    lineHeight: 19,
  },
  loading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  loadingText: {
    marginLeft: 8,
    color: colors.onSurfaceVariant,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  photoBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: "center",
    justifyContent: "center",
  },
  photoText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.onSurfaceVariant,
  },
  inputBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    minHeight: 56,
    paddingLeft: 20,
    paddingRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.onSurface,
    paddingVertical: 8,
    maxHeight: 80,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendDisabled: {
    opacity: 0.6,
  },
  sendText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.white,
  },
});
