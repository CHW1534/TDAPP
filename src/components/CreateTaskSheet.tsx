import React, { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import {
  AudioModule,
  RecordingPresets,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import {
  Bell,
  Camera,
  Check,
  Image as ImageIcon,
  Link2,
  Mic,
  Repeat,
  Square,
  X,
} from "lucide-react-native";
import { useVoiceDictation } from "@/src/hooks/useVoiceDictation";
import type {
  Category,
  CreateTaskInput,
  Priority,
  PriorityColors,
  Recurrence,
  TaskSection,
} from "@/src/types/task";

interface CreateTaskSheetProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (input: CreateTaskInput) => void;
  categories: Category[];
  priorityColors?: PriorityColors;
  darkMode: boolean;
}

const PRIORITY_ORDER: Priority[] = ["low", "medium", "high"];
const PRIORITY_LABEL: Record<Priority, string> = {
  high: "Alta",
  medium: "Media",
  low: "Normal",
};
const PRIORITY_DOT: Record<Priority, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-500",
  low: "bg-zinc-400",
};

export function CreateTaskSheet({
  visible,
  onClose,
  onAdd,
  categories,
  priorityColors,
  darkMode,
}: CreateTaskSheetProps) {
  const titleInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [link, setLink] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [imageUri, setImageUri] = useState<string | undefined>(undefined);
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const [priority, setPriority] = useState<Priority>("low");
  const [section, setSection] = useState<TaskSection>("today");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "cat-1");
  const [recurrence, setRecurrence] = useState<Recurrence>("none");

  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [pickerMode, setPickerMode] = useState<"date" | "time" | null>(null);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const { isListening, toggleDictation } = useVoiceDictation((transcript) => {
    setNotes((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 150);
    return () => clearTimeout(timer);
  }, [visible]);

  const activeCategory = categories.find((c) => c.id === categoryId);

  const resetAndClose = () => {
    setTitle("");
    setNotes("");
    setLink("");
    setShowLinkInput(false);
    setImageUri(undefined);
    setAudioUri(undefined);
    setPriority("low");
    setDueDate(null);
    setPickerMode(null);
    setRecurrence("none");
    onClose();
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      title,
      notes,
      priority,
      section,
      categoryId,
      imageUri,
      link: link.trim() || undefined,
      audioUri,
      dueAt: dueDate ? dueDate.getTime() : undefined,
      recurrence,
    });
    resetAndClose();
  };

  const toggleVoiceRecording = async () => {
    if (recorderState.isRecording) {
      await audioRecorder.stop();
      if (audioRecorder.uri) {
        setAudioUri(audioRecorder.uri);
      }
      return;
    }
    const status = await AudioModule.requestRecordingPermissionsAsync();
    if (!status.granted) return;
    await audioRecorder.prepareToRecordAsync();
    audioRecorder.record();
  };

  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-500" : "text-zinc-400";
  const cardClass = darkMode
    ? "bg-zinc-900/70 border-zinc-800/80"
    : "bg-white border-zinc-200/80";
  const chipClass = darkMode
    ? "border-zinc-800 bg-zinc-900"
    : "border-zinc-200 bg-white";
  const chipTextClass = darkMode ? "text-zinc-200" : "text-zinc-700";

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={resetAndClose}>
      <SafeAreaView
        className={`flex-1 ${darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]"}`}
        edges={["top", "bottom"]}
      >
        {/* Header */}
        <View
          className={`flex-row items-center justify-between px-5 py-3 border-b ${
            darkMode ? "border-zinc-800/80" : "border-zinc-200/70"
          }`}
        >
          <Pressable onPress={resetAndClose} className="py-1.5 px-1">
            <Text className="text-[15px] font-medium text-blue-500">
              Cancelar
            </Text>
          </Pressable>

          <Text className={`text-[15px] font-semibold ${textClass}`}>
            Nueva tarea
          </Text>

          <Pressable
            onPress={handleSubmit}
            disabled={!title.trim()}
            className={`h-8 px-3.5 rounded-lg flex-row items-center gap-1 ${
              !title.trim() ? "opacity-30" : ""
            } ${darkMode ? "bg-zinc-100" : "bg-zinc-900"}`}
          >
            <Check
              size={14}
              strokeWidth={2.5}
              color={darkMode ? "#09090B" : "#FFFFFF"}
            />
            <Text
              className={`text-[13px] font-semibold ${
                darkMode ? "text-zinc-950" : "text-white"
              }`}
            >
              Crear
            </Text>
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 px-5 pt-4"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Título y Notas */}
          <TextInput
            ref={titleInputRef}
            placeholder="¿Qué necesitas hacer?"
            placeholderTextColor={darkMode ? "#71717A" : "#A1A1AA"}
            value={title}
            onChangeText={setTitle}
            multiline
            className={`text-[20px] font-bold ${textClass}`}
          />

          <TextInput
            multiline
            placeholder="Notas o detalles..."
            placeholderTextColor={darkMode ? "#52525B" : "#A1A1AA"}
            value={notes}
            onChangeText={setNotes}
            className={`text-[15px] mt-3 min-h-[72px] ${
              darkMode ? "text-zinc-300" : "text-zinc-700"
            }`}
          />

          {/* Segmented Control: Hoy / Próximos */}
          <View
            className={`flex-row p-1 rounded-xl mt-4 ${
              darkMode ? "bg-zinc-900" : "bg-zinc-200/70"
            }`}
          >
            {(
              [
                { id: "today", label: "Hoy" },
                { id: "upcoming", label: "Próximos" },
              ] as const
            ).map((item) => {
              const active = section === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSection(item.id)}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    active ? (darkMode ? "bg-zinc-800" : "bg-white") : ""
                  }`}
                >
                  <Text
                    className={`text-[13px] font-semibold ${
                      active ? textClass : "opacity-50 text-zinc-500"
                    }`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

          </View>

          {/* Adjuntos: Imagen, Cámara, Link, Nota de voz */}
          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mt-6 mb-2.5 ${mutedClass}`}
          >
            Adjuntos
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <Pressable
              onPress={async () => {
                const res = await ImagePicker.launchImageLibraryAsync({
                  mediaTypes: ["images"],
                  quality: 0.8,
                });
                if (!res.canceled && res.assets[0]) {
                  setImageUri(res.assets[0].uri);
                }
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <ImageIcon size={14} color={darkMode ? "#A1A1AA" : "#52525B"} />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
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
                  setImageUri(res.assets[0].uri);
                }
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <Camera size={14} color={darkMode ? "#A1A1AA" : "#52525B"} />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                Cámara
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowLinkInput(!showLinkInput)}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <Link2 size={14} color={link ? "#3B82F6" : "#71717A"} />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                Link
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleVoiceRecording}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                recorderState.isRecording
                  ? "border-rose-500 bg-rose-500/15"
                  : chipClass
              }`}
            >
              {recorderState.isRecording ? (
                <Square size={13} color="#F43F5E" />
              ) : (
                <Mic size={14} color={audioUri ? "#10B981" : "#71717A"} />
              )}
              <Text
                className={`text-[12px] font-medium ${
                  recorderState.isRecording ? "text-rose-500" : chipTextClass
                }`}
              >
                {recorderState.isRecording
                  ? "Detener"
                  : audioUri
                    ? "Audio listo"
                    : "Nota de voz"}
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleDictation}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${
                isListening
                  ? "border-blue-500 bg-blue-500/15"
                  : chipClass
              }`}
            >
              <Mic size={14} color={isListening ? "#3B82F6" : "#71717A"} />
              <Text
                className={`text-[12px] font-medium ${
                  isListening ? "text-blue-500" : chipTextClass
                }`}
              >
                {isListening ? "Escuchando..." : "Dictar"}
              </Text>
            </Pressable>

          </View>

          {showLinkInput && (
            <TextInput
              value={link}
              onChangeText={setLink}
              placeholder="https://..."
              placeholderTextColor={darkMode ? "#52525B" : "#A1A1AA"}
              autoCapitalize="none"
              keyboardType="url"
              className={`mt-3 h-10 px-3.5 rounded-xl border text-[14px] ${cardClass} ${textClass}`}
            />
          )}

          {imageUri && (
            <View className="relative mt-3 rounded-2xl overflow-hidden border border-zinc-500/20">
              <Image
                source={{ uri: imageUri }}
                style={{ width: "100%", height: 160 }}
                contentFit="cover"
              />
              <Pressable
                onPress={() => setImageUri(undefined)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 items-center justify-center"
              >
                <X size={14} color="#FFFFFF" />
              </Pressable>
  
          </View>
          )}

          {/* Recordatorio (Fecha y Hora exacta) */}
          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mt-6 mb-2.5 ${mutedClass}`}
          >
            Recordatorio
          </Text>
          <View className="flex-row flex-wrap items-center gap-2">
            <Pressable
              onPress={() => {
                if (!dueDate) setDueDate(new Date(Date.now() + 3600000));
                setPickerMode("date");
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <Bell size={14} color={dueDate ? "#3B82F6" : "#71717A"} />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                {dueDate
                  ? dueDate.toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "short",
                    })
                  : "Elegir fecha"}
              </Text>
            </Pressable>

            {dueDate && (
              <>
                <Pressable
                  onPress={() => setPickerMode("time")}
                  className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
                >
                  <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                    {dueDate.toLocaleTimeString("es-MX", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setDueDate(null)}
                  className="h-9 px-2.5 rounded-lg items-center justify-center"
                >
                  <X size={14} color="#71717A" />
                </Pressable>
              </>
            )}

          </View>

          {pickerMode && (
            <DateTimePicker
              value={dueDate ?? new Date()}
              mode={pickerMode}
              is24Hour
              onChange={(_, selected) => {
                const currentMode = pickerMode;
                if (Platform.OS === "android") setPickerMode(null);
                if (selected) {
                  const next = new Date(dueDate ?? new Date());
                  if (currentMode === "date") {
                    next.setFullYear(
                      selected.getFullYear(),
                      selected.getMonth(),
                      selected.getDate()
                    );
                  } else {
                    next.setHours(selected.getHours(), selected.getMinutes(), 0);
                  }
                  setDueDate(next);
                }
              }}
            />
          )}

          {/* Organización: Lista, Prioridad, Recurrencia */}
          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mt-6 mb-2.5 ${mutedClass}`}
          >
            Organización
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <Pressable
              onPress={() => {
                const idx = categories.findIndex((c) => c.id === categoryId);
                const next = categories[(idx + 1) % categories.length];
                if (next) setCategoryId(next.id);
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <View
                style={{ backgroundColor: activeCategory?.dot ?? "#3B82F6" }}
                className="w-2 h-2 rounded-full"
              />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                {activeCategory?.name ?? "Lista"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                const idx = PRIORITY_ORDER.indexOf(priority);
                setPriority(PRIORITY_ORDER[(idx + 1) % PRIORITY_ORDER.length]);
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <View
                style={
                  priorityColors?.[priority]
                    ? { backgroundColor: priorityColors[priority] }
                    : undefined
                }
                className={`w-2 h-2 rounded-full ${
                  priorityColors?.[priority] ? "" : PRIORITY_DOT[priority]
                }`}
              />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                {PRIORITY_LABEL[priority]}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                const order: Recurrence[] = [
                  "none",
                  "daily",
                  "weekly",
                  "monthly",
                ];
                setRecurrence(
                  order[(order.indexOf(recurrence) + 1) % order.length]
                );
              }}
              className={`h-9 px-3 rounded-lg flex-row items-center gap-1.5 border ${chipClass}`}
            >
              <Repeat
                size={13}
                color={recurrence === "none" ? "#71717A" : "#10B981"}
              />
              <Text className={`text-[12px] font-medium ${chipTextClass}`}>
                {recurrence === "none"
                  ? "1 vez"
                  : recurrence === "daily"
                    ? "Diario"
                    : recurrence === "weekly"
                      ? "Semanal"
                      : "Mensual"}
              </Text>
            </Pressable>

          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
