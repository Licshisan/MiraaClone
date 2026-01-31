import { Ionicons } from "@expo/vector-icons";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Animated, Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const options: {
  icon: "image" | "camera" | "document";
  label: string;
  description: string;
}[] = [
  {
    icon: "image",
    label: "Blibili 网址",
    description: "在应用中播放 Blibli 视频",
  },
  {
    icon: "image",
    label: "从相册选择",
    description: "选择相册中的图片或视频",
  },
  {
    icon: "document",
    label: "从文件选择",
    description: "从文件系统中选择媒体文件",
  },
  {
    icon: "document",
    label: "从文件选择",
    description: "从文件系统中选择媒体文件",
  },
];
export interface SlideUpModalHandles {
  open: () => void;
  close: () => void;
}
const { height } = Dimensions.get("window");
const SlideUpModal = forwardRef((_, ref) => {
  const [visible, setVisible] = useState(false);
  const [maskVisible, setMaskVisable] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const closeModal = () => {
    setMaskVisable(false);
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  const openModal = () => {
    setVisible(true);
    setMaskVisable(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  // 暴露给父组件的方法
  useImperativeHandle(ref, () => ({
    open: openModal,
    close: closeModal,
  }));

  return (
    <Modal transparent visible={visible} animationType="none">
      {maskVisible && <TouchableOpacity style={styles.mask} activeOpacity={1} onPress={closeModal} />}
      <Animated.View style={[styles.popup, { transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.title}>导入视频或音频</Text>
        <Text style={styles.subtitle}>请选择从哪里导入媒体文件</Text>

        {options.map((option, index) => (
          <TouchableOpacity key={index} style={styles.option}>
            <Ionicons name={option.icon} size={24} style={styles.optionIcon} />
            <View>
              <Text style={styles.optionLabel}>{option.label}</Text>
              <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </Modal>
  );
});
SlideUpModal.displayName = "SlideUpModal";

export default SlideUpModal;

const styles = StyleSheet.create({
  mask: {
    flex: 1,
    backgroundColor: "#00000066",
  },
  popup: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#f3f5ea",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 26,
    paddingBottom: 60,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 12,
    color: "#333",
    marginBottom: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e6e8db",
    backgroundColor: "#f0f2e5",
  },
  optionIcon: {
    marginRight: 20,
  },
  optionLabel: {
    fontSize: 15,
    marginBottom: 6,
    fontWeight: 600,
  },
  optionDescription: {
    fontSize: 12,
    color: "#333",
  },
});
