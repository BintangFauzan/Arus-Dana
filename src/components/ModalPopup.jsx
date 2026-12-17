import { Modal, StyleSheet, View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GlassSurface from "./GlassSurface";
import { colors, radius } from "../theme/theme";

export default function ModalPopup({ visible, data, CloseModal, onConfirm }) {
  const insets = useSafeAreaInsets();
  if (!data) return null;

  const isMakan = data.type === "makan";

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      statusBarTranslucent
      onRequestClose={CloseModal}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={CloseModal} />
        <GlassSurface
          style={{
            ...styles.sheet,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
          }}
          colors={["rgba(255,255,255,0.98)", "rgba(247,251,247,0.95)"]}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>Konfirmasi Catatan AI</Text>
          <Text style={styles.subtitle}>Periksa dulu sebelum disimpan</Text>

          <View style={styles.previewCard}>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Keterangan</Text>
              <Text style={styles.previewValue}>{data.deskripsi}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Nominal</Text>
              <Text style={[styles.previewValue, styles.amountText]}>
                Rp {Number(data.nominal).toLocaleString("id-ID")}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Sumber Dana</Text>
              <View
                style={[
                  styles.typeBadge,
                  { backgroundColor: isMakan ? colors.tertiaryContainer : colors.primarySoft },
                ]}
              >
                <Text
                  style={[
                    styles.typeBadgeText,
                    { color: isMakan ? colors.tertiaryText : "#14633B" },
                  ]}
                >
                  {data.type?.toUpperCase()}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Waktu</Text>
              <Text style={styles.previewValue}>
                {data.tanggal} • {data.jam}
              </Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.cancelBtn} onPress={CloseModal}>
              <Text style={styles.cancelBtnText}>Batal</Text>
            </Pressable>
            <Pressable style={styles.confirmBtn} onPress={onConfirm}>
              <Text style={styles.confirmBtnText}>Simpan Transaksi</Text>
            </Pressable>
          </View>
        </GlassSurface>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.9)",
  },
  handle: {
    width: 44,
    height: 5,
    backgroundColor: "#C6D0C4",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.onSurface,
  },
  subtitle: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
    marginBottom: 16,
  },
  previewCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#DCE7DC",
    marginBottom: 20,
  },
  previewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(11,36,22,0.06)",
  },
  previewLabel: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  previewValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.onSurface,
    flex: 1,
    textAlign: "right",
    marginLeft: 10,
  },
  amountText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceContainer,
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onSurfaceVariant,
  },
  confirmBtn: {
    flex: 1.3,
    paddingVertical: 15,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 5,
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
});
