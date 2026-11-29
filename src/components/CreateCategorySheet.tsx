import React, { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import { COLOR_PALETTE } from "@/src/types/task";

interface CreateCategorySheetProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, dot: string) => void;
  darkMode: boolean;
}

export function CreateCategorySheet({
  visible,
  onClose,
  onAdd,
  darkMode,
}: CreateCategorySheetProps) {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [name, setName] = useState("");
  const [dot, setDot] = useState(COLOR_PALETTE[0]);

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

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [visible]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd(name, dot);
    setName("");
    setDot(COLOR_PALETTE[0]);
    onClose();
  };

  const bottomPadding =
    keyboardHeight > 0 ? keyboardHeight + 12 : Math.max(insets.bottom, 24);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/55">
        <Pressable className="flex-1" onPress={onClose} />

        <View
          style={{ paddingBottom: bottomPadding }}
          className={`w-full rounded-t-[28px] px-5 pt-3 border-t ${
            darkMode
              ? "bg-zinc-900 border-zinc-800"
              : "bg-white border-zinc-100"
          }`}
        >
          <View className="w-9 h-1 rounded-full bg-zinc-500/30 self-center mb-4" />

          <View className="gap-4">
            <View className="flex-row items-center gap-3">
              <View
                style={{ backgroundColor: dot }}
                className="w-3.5 h-3.5 rounded-full"
              />
              <TextInput
                ref={inputRef}
                autoFocus
                placeholder="Nombre de la lista"
                placeholderTextColor={darkMode ? "#71717A" : "#A1A1AA"}
                value={name}
                onChangeText={setName}
                onSubmitEditing={handleSubmit}
                returnKeyType="done"
                className={`flex-1 text-[17px] font-semibold ${
                  darkMode ? "text-zinc-100" : "text-zinc-900"
                }`}
              />
            </View>

            <View className="flex-row items-center justify-between pt-2">
              <View className="flex-row items-center gap-2.5">
                {COLOR_PALETTE.map((hex) => (
                  <Pressable
                    key={hex}
                    onPress={() => setDot(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-full ${
                      dot === hex
                        ? darkMode
                          ? "border-2 border-white"
                          : "border-2 border-zinc-900"
                        : "opacity-55"
                    }`}
                  />
                ))}
              </View>

              <Pressable
                onPress={handleSubmit}
                disabled={!name.trim()}
                className={`h-9 px-4 rounded-lg flex-row items-center gap-1.5 active:scale-95 ${
                  !name.trim() ? "opacity-30" : ""
                } ${darkMode ? "bg-zinc-100" : "bg-zinc-900"}`}
              >
                <Check
                  size={16}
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
          </View>
        </View>
      </View>
    </Modal>
  );
}
