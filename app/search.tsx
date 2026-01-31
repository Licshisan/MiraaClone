import SearchItem from "@/components/SearchItem";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { FlatList, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const mockData = [
  { id: "1", name: "BBC Learning English", duration: 342145 },
  { id: "2", name: "TED Talk - Climate", duration: 224202 },
  { id: "3", name: "VOA News", duration: 344202 },
];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [headerColor, setHeaderColor] = useState("#fff");

  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);
  const filtered = mockData.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: headerColor }]}>
      {/* 顶部搜索栏 */}
      <View style={styles.searchBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#9d9d9d" />
        </TouchableOpacity>
        <TextInput
          ref={inputRef}
          selectionColor="#4d6631"
          placeholder="搜索音频"
          value={query}
          onChangeText={setQuery}
          style={styles.input}
        />
      </View>

      {/* 搜索结果列表 */}
      <FlatList
        style={styles.flatList}
        data={filtered}
        keyExtractor={(item) => item.id}
        onScroll={(e) => setHeaderColor(e.nativeEvent.contentOffset.y <= 0 ? "#fff" : "#f0f2e5")}
        renderItem={({ item }) => <SearchItem item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    height: 64,
  },
  backButton: {
    margin: 6,
  },
  input: {
    flex: 1,
    marginLeft: 20,
    padding: 8,
    borderRadius: 8,
    fontSize: 24,
    color: "#0f0f0e",
    fontWeight: 300,
  },

  flatList: {
    backgroundColor: "#f8faef",
  },
});
