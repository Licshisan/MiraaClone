import EpisodeItem from "@/components/EpisodeItem";
import { Episode, Podcast } from "@/constants/types";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function PodcastsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams() as unknown as Podcast;
  const insets = useSafeAreaInsets();
  const [headerColor, setHeaderColor] = useState("#f8faef");

  const [episodeList, setEpisodeList] = useState<Episode[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const onBack = () => router.back();

  const fetchEpisodeList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://itunes.apple.com/lookup?id=${params.id}&entity=podcastEpisode`);
      const data = await response.json();
      const results = data.results.slice(1).map((item: any) => {
        return {
          id: item.episodeGuid,
          podcastName: item.collectionName,
          name: item.trackName,
          description: item.description ?? item.shortDescription ?? "",
          uri: item.episodeUrl,
          duration: item.trackTimeMillis,
          date: item.releaseDate,
        };
      });

      setEpisodeList(results);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEpisodeList();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: headerColor }]}>
      {/* 顶部返回栏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={26} color="#333" />
        </TouchableOpacity>
      </View>

      {/* 主内容区域 */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        onScroll={(e) => setHeaderColor(e.nativeEvent.contentOffset.y > 0 ? "#f0f2e5" : "#f8faef")}
      >
        {/* 播客信息区 */}
        <View style={styles.podcastInfo}>
          <Image source={{ uri: params.artwork }} style={styles.artwork} />
          <View style={styles.podcastText}>
            <Text style={styles.podcastName}>{params.name}</Text>
            <Text style={styles.podcastArtist}>{params.artist}</Text>
          </View>
        </View>

        {/* 加载 */}
        {loading && (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <ActivityIndicator />
          </View>
        )}

        {/* 播客描述 */}
        {!loading && (
          <>
            <View style={styles.episodeCountContainer}>
              <Text style={styles.episodeCount}>共{params.count}集</Text>
            </View>

            {episodeList.map((episode) => (
              <EpisodeItem artwork={params.artwork} episode={episode} key={episode.id} />
            ))}
          </>
        )}
      </ScrollView>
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
    padding: 12,
    justifyContent: "space-between",
  },
  backButton: {
    padding: 6,
  },

  scroll: {
    backgroundColor: "#f8faef",
  },
  scrollContent: {
    paddingBottom: 120,
    flexGrow: 1,
  },
  podcastInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  artwork: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 22,
  },
  podcastText: {
    flex: 1,
  },
  podcastName: {
    fontSize: 22,
    marginBottom: 6,
  },
  podcastArtist: {
    fontSize: 14,
    color: "#666",
  },
  episodeCountContainer: {
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  episodeCount: {
    fontSize: 14,
    color: "#999",
  },
});
