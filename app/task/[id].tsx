import React, { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  AudioModule,
  RecordingPresets,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { LinearTransition, runOnJS } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  Image as ImageIcon,
  Link2,
  Mic,
  Pause,
  Pin,
  Play,
  Plus,
  Square,
  Trash2,
  X,
} from "lucide-react-native";
import { useTaskStore } from "@/src/store/useTaskStore";
import { NativeCheckbox } from "@/src/components/NativeCheckbox";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const {
    tasks,
    categories,
    priorityColors,
    darkMode,
    toggleTask,
    togglePin,
    toggleSubtask,
    updateTask,
    addSubtask,
    deleteTask,
  } = useTaskStore();

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [newSubtask, setNewSubtask] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [pickerMode, setPickerMode] = useState<"date" | "time" | null>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const taskIndex = tasks.findIndex((t) => t.id === id);
  const task = taskIndex >= 0 ? tasks[taskIndex] : undefined;
  const player = useAudioPlayer(task?.audioUri ?? null);
  const playerStatus = useAudioPlayerStatus(player);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const toggleVoiceRecording = async () => {
    if (!task) return;
    if (recorderState.isRecording) {
      await audioRecorder.stop();
      if (audioRecorder.uri) {
        updateTask(task.id, { audioUri: audioRecorder.uri });
      }
      return;
    }
    const status = await AudioModule.requestRecordingPermissionsAsync();
    if (!status.granted) return;
    await audioRecorder.prepareToRecordAsync();
    audioRecorder.record();
  };
  const prevTask = taskIndex > 0 ? tasks[taskIndex - 1] : undefined;
  const nextTask =
    taskIndex >= 0 && taskIndex < tasks.length - 1
      ? tasks[taskIndex + 1]
      : undefined;

  const goAdjacent = (targetId?: string) => {
    if (!targetId) return;
    Haptics.selectionAsync().catch(() => {});
    router.replace(`/task/${targetId}`);
  };

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onEnd((e) => {
      if (e.translationX < -70 && nextTask) {
        runOnJS(goAdjacent)(nextTask.id);
      } else if (e.translationX > 70 && prevTask) {
        runOnJS(goAdjacent)(prevTask.id);
      }
    });
  const category = task
    ? categories.find((c) => c.id === task.categoryId)
    : undefined;

  if (!task) {
    return (
      <SafeAreaView
        className={`flex-1 items-center justify-center ${
          darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]"
        }`}
      >
        <Text className={darkMode ? "text-zinc-400" : "text-zinc-600"}>
          Tarea no encontrada.
        </Text>
      </SafeAreaView>
    );
  }

  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const cardClass = darkMode
    ? "bg-zinc-900/70 border-zinc-800/80"
    : "bg-white border-zinc-200/80";
  const dividerClass = darkMode ? "border-zinc-800/80" : "border-zinc-100";

  return (
    <SafeAreaView
      className={`flex-1 ${darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]"}`}
      edges={["top", "bottom"]}
    >
      {/* Navigation Bar */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="h-10 px-2 flex-row items-center gap-1 active:opacity-60"
        >
          <ArrowLeft size={18} color="#3B82F6" />
          <Text className="text-[15px] font-medium text-blue-500">Atrás</Text>
        </Pressable>

        <View className="flex-row items-center gap-1">
          <Pressable
            onPress={() => togglePin(task.id)}
            accessibilityLabel="Fijar tarea"
            className="w-10 h-10 items-center justify-center rounded-full active:opacity-60"
          >
            <Pin
              size={18}
              color={task.pinned ? "#F59E0B" : darkMode ? "#71717A" : "#A1A1AA"}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              deleteTask(task.id);
              router.back();
            }}
            accessibilityLabel="Eliminar"
            className="w-10 h-10 items-center justify-center rounded-full active:bg-rose-500/10"
          >
            <Trash2 size={18} color="#F43F5E" />
          </Pressable>
        </View>
      </View>

      <GestureDetector gesture={swipeGesture}>
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-6 pt-2"
        contentContainerStyle={{
          paddingBottom: keyboardHeight > 0 ? keyboardHeight + 24 : 48,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {category && (
          <View className="flex-row items-center gap-2 mb-3">
            <View
              style={{ backgroundColor: category.dot }}
              className="w-2 h-2 rounded-full"
            />
            <Text
              className={`text-[12px] font-semibold uppercase tracking-wider opacity-60 ${textClass}`}
            >
              {category.name}
            </Text>
          </View>
        )}

        <View className="flex-row items-start gap-3">
          <View className="pt-1">
            <NativeCheckbox
              completed={task.completed}
              priority={task.priority}
              priorityColor={priorityColors[task.priority]}
              onToggle={() => toggleTask(task.id)}
              darkMode={darkMode}
            />
          </View>
          <TextInput
            key={`title-${task.id}`}
            defaultValue={task.title}
            onEndEditing={(e) => {
              const next = e.nativeEvent.text.trim();
              if (next && next !== task.title) {
                updateTask(task.id, { title: next });
              }
            }}
            multiline
            className={`flex-1 text-[22px] font-bold leading-7 ${textClass} ${
              task.completed ? "line-through opacity-40" : ""
            }`}
          />
        </View>

        <TextInput
          key={`notes-${task.id}`}
          defaultValue={task.notes}
          onEndEditing={(e) => {
            const next = e.nativeEvent.text.trim();
            if (next !== task.notes) {
              updateTask(task.id, { notes: next });
            }
          }}
          multiline
          placeholder="Agregar notas..."
          placeholderTextColor={darkMode ? "#52525B" : "#A1A1AA"}
          className={`mt-4 pl-8 text-[15px] leading-6 ${
            darkMode ? "text-zinc-400" : "text-zinc-600"
          }`}
        />

        {/* Adjuntar Imagen, Tomar Foto, Link y Nota de Voz */}
        <View className="mt-4 pl-8 gap-3">
          {task.link ? (
            <View
              className={`flex-row items-center gap-2 px-3 py-2.5 rounded-xl border ${cardClass}`}
            >
              <Pressable
                onPress={() => {
                  const url = task.link!.startsWith("http")
                    ? task.link!
                    : `https://${task.link!}`;
                  Linking.openURL(url).catch(() => {});
                }}
                className="flex-row items-center gap-2 flex-1 active:opacity-70"
              >
                <Link2 size={15} color="#3B82F6" />
                <Text
                  numberOfLines={1}
                  className="text-[13px] font-medium text-blue-500 flex-1"
                >
                  {task.link}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => updateTask(task.id, { link: "" })}
                hitSlop={8}
              >
                <X size={14} color="#71717A" />
              </Pressable>
            </View>
          ) : null}

          {showLinkInput && (
            <TextInput
              autoFocus
              value={linkDraft}
              onChangeText={setLinkDraft}
              onSubmitEditing={() => {
                updateTask(task.id, { link: linkDraft.trim() });
                setShowLinkInput(false);
              }}
              onEndEditing={() => {
                if (linkDraft.trim()) {
                  updateTask(task.id, { link: linkDraft.trim() });
                }
                setShowLinkInput(false);
              }}
              placeholder="https://..."
              placeholderTextColor={darkMode ? "#52525B" : "#A1A1AA"}
              autoCapitalize="none"
              keyboardType="url"
              returnKeyType="done"
              className={`h-10 px-3.5 rounded-xl border text-[14px] ${cardClass} ${textClass}`}
            />
          )}

          {task.audioUri ? (
            <View
              className={`flex-row items-center gap-3 px-3.5 py-2.5 rounded-xl border ${cardClass}`}
            >
              <Pressable
                onPress={() => {
                  if (playerStatus.playing) {
                    player.pause();
                  } else {
                    player.seekTo(0);
                    player.play();
                  }
                }}
                className="flex-row items-center gap-3 flex-1 active:opacity-70"
              >
                {playerStatus.playing ? (
                  <Pause size={16} color="#10B981" />
                ) : (
                  <Play size={16} color="#10B981" />
                )}
                <Text className={`text-[13px] font-medium flex-1 ${textClass}`}>
                  {playerStatus.playing
                    ? "Reproduciendo nota de voz..."
                    : "Reproducir nota de voz"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => updateTask(task.id, { audioUri: "" })}
                hitSlop={8}
              >
                <X size={14} color="#71717A" />
              </Pressable>
            </View>
          ) : null}

          {task.imageUri ? (
            <View className="relative rounded-2xl overflow-hidden border border-zinc-500/20">
              <Image
                source={{ uri: task.imageUri }}
                style={{ width: "100%", height: 192 }}
                contentFit="cover"
              />
              <Pressable
                onPress={() => updateTask(task.id, { imageUri: "" })}
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/60 items-center justify-center"
              >
                <X size={14} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : null}

          <View className="flex-row flex-wrap items-center gap-2">
            <Pressable
              onPress={async () => {
                const res = await ImagePicker.launchImageLibraryAsync({
                  mediaTypes: ["images"],
                  quality: 0.8,
                });
                if (!res.canceled && res.assets[0]) {
                  updateTask(task.id, { imageUri: res.assets[0].uri });
                }
              }}
              className={`h-8 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                darkMode
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <ImageIcon size={14} color={darkMode ? "#A1A1AA" : "#52525B"} />
              <Text
                className={`text-[12px] font-medium ${
                  darkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Imagen
              </Text>
            </Pressable>

            <Pressable
              onPress={async () => {
                const perm = await ImagePicker.requestCameraPermissionsAsync();
                if (!perm.granted) return;
                const res = await ImagePicker.launchCameraAsync({
                  quality: 0.8,
                });
                if (!res.canceled && res.assets[0]) {
                  updateTask(task.id, { imageUri: res.assets[0].uri });
                }
              }}
              className={`h-8 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                darkMode
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <Camera size={14} color={darkMode ? "#A1A1AA" : "#52525B"} />
              <Text
                className={`text-[12px] font-medium ${
                  darkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Cámara
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setLinkDraft(task.link ?? "");
                setShowLinkInput(!showLinkInput);
              }}
              className={`h-8 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                darkMode
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <Link2 size={14} color={task.link ? "#3B82F6" : "#71717A"} />
              <Text
                className={`text-[12px] font-medium ${
                  darkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Link
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleVoiceRecording}
              className={`h-8 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                recorderState.isRecording
                  ? "border-rose-500 bg-rose-500/15"
                  : darkMode
                    ? "border-zinc-800 bg-zinc-900/70"
                    : "border-zinc-200 bg-white"
              }`}
            >
              {recorderState.isRecording ? (
                <Square size={12} color="#F43F5E" />
              ) : (
                <Mic size={14} color={task.audioUri ? "#10B981" : "#71717A"} />
              )}
              <Text
                className={`text-[12px] font-medium ${
                  recorderState.isRecording
                    ? "text-rose-500"
                    : darkMode
                      ? "text-zinc-300"
                      : "text-zinc-700"
                }`}
              >
                {recorderState.isRecording ? "Detener" : "Voz"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Metadatos */}
        <View className={`mt-8 rounded-2xl overflow-hidden border ${cardClass}`}>
          <Pressable
            onPress={() => setPickerMode("date")}
            className={`flex-row items-center justify-between px-4 py-3.5 border-b ${dividerClass} active:opacity-60`}
          >
            <View className="flex-row items-center gap-2">
              <Bell size={14} color={task.dueAt ? "#3B82F6" : "#71717A"} />
              <Text className={`text-[14px] opacity-60 ${textClass}`}>
                Recordatorio
              </Text>
            </View>
            <Text className={`text-[14px] font-medium ${textClass}`}>
              {task.dueAt
                ? new Date(task.dueAt).toLocaleString("es-MX", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : task.time || "Sin hora"}
            </Text>
          </Pressable>

          {pickerMode && (
            <DateTimePicker
              value={task.dueAt ? new Date(task.dueAt) : new Date()}
              mode={pickerMode}
              is24Hour
              onChange={(_, selected) => {
                const currentMode = pickerMode;
                if (Platform.OS === "android") {
                  setPickerMode(currentMode === "date" && selected ? "time" : null);
                }
                if (selected) {
                  const next = new Date(task.dueAt ?? Date.now());
                  if (currentMode === "date") {
                    next.setFullYear(
                      selected.getFullYear(),
                      selected.getMonth(),
                      selected.getDate()
                    );
                  } else {
                    next.setHours(selected.getHours(), selected.getMinutes(), 0);
                  }
                  updateTask(task.id, { dueAt: next.getTime() });
                }
              }}
            />
          )}

          {category && (
            <View
              className={`flex-row items-center justify-between px-4 py-3.5 border-b ${dividerClass}`}
            >
              <Text className={`text-[14px] opacity-60 ${textClass}`}>
                Lista
              </Text>
              <View className="flex-row items-center gap-2">
                <View
                  style={{ backgroundColor: category.dot }}
                  className="w-2 h-2 rounded-full"
                />
                <Text className={`text-[14px] font-medium ${textClass}`}>
                  {category.name}
                </Text>
              </View>
            </View>
          )}

          <View className="flex-row items-center justify-between px-4 py-3.5">
            <Text className={`text-[14px] opacity-60 ${textClass}`}>
              Prioridad
            </Text>
            <Text className={`text-[14px] font-medium ${textClass}`}>
              {task.priority === "high"
                ? "Alta"
                : task.priority === "medium"
                  ? "Media"
                  : "Normal"}
            </Text>
          </View>
        </View>

        {/* Subtareas */}
        <Animated.View
          layout={LinearTransition.springify().damping(18).stiffness(220)}
          className="mt-8"
        >
          <Text
            className={`text-[12px] font-semibold uppercase tracking-wider opacity-45 px-1 mb-2.5 ${textClass}`}
          >
            Subtareas
          </Text>
          <View className={`rounded-2xl overflow-hidden border ${cardClass}`}>
            {task.subtasks.map((sub) => (
              <Pressable
                key={sub.id}
                onPress={() => toggleSubtask(task.id, sub.id)}
                className={`flex-row items-center gap-3 px-4 py-3.5 active:opacity-60 border-b ${dividerClass}`}
              >
                <View
                  className={`w-5 h-5 rounded-[6px] items-center justify-center ${
                    sub.done
                      ? "bg-blue-500"
                      : darkMode
                        ? "border-[1.5px] border-zinc-600"
                        : "border-[1.5px] border-zinc-300"
                  }`}
                >
                  {sub.done && (
                    <Check size={12} strokeWidth={2.5} color="#FFFFFF" />
                  )}
                </View>
                <Text
                  className={`text-[14px] flex-1 ${textClass} ${
                    sub.done ? "line-through opacity-40" : "font-medium"
                  }`}
                >
                  {sub.title}
                </Text>
              </Pressable>
            ))}

            <View className="flex-row items-center gap-3 px-4 py-3">
              <Plus size={16} color={darkMode ? "#71717A" : "#A1A1AA"} />
              <TextInput
                value={newSubtask}
                onChangeText={setNewSubtask}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 180);
                }}
                onSubmitEditing={() => {
                  if (!newSubtask.trim()) return;
                  addSubtask(task.id, newSubtask);
                  setNewSubtask("");
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
                returnKeyType="done"
                placeholder="Agregar subtarea..."
                placeholderTextColor={darkMode ? "#52525B" : "#A1A1AA"}
                className={`flex-1 text-[14px] ${textClass}`}
              />
            </View>
          </View>
        </Animated.View>
        </ScrollView>
      </GestureDetector>
    </SafeAreaView>
  );
}
