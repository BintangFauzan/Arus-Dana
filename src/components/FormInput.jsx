import { useContext } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabunganContext } from "../context/TabunganContext";
import { colors, radius, spacing } from "../theme/theme";

export default function FormInput({ visible, onClose }) {
  const {
    formInput,
    setFormInput,
    submitPengeluaran,
    handleDateAndTimeChange,
    handleTimeChange,
    setShow,
    setShowTime,
    show,
    showTime,
    formatRibuan,
  } = useContext(TabunganContext);
  const insets = useSafeAreaInsets();

  async function handleSubmit(type) {
    const ok = await submitPengeluaran(type);
    if (ok) {
      onClose?.();
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable style={styles.scrim} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <View style={styles.handle} />

          <View style={styles.titleRow}>
            <View style={styles.flex}>
              <Text style={styles.sheetTitle}>Tambah Pengeluaran</Text>
              <Text style={styles.sheetSubtitle}>Catat cepat, pilih sumber dana</Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={6}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Nominal</Text>
          <TextInput
            style={[styles.input, styles.amountInput]}
            placeholder="Rp 0"
            placeholderTextColor={colors.onSurfaceMuted}
            keyboardType="numeric"
            value={formInput.nominal}
            onChangeText={(e) => setFormInput({ ...formInput, nominal: formatRibuan(e) })}
          />

          <Text style={styles.label}>Keterangan</Text>
          <TextInput
            style={styles.input}
            placeholder="misal: Bakso"
            placeholderTextColor={colors.onSurfaceMuted}
            value={formInput.deskripsi}
            onChangeText={(e) => setFormInput({ ...formInput, deskripsi: e })}
          />

          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>Tanggal</Text>
              <Pressable
                style={styles.pickerField}
                onPress={() => {
                  setShow(true);
                  setShowTime(false);
                }}
              >
                <Text style={styles.pickerValue}>
                  {formInput.tanggal.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </Text>
                <Text style={styles.pickerHint}>Ubah tanggal</Text>
              </Pressable>
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Jam</Text>
              <Pressable
                style={styles.pickerField}
                onPress={() => {
                  setShowTime(true);
                  setShow(false);
                }}
              >
                <Text style={styles.pickerValue}>
                  {formInput.jam.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
                <Text style={styles.pickerHint}>Ubah jam</Text>
              </Pressable>
            </View>
          </View>

          {show && (
            <DateTimePicker
              value={formInput.tanggal}
              mode="date"
              is24Hour
              display="default"
              onChange={handleDateAndTimeChange}
            />
          )}
          {showTime && (
            <DateTimePicker
              value={formInput.jam}
              mode="time"
              is24Hour
              display="spinner"
              onChange={handleTimeChange}
            />
          )}

          <Text style={styles.label}>Sumber Dana</Text>
          <View style={styles.row}>
            <Pressable
              style={({ pressed }) => [
                styles.sourceBtn,
                styles.sourceTabungan,
                pressed && styles.pressed,
              ]}
              onPress={() => handleSubmit("tabungan")}
            >
              <Text style={styles.sourceTabunganText}>− Tabungan</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.sourceBtn,
                styles.sourceMakan,
                pressed && styles.pressed,
              ]}
              onPress={() => handleSubmit("makan")}
            >
              <Text style={styles.sourceMakanText}>− Makan</Text>
            </Pressable>
          </View>

          <Pressable style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Batal</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.scrim,
  },
  sheet: {
    marginTop: "auto",
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#0B2416",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 16,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#C6D0C4",
    alignSelf: "center",
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onSurface,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#667066",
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.onSurface,
  },
  amountInput: {
    fontSize: 20,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  pickerField: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pickerValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.onSurface,
  },
  pickerHint: {
    fontSize: 10,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  sourceBtn: {
    flex: 1,
    borderRadius: radius.pill,
    paddingVertical: 15,
    alignItems: "center",
  },
  sourceTabungan: {
    backgroundColor: colors.primary,
  },
  sourceMakan: {
    backgroundColor: colors.tertiary,
    borderWidth: 1,
    borderColor: colors.tertiaryBorder,
  },
  sourceTabunganText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  sourceMakanText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onTertiaryContainer,
  },
  cancelBtn: {
    marginTop: 6,
    paddingVertical: 14,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.onSurfaceVariant,
  },
  pressed: {
    opacity: 0.8,
  },
});
