import { RecordItem } from "@/constants/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

function formatDuration(duration: number) {
  const seconds = duration / 1000;
  if (seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
export default function SearchItem({ item }: { item: Partial<RecordItem> }) {
  return (
    <TouchableOpacity style={styles.listItem}>
      <View style={styles.iconWrapper}>
        <MaterialIcons name="podcasts" size={20} />
      </View>

      <View style={styles.textWrapper}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.duration}>{formatDuration(item.duration || 0)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  listItem: {
    padding: 20,
    flexDirection: "row",
  },
  iconWrapper: {
    backgroundColor: "#e1e3d8",
    borderRadius: 20,
    padding: 8,
    alignSelf: "flex-start",
  },

  textWrapper: {
    marginLeft: 12,
  },

  name: {
    fontSize: 14,
    fontWeight: "bold",
  },

  duration: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#586f46",
    marginTop: 4,
  },
});
