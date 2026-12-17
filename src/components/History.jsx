import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors, radius } from "../theme/theme";

export default function History({ judul, biaya, type, onPressDeleteTransaction, tanggal, jam }) {
  const isMakan = type === "makan";
  const historiBiaya = new Intl.NumberFormat("id-ID").format(biaya || 0);

  let tanggalNormal;
  if (tanggal.includes("/")) {
    tanggalNormal = tanggal.split("/").reverse().join("-");
  } else {
    tanggalNormal = tanggal;
  }

  const finalDateObj = new Date(tanggalNormal + "T" + jam);

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.icon,
          { backgroundColor: isMakan ? colors.tertiaryContainer : colors.primarySoft },
        ]}
      >
        <Text
          style={[
            styles.iconText,
            { color: isMakan ? colors.tertiaryText : "#14633B" },
          ]}
        >
          {isMakan ? "M" : "T"}
        </Text>
      </View>

      <View style={styles.left}>
        <Text style={styles.desc} numberOfLines={1}>
          {judul}
        </Text>
        <Text style={styles.dateTime}>
          {finalDateObj.toLocaleDateString("id-ID")} •{" "}
          {finalDateObj.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>

      <Text style={[styles.amount, { color: isMakan ? colors.tertiaryAmount : colors.primary }]}>
        -Rp {historiBiaya}
      </Text>

      <Pressable onPress={onPressDeleteTransaction} style={styles.deleteBtn} hitSlop={8}>
        <Text style={styles.deleteBtnText}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 13,
    fontWeight: "700",
  },
  left: {
    flex: 1,
  },
  desc: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.onSurface,
  },
  dateTime: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  amount: {
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 8,
  },
  deleteBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.04)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  deleteBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.onSurfaceMuted,
  },
});
