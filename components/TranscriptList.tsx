import { AudioPlayer } from "expo-audio";
import React, { memo, useEffect, useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Sentence } from "../constants/types";

export default function TranscriptList({
  data,
  player,
  onScroll,
}: {
  data: Sentence[];
  player: AudioPlayer;
  onScroll: ((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | undefined;
}) {
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    let rafId: number;

    const updateTime = () => {
      if (player.isLoaded && !player.isBuffering) {
        setCurrentTime(player.currentTime);
      }
      rafId = requestAnimationFrame(updateTime);
    };

    updateTime();
    return () => cancelAnimationFrame(rafId);
  }, [player]);

  const onActive = (sentence: Sentence) => {
    console.log("正在播放"); // 待翻译
  };

  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={data}
      renderItem={({ item }) => (
        <SentenceCard
          sentence={item}
          currentTime={currentTime}
          onPress={(time) => player.isLoaded && player.seekTo(time)}
          onActive={onActive}
        />
      )}
      contentContainerStyle={styles.listContainer}
      keyExtractor={(item) => item.id.toString()}
      onScroll={onScroll}
    />
  );
}

const SentenceCard = memo(function SentenceCard({
  sentence,
  currentTime,
  onPress,
  onActive,
}: {
  sentence: Sentence;
  currentTime: number;
  onPress: (time: number) => void;
  onActive: (sentence: Sentence) => void;
}) {
  const triggered = useRef(false);

  const isActive = currentTime >= sentence.start && currentTime <= sentence.end;

  if (isActive && !triggered.current) {
    triggered.current = true;
    onActive(sentence);
  }

  if (!isActive && triggered.current) {
    triggered.current = false; // 重置，下次进入可再次触发
  }

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => onPress(sentence.start)}
      style={[styles.card, isActive && styles.cardActive]}
    >
      <View style={styles.wordContainer}>
        {sentence.words.map((word, idx) => {
          const isWordActive = currentTime >= word.start && currentTime <= word.end;

          return (
            <View key={`word-${idx}`} style={[styles.wordBox, isWordActive && styles.wordActive]}>
              <Text style={styles.wordText}>{word.word.trim()}</Text>
            </View>
          );
        })}
      </View>

      {sentence?.translation && <Text style={styles.translation}>{sentence?.translation}</Text>}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  // 整体卡片
  card: {
    backgroundColor: "transparent",
    paddingVertical: 16,
    paddingHorizontal: 10,
    margin: 8,
    borderRadius: 14,
  },
  cardActive: {
    backgroundColor: "#f0f2e5",
  },

  // 单词容器
  wordContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  // 单词样式
  wordBox: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 8,
    marginVertical: 6,
    justifyContent: "center",
  },
  wordActive: {
    borderColor: "#4CAF50",
  },
  wordText: {
    fontSize: 17,
    fontWeight: "bold",
  },

  // 翻译文本
  translation: {
    fontSize: 16,
    paddingHorizontal: 8,
    color: "#666",
    lineHeight: 30,
  },

  // FlatList 内容容器
  listContainer: {
    paddingBottom: 800,
    backgroundColor: "#f8faef",
  },
});
