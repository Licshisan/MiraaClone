import { RecordItem } from "@/constants/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { File, Paths } from "expo-file-system";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  GestureResponderEvent,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Menu, MenuOption, MenuOptions, MenuTrigger } from "react-native-popup-menu";
function formatDuration(duration: number) {
  const seconds = duration / 1000;
  if (seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function AudioCard({ item, onUpdate }: { item: RecordItem; onUpdate: () => void }) {
  const router = useRouter();
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<any>(null);

  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState(item.name);

  const handlePress = () => {
    router.push({
      pathname: "/player",
      params: { id: item.id },
    });
  };
  const onLongPress = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    setMenuPosition({ x: locationX, y: locationY });
    menuRef.current?.open();
  };

  const handleDelete = () => {
    const itemId = item.id;
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        // 浏览器 localStorage
        const existing = localStorage.getItem("records.json");
        let records = existing ? JSON.parse(existing) : [];

        // 过滤掉要删除的 item
        records = records.filter((r: any) => r.id !== itemId);
        localStorage.setItem("records.json", JSON.stringify(records));
      } else {
        // React Native / Expo File API
        const file = new File(Paths.document, "records.json");

        let records: any[] = [];
        if (file.exists) {
          const content = file.textSync();
          records = content ? JSON.parse(content) : [];
        }

        // 过滤掉要删除的 item
        records = records.filter((r) => r.id !== itemId);

        // 写回文件
        file.write(JSON.stringify(records));
      }

      // 如果你有 state 存储 Section 或 records，也需要同步更新
      onUpdate();
    } catch (error) {
      console.error("删除记录失败:", error);
    }
  };

  const handleRename = () => {
    setValue(item.name);
    setVisible(true);
  };

  const onConfirmRename = () => {
    setVisible(false);

    const itemId = item.id;
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        // 浏览器 localStorage
        const existing = localStorage.getItem("records.json");
        let records = existing ? JSON.parse(existing) : [];

        // 找到要修改的 item 并更新 name
        records = records.map((r: any) => (r.id === itemId ? { ...r, name: value } : r));

        localStorage.setItem("records.json", JSON.stringify(records));
      } else {
        // React Native / Expo File API
        const file = new File(Paths.document, "records.json");

        let records: any[] = [];
        if (file.exists) {
          const content = file.textSync();
          records = content ? JSON.parse(content) : [];
        }

        // 找到要修改的 item 并更新 name
        records = records.map((r) => (r.id === itemId ? { ...r, name: value } : r));

        // 写回文件
        file.write(JSON.stringify(records));
      }

      // 更新 UI / state
      onUpdate();
    } catch (error) {
      console.error("重命名记录失败:", error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handlePress} onLongPress={onLongPress}>
        <View style={styles.card}>
          {/* 左侧内容 */}
          <View style={styles.left}>
            <View style={styles.iconWrapper}>
              <MaterialIcons name="podcasts" size={20} />
            </View>

            <View>
              <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
              <Text style={styles.title} numberOfLines={2}>
                {item.name}
              </Text>
            </View>
          </View>

          {/* 右侧封面 */}
          <View style={styles.cover}>
            {/* <Image source={typeof item.coverImage === "string" ? { uri: item.coverImage } : item.coverImage} /> */}
            <Image source={{ uri: item.coverImage }} style={styles.image} />
          </View>
        </View>
      </TouchableOpacity>

      {/* 右键菜单 */}
      <Menu ref={menuRef} style={[styles.menu, { top: menuPosition.y, left: menuPosition.x }]}>
        <MenuTrigger />
        <MenuOptions customStyles={{ optionsContainer: styles.menuOptions }}>
          <MenuOption style={styles.menuOption} onSelect={handleDelete} text="删除" />
          <MenuOption style={styles.menuOption} onSelect={handleRename} text="重命名" />
        </MenuOptions>
      </Menu>

      {/* 重命名弹窗 */}
      <Modal visible={visible} transparent>
        <TouchableOpacity style={styles.modalMask} onPress={() => setVisible(false)} activeOpacity={1}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardContainer}
          >
            <Pressable style={styles.modal}>
              <Text style={styles.modalTitle}>重命名</Text>

              <TextInput
                style={styles.input}
                placeholder="新名称"
                value={value}
                onChangeText={setValue}
                selectionColor="#4d6631"
              />
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancel} onPress={() => setVisible(false)}>
                  <Text style={styles.buttonText}>关闭</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirm} onPress={onConfirmRename}>
                  <Text style={styles.buttonText}>确定</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  // 容器
  container: {
    padding: 10,
    backgroundColor: "#edefe4",
    borderRadius: 20,
    marginVertical: 8,
  },
  card: {
    backgroundColor: "#f8faef",
    borderRadius: 12,
    padding: 20,
    paddingTop: 24,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  left: {
    width: "70%",
    gap: 18,
  },

  iconWrapper: {
    backgroundColor: "#e1e3d8",
    borderRadius: 20,
    padding: 8,
    alignSelf: "flex-start",
  },

  duration: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#586f46",
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
  },

  cover: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderColor: "#fff",
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: 80,
    height: 80,
    borderRadius: 43,
  },
  // 弹窗
  menu: {
    position: "absolute",
  },

  menuOptions: {
    backgroundColor: "#f8faef",
    borderRadius: 10,
    paddingVertical: 6,
    width: 112,
  },

  menuOption: {
    paddingVertical: 18,
    paddingHorizontal: 10,
  },
  //重命名
  modalMask: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "center",
    alignItems: "center",
  },
  keyboardContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  modal: {
    backgroundColor: "#f8faef",
    borderRadius: 26,
    paddingVertical: 30,
    paddingHorizontal: 20,
    width: "80%",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 24,
    color: "#1F2937",
  },

  input: {
    borderWidth: 1,
    borderColor: "#00000044",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
  },

  modalActions: {
    flexDirection: "row",
    gap: 16,
  },

  cancel: {
    fontSize: 16,
    flex: 1,
    backgroundColor: "#edefe4",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },

  confirm: {
    fontSize: 16,
    flex: 1,
    backgroundColor: "#c0f28f",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    fontWeight: 600,
  },
});
