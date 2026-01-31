import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Slider } from "@miblanchard/react-native-slider";
import { AudioPlayer, AudioStatus } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};
export default function AudioControls({ player }: { player: AudioPlayer }) {
  const insets = useSafeAreaInsets();

  const [duration, setDuraion] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // 播放器时间
  const [seekingTime, setSeekingTime] = useState(0); // 拖动中的时间
  const [isSeeking, setIsSeeking] = useState(false);
  const playedRef = useRef(false);

  useEffect(() => {
    const subscription = player.addListener("playbackStatusUpdate", (status: AudioStatus) => {
      if (status.isLoaded && !playedRef.current) {
        player.play();
        playedRef.current = true; // 直接写 ref，回调里立即生效
      }
      setPlaying(status.playing);
      setDuraion(status.duration);
      if (!isSeeking) {
        setCurrentTime(status.currentTime);
      }
    });

    return () => subscription.remove();
  }, [player]);

  const togglePlay = () => {
    if (duration === 0) {
      return;
    }
    if (playing) {
      player.pause();
    } else {
      player.play();
    }
    setPlaying(!playing); // 触发重新渲染
  };

  return (
    <View style={[styles.container, { bottom: insets.bottom }]}>
      <View style={styles.sliderRow}>
        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
        <Slider
          containerStyle={styles.slider}
          minimumValue={0}
          maximumValue={duration}
          value={isSeeking ? seekingTime : currentTime}
          thumbTintColor="#49672f"
          minimumTrackTintColor="#49672f"
          maximumTrackTintColor="#c0c9b3"
          onValueChange={(value) => {
            setSeekingTime(value[0]);
            setIsSeeking(true);
          }}
          onSlidingComplete={(value) => {
            player.seekTo(value[0]);
            setTimeout(() => {
              setIsSeeking(false);
            }, 200);
          }}
        />
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
      <View style={styles.controlsRow}>
        <View style={styles.buttons}>
          <ControlButton icon="push-pin" label="固定" />
          <ControlButton icon="try" label="讲解" />
          <ControlButton icon="repeat" label="重复" />
          <ControlButton icon="speed" label="速度" />
          <ControlButton icon={playing ? "pause" : "play-arrow"} label="播放" onPress={togglePlay} />
        </View>

        <View style={{ backgroundColor: "#e2e4d9", padding: 14, borderRadius: 14 }}>
          <MaterialIcons name="interpreter-mode" size={28} color="#474840" />
        </View>
      </View>
    </View>
  );
}

function ControlButton({ icon, label, onPress }: any) {
  return (
    <TouchableOpacity style={styles.controlButton} onPress={onPress}>
      <MaterialIcons name={icon} size={24} color="#474840" />
      <Text style={styles.controlLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 10,
    right: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    backgroundColor: "#f0f2e5",
    borderColor: "#e7e9de",
    borderWidth: 1,
  },
  sliderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeText: {
    fontSize: 12,
    color: "#333",
    minWidth: 28,
  },
  slider: {
    flex: 1,
    marginHorizontal: 10,
  },

  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
  },
  controlButton: {
    flexDirection: "column",
    alignItems: "center",
    marginHorizontal: 10,
  },
  controlLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: 500,
  },
});
