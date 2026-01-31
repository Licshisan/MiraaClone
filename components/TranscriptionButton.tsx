import { SERVER_URL } from "@/constants/Path";
import { RecordItem } from "@/constants/types";
import { File, Paths } from "expo-file-system";
import React, { useRef, useState } from "react";
import { ActivityIndicator, Alert, Button, Modal, StyleSheet, Text, View } from "react-native";
const POLL_INTERVAL = 1000;

interface Props {
  item: RecordItem;
  onTranscriptionComplete?: (result: any[]) => void;
}

export default function TranscriptionButton({ item, onTranscriptionComplete }: Props) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopPolling = () => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  };

  const startPolling = (taskId: string) => {
    pollTimer.current = setInterval(async () => {
      try {
        const res = await fetch(`${SERVER_URL}/progress/${taskId}`);
        const json = await res.json();
        const data = json.data;

        setProgress(data.progress ?? 0);

        if (data.status === "completed") {
          stopPolling();
          setLoading(false);
          setProgress(100);

          // 保存json
          try {
            if (typeof window !== "undefined" && window.localStorage) {
              localStorage.setItem(`${item.id}.json`, JSON.stringify(data.result));
            } else {
              const file = new File(Paths.document, `${item.id}.json`);
              if (!file.exists) {
                file.create(); // can throw an error if the file already exists or no permission to create it
              }
              file.write(JSON.stringify(data.result));
            }
          } catch (error) {
            console.error(error);
          } finally {
            onTranscriptionComplete?.(data.result);
          }
        }

        if (data.status === "failed") {
          stopPolling();
          setLoading(false);
          Alert.alert("转录失败", data.error || "未知错误");
        }
      } catch (e) {
        stopPolling();
        setLoading(false);
        Alert.alert("转录失败");
      }
    }, POLL_INTERVAL);
  };

  const startTranscription = async () => {
    setLoading(true);
    setProgress(0);

    try {
      const res = await fetch(`${SERVER_URL}/transcribe?audio_url=${encodeURIComponent(item.uri)}`, { method: "POST" });
      const data = await res.json();
      if (!data.task_id) throw new Error("无 task_id");
      startPolling(data.task_id);
    } catch (e) {
      setLoading(false);
      Alert.alert("转录失败");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>没有字幕？</Text>

      <Button title="开始 AI 转录" onPress={startTranscription} disabled={loading} />

      <Modal visible={loading} transparent animationType="fade">
        <View style={styles.mask}>
          <View style={styles.modal}>
            <ActivityIndicator size="large" />
            <Text style={styles.progressText}>正在转录 {progress}%</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: -250,
    marginBottom: 10,
    fontSize: 24,
    color: "#666",
  },

  mask: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  modal: {
    height: 120,
    width: 180,
    backgroundColor: "#fff",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  progressText: {
    marginTop: 10,
    fontSize: 14,
    color: "#333",
  },
});
