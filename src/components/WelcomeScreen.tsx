import React, { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOutDown,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  LayoutGrid,
  Sparkles,
} from "lucide-react-native";

interface WelcomeScreenProps {
  onStart: () => void;
  darkMode: boolean;
}

const FEATURES = [
  {
    id: "focus",
    badge: "Enfoque diario",
    counter: "Hoy",
    title: "Claridad mental, sin fricción.",
    subtitle:
      "Organiza tu día entre Hoy, Rápidas y Próximos con gestos naturales y calendario mensual.",
    items: [
      { text: "Desliza para completar o eliminar", done: true, dot: "#3B82F6" },
      { text: "Fija tus tareas clave arriba", done: true, dot: "#10B981" },
      { text: "Recordatorios con sonido propio", done: false, dot: "#F43F5E" },
    ],
  },
  {
    id: "voice",
    badge: "Captura al instante",
    counter: "Voz",
    title: "Dicta y adjunta en segundos.",
    subtitle:
      "Toma notas rápidas por voz con audio guardado, fotos, links y subtareas en un solo lugar.",
    items: [
      { text: "Dictado continuo por voz", done: true, dot: "#10B981" },
      { text: "Fotos, cámara, links y audio", done: true, dot: "#3B82F6" },
      { text: "Widgets interactivos en tu inicio", done: true, dot: "#F59E0B" },
    ],
  },
  {
    id: "widgets",
    badge: "Acceso rápido",
    counter: "4 widgets",
    title: "Tus tareas en tu inicio.",
    subtitle:
      "Agrega widgets interactivos a tu pantalla de inicio para capturar notas y ver tu progreso al instante.",
    items: [
      { text: "Enfoque Hoy (4x2) interactivo", done: true, dot: "#3B82F6" },
      { text: "Nota rápida por voz (2x2)", done: true, dot: "#10B981" },
      { text: "Próximos y Resumen por Listas", done: true, dot: "#F59E0B" },
    ],
  },
  {
    id: "themes",
    badge: "A tu medida",
    counter: "6 temas",
    title: "Privado, seguro y tuyo.",
    subtitle:
      "Todo vive en tu dispositivo. Elige entre 6 sistemas visuales o crea tu propio tema.",
    items: [
      { text: "6 temas + constructor personalizado", done: true, dot: "#EC4899" },
      { text: "Colores propios por lista y prioridad", done: true, dot: "#3B82F6" },
      { text: "Respaldo en la nube (próximamente)", done: false, dot: "#10B981" },
    ],
  },
];

const CAPABILITIES = [
  { icon: LayoutGrid, label: "Widgets de acceso rápido" },
  { icon: Sparkles, label: "Gestos nativos" },
  { icon: CheckCircle2, label: "Cero ruido" },
];

