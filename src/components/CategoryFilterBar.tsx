import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { Category } from "@/src/types/task";

interface CategoryFilterBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelect: (categoryId: string) => void;
  darkMode: boolean;
}

export function CategoryFilterBar({
  categories,
  selectedCategory,
  onSelect,
  darkMode,
}: CategoryFilterBarProps) {
  const activeBorder = darkMode ? "border-zinc-100" : "border-zinc-900";
  const activeText = darkMode ? "text-zinc-100" : "text-zinc-900";
  const inactiveText = darkMode ? "text-zinc-500" : "text-zinc-400";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="pt-4 border-b border-zinc-500/10"
      contentContainerStyle={{ gap: 16, paddingBottom: 4 }}
    >
      <Pressable
        onPress={() => onSelect("all")}
        className={`pb-2 border-b-2 ${
          selectedCategory === "all" ? activeBorder : "border-transparent"
        }`}
      >
        <Text
          className={`text-[13px] font-semibold ${
            selectedCategory === "all" ? activeText : inactiveText
          }`}
        >
          Todas
        </Text>
      </Pressable>

      {categories.map((cat) => {
        const active = selectedCategory === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            className={`pb-2 flex-row items-center gap-1.5 border-b-2 ${
              active ? activeBorder : "border-transparent"
            }`}
          >
            <View
              style={{ backgroundColor: cat.dot }}
              className="w-1.5 h-1.5 rounded-full"
            />
            <Text
              className={`text-[13px] font-semibold ${
                active ? activeText : inactiveText
              }`}
            >
              {cat.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
