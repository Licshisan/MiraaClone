import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React, { useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function TabItem({
  focused,
  icon,
  label,
  onPress,
}: {
  focused: boolean;
  icon: any;
  label: string;
  onPress: () => void;
}) {
  // 每个 tab 一个动画值
  const scaleY = useRef(new Animated.Value(1)).current;

  const playPressAnimation = () => {
    scaleY.setValue(0);
    Animated.spring(scaleY, {
      toValue: 1,
      useNativeDriver: true,
      damping: 14,
      stiffness: 160,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={() => {
        if (!focused) {
          playPressAnimation();
        }
        onPress();
      }}
      style={styles.tabItem}
      activeOpacity={1}
    >
      <View style={styles.iconContainer}>
        {/* 只有选中态才显示绿色背景 */}
        {focused && (
          <Animated.View
            style={[
              styles.iconBg,
              {
                transform: [{ scaleY }],
              },
            ]}
          />
        )}

        <View style={styles.iconContent}>
          <Ionicons name={icon} size={22} color="#111" />
        </View>
      </View>

      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;

          const icon = route.name === "index" ? "home" : route.name === "podcasts" ? "radio" : "settings";

          const label = route.name === "index" ? "首页" : route.name === "podcasts" ? "播客" : "设置";

          return (
            <TabItem
              key={route.key}
              focused={focused}
              icon={icon}
              label={label}
              onPress={() => navigation.navigate(route.name)}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },

  tabBar: {
    flexDirection: "row",
    backgroundColor: "#f8faef",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
    borderWidth: 2,
    borderColor: "#f0f2e7",
  },

  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 8,
    gap: 4,
  },

  iconContainer: {
    width: 44,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  iconBg: {
    position: "absolute",
    width: 44,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#c0f28f",
  },

  iconContent: {
    width: 44,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 12,
    color: "#111",
  },
});
