import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [headerColor, setHeaderColor] = useState("#f8faef");
  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: headerColor }]}>
      <View style={[styles.header]}>
        <Text style={styles.title}>设置</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        onScroll={(e) => setHeaderColor(e.nativeEvent.contentOffset.y > 60 ? "#f0f2e5" : "#f8faef")}
      >
        {/* 账户卡片 */}
        <Text style={styles.cardName}>账户</Text>
        <View style={styles.card}>
          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={20} color="#4CAF50" />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>免费会员</Text>
              <Text style={styles.settingSub}>3264338271@qq.com</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>
        </View>

        {/* 通用设置卡片 */}
        <Text style={styles.cardName}>通用</Text>
        <View style={styles.card}>
          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="globe-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>App语言</Text>
              <Text style={styles.settingSub}>选择 App 内使用的语言</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>

          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="text-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>字幕首选项</Text>
              <Text style={styles.settingSub}>管理字幕显示设置</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>

          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="color-palette-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>主题</Text>
              <Text style={styles.settingSub}>调整应用主题</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>
        </View>

        {/* 意见反馈卡片 */}
        <Text style={styles.cardName}>意见反馈</Text>
        <View style={styles.card}>
          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="globe-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>App语言</Text>
              <Text style={styles.settingSub}>选择 App 内使用的语言</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>

          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="text-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>字幕首选项</Text>
              <Text style={styles.settingSub}>管理字幕显示设置</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>

          <Pressable style={({ pressed }) => [styles.settingItem, pressed && { backgroundColor: "#00000011" }]}>
            <Ionicons name="color-palette-outline" size={20} color="#555" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>主题</Text>
              <Text style={styles.settingSub}>调整应用主题</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8faef",
  },

  /* Header */
  header: {
    paddingTop: 20,
    paddingBottom: 10,
  },

  title: {
    textAlign: "center",
    fontSize: 32,
    fontWeight: "bold",
    color: "#111",
  },

  /* List */
  scroll: {
    backgroundColor: "#f8faef",
    flex: 1,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 140,
  },
  cardName: {
    color: "#616c48",
    fontWeight: 600,
    margin: 12,
    fontSize: 16,
  },

  card: {
    backgroundColor: "#f0f2e5",
    borderRadius: 12,
    padding: 10,
    marginBottom: 20,
  },

  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: 12,
  },

  settingText: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 600,
  },
  settingSub: {
    fontSize: 12,
    marginTop: 4,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: "#bcf38e",
    justifyContent: "center",
    alignItems: "center",
  },
});
