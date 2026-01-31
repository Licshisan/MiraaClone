import AudioControls from "@/components/AudioControls";
import TranscriptionButton from "@/components/TranscriptionButton";
import TranscriptList from "@/components/TranscriptList";
import { RecordItem, Sentence } from "@/constants/types";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer } from "expo-audio";
import { File, Paths } from "expo-file-system";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PlayerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams() as { id: string };
  const [headerColor, setHeaderColor] = useState("#f8faef");

  const [currentItem, setCurrentItem] = useState<RecordItem | null>(null);
  const [transcription, setTranscription] = useState<Sentence[]>([]);

  const player = useAudioPlayer(currentItem?.uri || "");

  useEffect(() => {
    const loadItem = async () => {
      try {
        let json: string | null = null;

        // 读取 records.json
        if (typeof window !== "undefined" && window.localStorage) {
          json = localStorage.getItem("records.json");
        } else {
          const file = new File(Paths.document, "records.json");
          if (file.exists) {
            json = file.textSync();
          }
        }

        if (!json) return;

        const allRecords: RecordItem[] = JSON.parse(json);

        // 找到当前 item
        const item = allRecords.find((r) => r.id === params.id);
        if (!item) return;

        setCurrentItem(item);

        // 读取 item 对应的 transcription
        let transJson: string | null = null;
        if (typeof window !== "undefined" && window.localStorage) {
          transJson = localStorage.getItem(`${item.id}.json`);
        } else {
          const transFile = new File(Paths.document, `${item.id}.json`);
          if (transFile.exists) {
            transJson = transFile.textSync();
          }
        }

        setTranscription(transJson ? JSON.parse(transJson) : []);
      } catch (error) {
        console.error("读取 item 或 transcription 失败:", error);
      }
    };

    loadItem();
  }, [params.id]);

  const onBack = () => {
    player.pause();
    router.back();
  };

  if (!currentItem) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>找不到播放记录</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: headerColor }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={26} color="#333" />
        </TouchableOpacity>

        <View style={styles.textContainer}>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.title}>
            {currentItem.name}
          </Text>
          <View style={styles.podcastRow}>
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.podcast}>
              {currentItem.podcastName}
            </Text>
            <Ionicons name="chevron-forward" color="#576143" />
          </View>
        </View>
        <View style={styles.icons}>
          <TouchableOpacity>
            <Ionicons name="cloud-download-outline" size={22} />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="grid-outline" size={22} />
          </TouchableOpacity>
        </View>
      </View>

      {transcription.length === 0 ? (
        <TranscriptionButton item={currentItem} onTranscriptionComplete={setTranscription} />
      ) : (
        <TranscriptList
          data={transcription}
          player={player}
          onScroll={(e) => setHeaderColor(e.nativeEvent.contentOffset.y > 60 ? "#f0f2e5" : "#f8faef")}
        />
      )}

      <AudioControls player={player} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    justifyContent: "space-between",
  },
  backButton: {
    padding: 6,
  },
  textContainer: {
    flexDirection: "column",
    marginLeft: 12,
  },

  title: {
    fontSize: 16,
    maxWidth: 200,
    flexShrink: 1,
  },

  podcastRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  podcast: {
    fontSize: 12,
    maxWidth: 200,
    color: "#576143",
    flexShrink: 1,
  },
  icons: { flexDirection: "row", alignItems: "center", gap: 20 },
});
