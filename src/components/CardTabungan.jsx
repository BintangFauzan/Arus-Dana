import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import GlassSurface from "./GlassSurface";
import { colors, radius } from "../theme/theme";
import { useContext } from "react";
import { TabunganContext } from "../context/TabunganContext";

export default function CardTabungan({
  type,
  saldo,
  editing,
  draft,
  onChangeDraft,
  onPress,
  onSave,
  onCancel,
}) {
  const { formatRibuan, parseDana } = useContext(TabunganContext);
  const isMakan = type === "Makan";
  const saldoDana = Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(saldo || 0);

  const theme = isMakan
    ? {
        label: "MAKAN",
        letter: "M",
        badgeBg: colors.tertiaryContainer,
        badgeText: colors.tertiaryText,
        labelColor: colors.tertiaryText,
        footerColor: "#6B5A3A",
        tint: "rgba(251,188,5,0.08)",
        buttonColor: colors.tertiary,
        buttonText: colors.onTertiaryContainer,
      }
    : {
        label: "TABUNGAN",
        letter: "T",
        badgeBg: colors.primarySoft,
        badgeText: "#14633B",
        labelColor: "#2D6A48",
        footerColor: colors.onSurfaceVariant,
        tint: "rgba(52,168,83,0.08)",
        buttonColor: colors.primary,
        buttonText: colors.white,
      };

  function handleChangeText(text) {
    onChangeDraft?.(formatRibuan(text));
  }

  return (
    <Pressable onPress={onPress} style={styles.wrapper}>
      <GlassSurface style={styles.card}>
        <View style={[styles.tint, { backgroundColor: theme.tint }]} pointerEvents="none" />
        <View style={styles.topRow}>
          <View style={[styles.badge, { backgroundColor: theme.badgeBg }]}>
            <Text style={[styles.badgeText, { color: theme.badgeText }]}>
              {theme.letter}
            </Text>
          </View>
          <Text style={[styles.label, { color: theme.labelColor }]}>
            {theme.label}
          </Text>
        </View>

        {editing ? (
          <TextInput
            style={styles.amountInput}
            value={draft}
            onChangeText={handleChangeText}
            keyboardType="numeric"
            autoFocus
            placeholder="0"
            placeholderTextColor={colors.onSurfaceMuted}
            selectTextOnFocus
          />
        ) : (
          <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
            Rp {saldoDana}
          </Text>
        )}

        <Text style={[styles.footer, { color: theme.footerColor }]}>
          {isMakan ? "Sisa anggaran" : "Saldo saat ini"}
        </Text>

        {editing && (
          <View style={styles.editRow}>
            <Pressable
              style={[styles.editBtn, { backgroundColor: theme.buttonColor }]}
              onPress={onSave}
            >
              <Text style={[styles.editBtnText, { color: theme.buttonText }]}>OK</Text>
            </Pressable>
            <Pressable style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelBtnText}>Batal</Text>
            </Pressable>
          </View>
        )}
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  card: {
    borderRadius: radius.lg,
    padding: 14,
    minHeight: 146,
    overflow: "hidden",
  },
  tint: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    right: -40,
    top: -46,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 15,
    fontWeight: "700",
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  amount: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onSurface,
  },
  amountInput: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onSurface,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.primary,
    paddingVertical: 0,
    paddingBottom: 2,
  },
  footer: {
    fontSize: 11,
    marginTop: 10,
  },
  editRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  editBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.pill,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.onSurfaceVariant,
  },
});
