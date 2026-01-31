import { Podcast } from "@/constants/types";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PodcastItem({ item }: { item: Podcast }) {
  const router = useRouter();

  const onpress = () => {
    router.push({
      pathname: "/podcast",
      params: item,
    });
  };

  return (
    <TouchableOpacity onPress={onpress} style={styles.podcastItem}>
      <Image source={{ uri: item.artwork }} style={styles.artwork} />
      <View style={styles.podcastInfo}>
        <Text style={styles.podcastName}>{item.name}</Text>
        <Text style={styles.podcastArtist}>{item.artist}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  podcastItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  artwork: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 16,
  },
  podcastInfo: {
    flex: 1,
  },
  podcastName: {
    fontSize: 16,
    marginBottom: 6,
  },
  podcastArtist: {
    fontSize: 14,
    color: "#666",
  },
});
