import { useEffect, useRef, useState } from "react";

type Recognition = {
  lang: string;
  onresult: (event: { results: SpeechRecognitionResultList }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const active = useRef<Recognition | null>(null);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => setRecordingDuration((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => () => {
    const recognition = active.current;
    active.current = null;
    recognition?.abort();
  }, []);

  function startRecording() {
    if (active.current) return;
    const browser = window as SpeechWindow;
    const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Recognizer) {
      setError("Speech recognition is unavailable in this browser.");
      return;
    }
    setError(null);
    setTranscribedText(null);
    setRecordingDuration(0);
    try {
      const recognition = new Recognizer();
      active.current = recognition;
      recognition.lang = "en-US";
      recognition.onresult = (event) => {
        if (active.current === recognition) {
          setTranscribedText(event.results[0]?.[0]?.transcript ?? null);
        }
      };
      recognition.onend = () => {
        if (active.current !== recognition) return;
        active.current = null;
        setIsRecording(false);
      };
      recognition.onerror = (event) => {
        if (active.current !== recognition) return;
        setError(`Speech recognition error: ${event.error}`);
        recognition.onend();
      };
      recognition.start();
      setIsRecording(true);
    } catch {
      active.current = null;
      setError("Could not start speech recognition.");
    }
  }

  function cancelRecording() {
    const recognition = active.current;
    active.current = null;
    recognition?.abort();
    setIsRecording(false);
    setTranscribedText(null);
  }

  return {
    isRecording,
    startRecording,
    stopRecording: () => active.current?.stop(),
    cancelRecording,
    transcribedText,
    recordingDuration,
    error,
  };
}