export function WelcomeScreen({ onStart, darkMode }: WelcomeScreenProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, []);

  const current = FEATURES[activeIndex];
  const bgClass = darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]";
  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-400" : "text-zinc-500";
  const cardClass = darkMode
    ? "bg-zinc-900/70 border-zinc-800/90"
    : "bg-white border-zinc-200/80";

  return (
    <SafeAreaView
      className={`flex-1 justify-between px-7 pt-6 pb-6 ${bgClass}`}
      edges={["top", "bottom"]}
    >
      {/* Top Badge con Logo Oficial */}
      <Animated.View
        entering={FadeIn.duration(300)}
        className="flex-row items-center justify-between"
      >
        <View className="flex-row items-center gap-2.5">
          <Animated.View entering={FadeIn.duration(260)}>
            <Image
              source={require("../../assets/icon.jpg")}
              className="w-9 h-9 rounded-[10px]"
              resizeMode="cover"
            />
          </Animated.View>
          <Text className={`text-[16px] font-bold tracking-tight ${textClass}`}>
            TDAPP
          </Text>
        </View>
      </Animated.View>

      <Text className={`text-[22px] font-bold tracking-tight mt-4 ${textClass}`}>
        Bienvenido a TDAPP
      </Text>

      {/* Centro Editorial + Showcase Animado de Features */}
      <ScrollView
        className="flex-1 my-2"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          key={current.id}
          entering={FadeInUp.duration(260)}
          exiting={FadeOutDown.duration(160)}
          className="gap-6"
        >
          <View className={`rounded-2xl p-4 border gap-3 ${cardClass}`}>
            <View className="flex-row items-center justify-between opacity-55">
              <Text
                className={`text-[11px] font-semibold uppercase tracking-wider ${textClass}`}
              >
                {current.badge}
              </Text>
              <Text className={`text-[11px] font-semibold ${textClass}`}>
                {current.counter}
              </Text>
            </View>

            {current.items.map((item, i) => (
              <View
                key={i}
                className={`flex-row items-center justify-between py-1.5 ${
                  i !== current.items.length - 1
                    ? darkMode
                      ? "border-b border-zinc-800/70"
                      : "border-b border-zinc-100"
                    : ""
                }`}
              >
                <View className="flex-row items-center gap-2.5 flex-1">
                  <View
                    className={`w-4 h-4 rounded-[5px] items-center justify-center ${
                      item.done
                        ? darkMode
                          ? "bg-zinc-100"
                          : "bg-zinc-900"
                        : "border-[1.5px] border-rose-500"
                    }`}
                  >
                    {item.done && (
                      <Check
                        size={10}
                        strokeWidth={3}
                        color={darkMode ? "#09090B" : "#FFFFFF"}
                      />
                    )}
                  </View>
                  <Text
                    className={`text-[13px] ${textClass} ${
                      item.done ? "line-through opacity-40" : "font-medium"
                    }`}
                  >
                    {item.text}
                  </Text>
                </View>
                <View
                  style={{ backgroundColor: item.dot }}
                  className="w-1.5 h-1.5 rounded-full"
                />
              </View>
            ))}
          </View>

          <View className="gap-2.5">
            <Text
              className={`text-[32px] font-bold tracking-tight leading-9 ${textClass}`}
            >
              {current.title}
            </Text>
            <Text className={`text-[15px] leading-6 ${mutedClass}`}>
              {current.subtitle}
            </Text>
          </View>
        </Animated.View>

        {/* Indicadores interactivos de features */}
        <View className="flex-row items-center gap-2">
          {FEATURES.map((feat, idx) => (
            <Pressable
              key={feat.id}
              onPress={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full ${
                idx === activeIndex
                  ? darkMode
                    ? "w-6 bg-zinc-100"
                    : "w-6 bg-zinc-900"
                  : darkMode
                    ? "w-1.5 bg-zinc-800"
                    : "w-1.5 bg-zinc-300"
              }`}
            />
          ))}
        </View>

        <Animated.View
          entering={FadeInDown.delay(100).duration(300)}
          className="flex-row flex-wrap gap-2"
        >
          {CAPABILITIES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <View
                key={idx}
                className={`flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                  darkMode
                    ? "border-zinc-800/90 bg-zinc-900/50"
                    : "border-zinc-200/90 bg-white"
                }`}
              >
                <Icon size={14} color={darkMode ? "#A1A1AA" : "#52525B"} />
                <Text
                  className={`text-[12px] font-medium ${
                    darkMode ? "text-zinc-300" : "text-zinc-700"
                  }`}
                >
                  {feat.label}
                </Text>
              </View>
            );
          })}
        </Animated.View>
      </ScrollView>

      {/* CTA Zone */}
      <Animated.View
        entering={FadeIn.delay(140).duration(300)}
        className="gap-2.5"
      >
        <Pressable
          onPress={onStart}
          className={`w-full h-12 rounded-xl flex-row items-center justify-center gap-2 active:scale-[0.98] ${
            darkMode ? "bg-zinc-100" : "bg-zinc-900"
          }`}
        >
          <Text
            className={`font-semibold text-[15px] ${
              darkMode ? "text-zinc-950" : "text-white"
            }`}
          >
            Comenzar ahora
          </Text>
          <ArrowRight size={16} color={darkMode ? "#09090B" : "#FFFFFF"} />
        </Pressable>

        <Pressable
          onPress={onStart}
          className={`w-full h-11 rounded-xl items-center justify-center border active:opacity-70 ${
            darkMode ? "border-zinc-800" : "border-zinc-200"
          }`}
        >
          <Text className={`font-medium text-[13px] ${mutedClass}`}>
            Respaldo en la nube (próximamente)
          </Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}
