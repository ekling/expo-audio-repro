import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";

// Local WAV file with zero metadata — demonstrates that setActiveForLockScreen
// metadata appears in the notification but NOT on the Always-On Display
const audioSource = require("./assets/tone.wav");

export default function App() {
  const playerRef = useRef<AudioPlayer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const setup = async () => {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: "doNotMix",
      });
      setIsReady(true);
    };
    setup();
  }, []);

  const togglePlayback = () => {
    if (!isReady) return;

    if (!playerRef.current) {
      const player = createAudioPlayer(null, { updateInterval: 1000 });
      playerRef.current = player;
    }

    const player = playerRef.current;

    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.replace(audioSource);

      player.setActiveForLockScreen(
        true,
        {
          title: "Test Title",
          artist: "Test Artist",
        },
        {
          showSeekForward: true,
          showSeekBackward: true,
        },
      );

      player.play();
      setIsPlaying(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>expo-audio AOD Repro</Text>
      <Text style={styles.description}>
        Play audio, lock the screen, and check the Always-On Display.{"\n"}
        Expected: "Test Title" by "Test Artist" on notification AND AOD.{"\n"}
        Bug: Notification shows correct metadata, but{"\n"}
        Always-On Display shows "No Title".
      </Text>
      <Pressable
        style={[styles.button, isPlaying && styles.buttonActive]}
        onPress={togglePlayback}
        disabled={!isReady}
      >
        <Text style={styles.buttonText}>
          {!isReady ? "Setting up..." : isPlaying ? "Pause" : "Play"}
        </Text>
      </Pressable>
      <Text style={styles.debug}>
        {`Status: ${isReady ? "Ready" : "Initializing..."}\n`}
        {`Playback: ${isPlaying ? "Playing" : "Stopped"}\n\n`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  } as ViewStyle,
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#e94560",
    marginBottom: 16,
  } as TextStyle,
  description: {
    fontSize: 14,
    color: "#ccc",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 22,
  } as TextStyle,
  button: {
    backgroundColor: "#0f3460",
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32,
  } as ViewStyle,
  buttonActive: {
    backgroundColor: "#e94560",
  } as ViewStyle,
  buttonText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  } as TextStyle,
  debug: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontFamily: "monospace",
  } as TextStyle,
});
