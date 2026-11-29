import React, { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, Mic, Square, X } from "lucide-react-native";
import { useVoiceDictation } from "@/src/hooks/useVoiceDictation";
import { cleanVoiceText } from "@/src/utils/parseVoiceTask";
import type { Priority } from "@/src/types/task";

interface VoiceNoteModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (notes: string, priority: Priority, audioUri?: string) => void;
  darkMode: boolean;
}

const PRIORITIES: { id: Priority; label: string; color: string }[] = [
  { id: "low", label: "Normal", color: "#71717A" },
  { id: "medium", label: "Media", color: "#F59E0B" },
  { id: "high", label: "Alta", color: "#F43F5E" },
];

export function VoiceNoteModal({
  visible,
  onClose,
  onSave,
  darkMode,
}: VoiceNoteModalProps) {
  const [finalText, setFinalText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [priority, setPriority] = useState<Priority>("low");
  const pulse = useSharedValue(1);

  const { isListening, audioUri, startDictation, stopDictation } =
    useVoiceDictation((transcript, isFinal) => {
      const clean = transcript.trim();
      if (!clean) return;
      if (isFinal) {
        setFinalText((prev) => {
          if (!prev) return clean;
          const prevLow = prev.toLowerCase();
          const cleanLow = clean.toLowerCase();
          if (cleanLow.startsWith(prevLow)) return clean;
          if (prevLow.endsWith(cleanLow)) return prev;
          return `${prev} ${clean}`;
        });
        setInterimText("");
      } else {
        setInterimText(clean);
      }
    }
  );

  useEffect(() => {
    if (visible) {
      startDictation();
    } else {
      stopDictation();
    }
  }, [visible, startDictation, stopDictation]);

  useEffect(() => {
    if (isListening) {
      pulse.value = withRepeat(withTiming(1.18, { duration: 700 }), -1, true);
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [isListening, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const fullText = [finalText, interimText].filter(Boolean).join(" ").trim();
  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-500" : "text-zinc-400";
  const cardClass = darkMode
    ? "bg-zinc-900/75 border-zinc-800/80"
    : "bg-white border-zinc-200/80";

  const handleClose = () => {
    stopDictation();
    setFinalText("");
    setInterimText("");
    onClose();
  };

  const handleSave = () => {
    stopDictation();
    const cleaned = cleanVoiceText(fullText);
    if (cleaned || audioUri) {
      onSave(cleaned || "Nota de voz", priority, audioUri);
    }
    setFinalText("");
    setInterimText("");
    setPriority("low");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        className={`flex-1 px-6 pt-4 justify-between ${
          darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]"
        }`}
        edges={["top", "bottom"]}
      >
        <View className="flex-row items-center justify-between">
          <Text className={`text-[18px] font-bold ${textClass}`}>
            Nota rápida por voz
          </Text>
          <Pressable
            onPress={handleClose}
            className="w-9 h-9 rounded-full items-center justify-center active:opacity-60"
          >
            <X size={20} color={darkMode ? "#A1A1AA" : "#71717A"} />
          </Pressable>
        </View>

        <View className="items-center my-6 gap-4">
          <Animated.View style={pulseStyle}>
            <Pressable
              onPress={() => (isListening ? stopDictation() : startDictation())}
              className={`w-24 h-24 rounded-full items-center justify-center ${
                isListening
                  ? "bg-rose-500"
                  : darkMode
                    ? "bg-zinc-800"
                    : "bg-zinc-200"
              }`}
            >
              {isListening ? (
                <Square size={28} color="#FFFFFF" />
              ) : (
                <Mic size={32} color={darkMode ? "#F4F4F5" : "#18181B"} />
              )}
            </Pressable>
          </Animated.View>

          <Text className={`text-[13px] font-medium ${mutedClass}`}>
            {isListening
              ? "Escuchando continuamente... toca para pausar"
              : "Pausado — toca el micrófono para continuar"}
          </Text>
        </View>

        <ScrollView
          className={`flex-1 rounded-2xl p-4 border mb-4 ${cardClass}`}
        >
          <Text className={`text-[15px] leading-6 ${textClass}`}>
            {fullText || "Empieza a hablar y tu texto aparecerá aquí..."}
          </Text>
        </ScrollView>

        <View className="flex-row items-center gap-2 mb-3">
          {PRIORITIES.map((p) => {
            const active = priority === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setPriority(p.id)}
                className={`flex-1 h-9 rounded-xl flex-row items-center justify-center gap-1.5 border ${
                  active
                    ? darkMode
                      ? "bg-zinc-800 border-zinc-600"
                      : "bg-zinc-200/80 border-zinc-400"
                    : cardClass
                }`}
              >
                <View
                  style={{ backgroundColor: p.color }}
                  className="w-2 h-2 rounded-full"
                />
                <Text className={`text-[12px] font-semibold ${textClass}`}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={handleSave}
          disabled={!fullText}
          className={`h-12 rounded-xl bg-blue-500 flex-row items-center justify-center gap-2 mb-2 ${
            !fullText ? "opacity-40" : "active:opacity-80"
          }`}
        >
          <Check size={18} color="#FFFFFF" strokeWidth={2.5} />
          <Text className="text-white text-[15px] font-semibold">
            Guardar nota
          </Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}
