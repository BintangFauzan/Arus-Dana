import { useContext, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../components/Header";
import CardTabungan from "../components/CardTabungan";
import FormInput from "../components/FormInput";
import History from "../components/History";
import BottomNav from "../components/BottomNav";
import GlassSurface from "../components/GlassSurface";
import { TabunganContext } from "../context/TabunganContext";
import { colors, radius } from "../theme/theme";

export default function BoilerPlate() {
  const {
    dataPengeluaran,
    submitDataDana,
    editInPlace,
    setEditInPlace,
    parseDana,
    formatRibuan,
    editTrigger,
    editTriggerMakan,
    deleteLastTransaction,
    sisaTabungan,
    sisaUangMakan,
  } = useContext(TabunganContext);
  const insets = useSafeAreaInsets();

  const [draftDanaTabungan, setDraftDanaTabungan] = useState("");
  const [draftDanaMakan, setDraftDanaMakan] = useState("");
  const [showForm, setShowForm] = useState(false);

  const totalSaldo = (sisaTabungan || 0) + (sisaUangMakan || 0);
  const formatRupiah = (nilai) =>
    "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(nilai || 0));

  function mulaiEditTabungan() {
    if (editInPlace === "Tabungan") return;
    setDraftDanaTabungan(formatRibuan(String(Math.max(0, Math.round(sisaTabungan || 0)))));
    editTrigger();
  }

  function mulaiEditMakan() {
    if (editInPlace === "Makan") return;
    setDraftDanaMakan(formatRibuan(String(Math.max(0, Math.round(sisaUangMakan || 0)))));
    editTriggerMakan();
  }

  return (
    <LinearGradient colors={colors.surfaceGradient} style={styles.flex}>
      <View style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Header />

          {/* Hero total saldo */}
          <GlassSurface
            style={styles.hero}
            colors={colors.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.heroGlow1} pointerEvents="none" />
            <View style={styles.heroGlow2} pointerEvents="none" />
            <View style={styles.heroTopRow}>
              <Text style={styles.heroLabel}>TOTAL SALDO</Text>
              <View style={styles.growthChip}>
                <Text style={styles.growthChipText}>Arus Dana</Text>
              </View>
            </View>
            <Text style={styles.heroAmount} numberOfLines={1} adjustsFontSizeToFit>
              {formatRupiah(totalSaldo)}
            </Text>
            <View style={styles.heroBottomRow}>
              <View style={styles.heroMini}>
                <Text style={styles.heroMiniLabel}>Tabungan</Text>
                <Text style={styles.heroMiniValue}>{formatRupiah(sisaTabungan)}</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroMini}>
                <Text style={[styles.heroMiniLabel, { color: "#FFEBC2" }]}>Makan</Text>
                <Text style={styles.heroMiniValue}>{formatRupiah(sisaUangMakan)}</Text>
              </View>
            </View>
          </GlassSurface>

          {/* Kartu saldo */}
          <View style={styles.cardRow}>
            <CardTabungan
              type="Tabungan"
              saldo={sisaTabungan}
              editing={editInPlace === "Tabungan"}
              draft={draftDanaTabungan}
              onChangeDraft={setDraftDanaTabungan}
              onPress={mulaiEditTabungan}
              onSave={() =>
                submitDataDana(
                  "tabungan",
                  draftDanaTabungan ? parseDana(draftDanaTabungan) : sisaTabungan || 0,
                )
              }
              onCancel={() => {
                setEditInPlace(null);
                setDraftDanaTabungan("");
              }}
            />
            <CardTabungan
              type="Makan"
              saldo={sisaUangMakan}
              editing={editInPlace === "Makan"}
              draft={draftDanaMakan}
              onChangeDraft={setDraftDanaMakan}
              onPress={mulaiEditMakan}
              onSave={() =>
                submitDataDana(
                  "makan",
                  draftDanaMakan ? parseDana(draftDanaMakan) : sisaUangMakan || 0,
                )
              }
              onCancel={() => {
                setEditInPlace(null);
                setDraftDanaMakan("");
              }}
            />
          </View>

          {/* Riwayat transaksi */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transaksi Terakhir</Text>
            <Text style={styles.sectionLink}>
              {dataPengeluaran?.length || 0} catatan
            </Text>
          </View>

          <GlassSurface style={styles.historyCard}>
            {dataPengeluaran?.length ? (
              dataPengeluaran.map((item, index) => (
                <View key={index}>
                  <History
                    judul={item.deskripsi}
                    biaya={item.nominal}
                    type={item.type}
                    onPressDeleteTransaction={() => deleteLastTransaction(index)}
                    tanggal={item.tanggal}
                    jam={item.jam}
                  />
                  {index < dataPengeluaran.length - 1 && (
                    <View style={styles.historyDivider} />
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Belum ada transaksi.</Text>
            )}
          </GlassSurface>
        </ScrollView>

        <BottomNav active="Beranda" />

        <Pressable
          style={({ pressed }) => [
            styles.fab,
            { bottom: insets.bottom + 90 },
            pressed && styles.fabPressed,
          ]}
          onPress={() => setShowForm(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </View>

      <FormInput visible={showForm} onClose={() => setShowForm(false)} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  hero: {
    marginHorizontal: 20,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingVertical: 20,
    minHeight: 172,
    overflow: "hidden",
  },
  heroGlow1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.1)",
    right: -50,
    top: -80,
  },
  heroGlow2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.07)",
    right: -20,
    bottom: -50,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: "#DDF7E6",
  },
  growthChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  growthChipText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.white,
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.white,
    marginTop: 10,
    marginBottom: 14,
  },
  heroBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
  },
  heroMini: {
    flex: 1,
  },
  heroMiniLabel: {
    fontSize: 11,
    color: "#D3F2DE",
  },
  heroMiniValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 34,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginHorizontal: 14,
  },
  cardRow: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 22,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.onSurface,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  historyCard: {
    marginHorizontal: 20,
    borderRadius: radius.lg,
    paddingVertical: 4,
    overflow: "hidden",
  },
  historyDivider: {
    height: 1,
    backgroundColor: "rgba(11,36,22,0.06)",
    marginLeft: 62,
    marginRight: 14,
  },
  emptyText: {
    padding: 20,
    textAlign: "center",
    color: colors.onSurfaceVariant,
    fontSize: 13,
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 8,
  },
  fabPressed: {
    transform: [{ scale: 0.94 }],
  },
  fabText: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "700",
    color: colors.white,
  },
});
