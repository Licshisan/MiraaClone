import PodcastItem from "@/components/PodcastItem";
import { Podcast } from "@/constants/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function PodcastsScreen() {
  const insets = useSafeAreaInsets();
  const [headerColor, setHeaderColor] = useState("#f8faef");

  const [search, setSearch] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    setSearch("");
    Keyboard.dismiss();
    setIsFocused(false);
  };

  const [podcastData, setPodcastData] = useState<Podcast[]>([]);

  const fetchPodcastData = async (keyword = "English Learning") => {
    try {
      const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(keyword)}&media=podcast`);
      const data = await response.json();
      const results = data.results.map((item: any) => {
        return {
          id: item.trackId,
          name: item.collectionName,
          artist: item.artistName,
          artwork: item.artworkUrl600,
          count: item.trackCount,
        };
      });
      setPodcastData(results);
    } catch (error) {
      console.log(error);
      Alert.alert("搜索失败，请稍后重试");
    }
  };

  useEffect(() => {
    fetchPodcastData();
  }, [search]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: headerColor }]}>
      <View style={styles.header}>
        <Text style={styles.title}>播客</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={24} style={styles.searchIcon} />
          <TextInput
            placeholder="搜索博客..."
            value={search}
            onChangeText={setSearch}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            style={styles.searchInput}
            returnKeyType="done"
            onSubmitEditing={() => fetchPodcastData(search.trim())}
            selectionColor="#4d6631"
          />
          {isFocused && (
            <TouchableOpacity onPress={handleClear}>
              <Ionicons name="close" size={24} color="#333" style={styles.clearIcon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        style={styles.flatList}
        data={podcastData}
        renderItem={({ item }) => <PodcastItem item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>暂无数据</Text>}
        onScroll={(e) => setHeaderColor(e.nativeEvent.contentOffset.y > 60 ? "#f0f2e5" : "#f8faef")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  /* Header */
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    textAlign: "center",
    fontSize: 18,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e2e4d9",
    marginTop: 20,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearIcon: {
    marginLeft: 10,
  },

  /* List */
  flatList: {
    backgroundColor: "#f8faef",
    flex: 1,
  },
  flatContainer: {
    paddingHorizontal: 20,
    paddingBottom: 140,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    marginVertical: 10,
    color: "#666",
  },
  loading: {
    marginVertical: 20,
  },
});
