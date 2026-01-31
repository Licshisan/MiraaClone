import AudioCard from "@/components/AudioCard";
import SlideUpModal, { SlideUpModalHandles } from "@/components/ImportModal";
import { RecordItem, Section } from "@/constants/types";
import { Ionicons } from "@expo/vector-icons";
import { File, Paths } from "expo-file-system";
import { useFonts } from "expo-font";
import { useFocusEffect, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MenuProvider } from "react-native-popup-menu";
import { useSafeAreaInsets } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [bgColor, setBgColor] = useState("#f8faef");
  const router = useRouter();
  const modalRef = useRef<SlideUpModalHandles>(null);

  const [sections, setSection] = useState<Section[]>([]);
  scrollY.addListener(({ value }) => {
    setBgColor(value > 60 ? "#eef0e5" : "#f8faef");
  });

  const [loaded, error] = useFonts({
    "Nunito-Black": require("../../assets/fonts/Nunito-Black.ttf"),
  });

  const organizeIntoSections = (records: RecordItem[]): Section[] => {
    // 1. 按日期分组
    const groups: Record<string, RecordItem[]> = {};

    records.forEach((item) => {
      const dateObj = new Date(item.date); // item.date 现在是时间戳
      const dateStr = dateObj.toISOString().split("T")[0]; // 转成 YYYY-MM-DD
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(item);
    });

    // 2. 按日期降序排序（新日期靠前）
    const sortedDates = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1));

    // 3. 构造 Section[]
    const sections: Section[] = sortedDates.map((dateStr) => {
      // 对每个 Section 内的数据按时间戳降序排列
      const sortedData = groups[dateStr].sort((a, b) => b.date - a.date);

      return {
        title: dateStr,
        data: sortedData,
      };
    });

    return sections;
  };

  const loadRecords = () => {
    try {
      let json = null;
      if (typeof window !== "undefined" && window.localStorage) {
        json = localStorage.getItem(`records.json`);
      } else {
        const file = new File(Paths.document, `records.json`);
        if (file.exists) {
          json = file.textSync();
        }
      }
      const records: RecordItem[] = json ? JSON.parse(json) : [];
      setSection(organizeIntoSections(records));
    } catch (error) {
      console.error(error);
    }
  };

  useFocusEffect(React.useCallback(loadRecords, []));

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  const logoSize = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [80, 24],
    extrapolate: "clamp",
  });

  const translateY = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [24, 0],
    extrapolate: "clamp",
  });

  const headerHight = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [140, 80],
    extrapolate: "clamp",
  });

  return (
    <MenuProvider>
      <View style={[styles.container, { paddingTop: insets.top, backgroundColor: bgColor }]}>
        {/* Header */}
        <Animated.View style={[styles.header, { height: headerHight }]}>
          <Animated.Text style={[styles.logo, { fontSize: logoSize, transform: [{ translateY }] }]}>
            Miraa
          </Animated.Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => router.push({ pathname: "/search" })}>
              <Ionicons name="search" size={20} color="#042300" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.addButton} onPress={() => modalRef.current?.open()}>
              <Ionicons name="add" size={24} color="#042300" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* List */}
        <Animated.SectionList
          sections={sections}
          style={styles.sectionList}
          contentContainerStyle={styles.sectionContainer}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AudioCard item={item} onUpdate={loadRecords} />}
          renderSectionHeader={({ section: { title } }) => <Text style={styles.sectionTitle}>{title}</Text>}
          stickySectionHeadersEnabled={false}
          ListEmptyComponent={<Text style={styles.emptyText}>暂无记录</Text>}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        />

        {/* Popup */}
        <SlideUpModal ref={modalRef} />
      </View>
    </MenuProvider>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontFamily: "Nunito-Black",
    color: "#1b1d12",
    textAlignVertical: "bottom",
    alignSelf: "flex-end",
  },
  headerActions: {
    flexDirection: "row",
    alignSelf: "flex-start",
    alignItems: "center",
    gap: 20,
  },
  addButton: {
    backgroundColor: "#c0f28f",
    borderRadius: 20,
    padding: 8,
  },

  /* List */
  sectionList: {
    backgroundColor: "#f8faef",
    flex: 1,
  },
  sectionContainer: {
    padding: 20,
    minHeight: 1200,
    paddingBottom: 200,
  },
  sectionTitle: {
    padding: 8,
    fontSize: 16,
    fontWeight: "bold",
    color: "#586f46",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    marginVertical: 10,
    color: "#666",
  },
});
