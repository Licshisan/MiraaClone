import { Episode, RecordItem } from "@/constants/types";
import { File, Paths } from "expo-file-system";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function formatDuration(duration: number) {
  const seconds = duration / 1000;
  if (seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}分 ${s.toString().padStart(2, "0")}秒`;
}

type Props = {
  artwork: string;
  episode: Episode;
};

export default function EpisodeItem({ artwork, episode }: Props) {
  const router = useRouter();

  const saveItem = (newItem: RecordItem) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        // 浏览器 localStorage
        const existing = localStorage.getItem("records.json");
        let records = existing ? JSON.parse(existing) : [];

        // 避免重复
        if (!records.some((r: any) => r.id === newItem.id)) {
          records.push(newItem); // 追加新数据
          localStorage.setItem("records.json", JSON.stringify(records));
        }
      } else {
        // React Native / Expo File API
        const file = new File(Paths.document, "records.json");

        let records: any[] = [];
        if (file.exists) {
          const content = file.textSync();
          records = content ? JSON.parse(content) : [];
        } else {
          file.create(); // 文件不存在就创建
        }

        // 避免重复
        if (!records.some((r) => r.id === newItem.id)) {
          records.push(newItem); // 追加新数据
          file.write(JSON.stringify(records));
        }
      }
    } catch (error) {
      console.error("保存记录失败:", error);
    }
  };

  const handlePress = async () => {
    const newItem: RecordItem = {
      id: episode.id,
      type: "podcast",
      name: episode.name,
      podcastName: episode.podcastName,
      duration: episode.duration,
      coverImage: artwork,
      date: Date.now(),
      uri: episode.uri,
      currentTime: 0,
      mimeType: "audio/mpeg",
    };

    saveItem(newItem);
    router.push({
      pathname: "/player",
      params: { id: episode.id },
    });
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.container}>
      <Image source={{ uri: artwork }} style={styles.cover} />

      <View style={styles.content}>
        <Text style={styles.date}>{formatDate(episode.date)}</Text>

        <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
          {episode.name || " "}
        </Text>

        <Text style={styles.description} numberOfLines={2} ellipsizeMode="tail">
          {episode.description}
        </Text>

        <Text style={styles.duration}>{formatDuration(episode.duration)}</Text>
      </View>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  container: {
    marginHorizontal: 15,
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#f0f2e5",
    marginBottom: 12,
  },
  cover: {
    width: 38,
    height: 38,
    borderRadius: 6,
    marginRight: 12,
    marginTop: 4,
  },
  content: {
    flex: 1,
    flexDirection: "column",
  },
  date: {
    fontSize: 10,
    color: "#666",
    marginBottom: 2,
    fontWeight: "500",
  },
  title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  description: {
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
    marginBottom: 2,
  },
  duration: {
    fontSize: 12,
    fontWeight: 500,
    color: "#5c6741",
  },
});
