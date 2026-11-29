import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";

export function useVoiceDictation(
  onTranscript: (text: string, isFinal: boolean) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const callbackRef = useRef(onTranscript);

  useEffect(() => {
    callbackRef.current = onTranscript;
  }, [onTranscript]);

  useSpeechRecognitionEvent("start", () => setIsListening(true));
  useSpeechRecognitionEvent("end", () => setIsListening(false));
  useSpeechRecognitionEvent("error", () => setIsListening(false));
  useSpeechRecognitionEvent("audioend", (event) => {
    if (event.uri) setAudioUri(event.uri);
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript;
    if (transcript) {
      callbackRef.current(transcript, event.isFinal);
    }
  });

  const startDictation = useCallback(async () => {
    const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) return false;

    setAudioUri(undefined);
    ExpoSpeechRecognitionModule.start({
      lang: "es-MX",
      interimResults: true,
      continuous: true,
      recordingOptions: {
        persist: true,
      },
    });
    return true;
  }, []);

  const stopDictation = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
  }, []);

  const toggleDictation = useCallback(async () => {
    if (isListening) {
      stopDictation();
    } else {
      await startDictation();
    }
  }, [isListening, startDictation, stopDictation]);

  return { isListening, audioUri, startDictation, stopDictation, toggleDictation };
}
