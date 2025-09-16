import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  TouchableOpacity,
  StatusBar,
  Easing,
  Dimensions,
  SafeAreaView,
} from "react-native";

const { width, height } = Dimensions.get("window");

const SAMPLE_CARDS = [
  { id: 1, title: "Card One", color: "#ffd166" },
  { id: 2, title: "Card Two", color: "#06d6a0" },
  { id: 3, title: "Card Three", color: "#118ab2" },
  { id: 4, title: "Card Four", color: "#ef476f" },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState(SAMPLE_CARDS);
  const [modalVisible, setModalVisible] = useState(false);

  const loadProgress = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.7)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const pan = useRef(new Animated.ValueXY()).current;
  const nextCardScale = useRef(new Animated.Value(0.95)).current;
  const nextCardOpacity = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.timing(loadProgress, {
      toValue: 1,
      duration: 1400,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start(() => {
      setTimeout(() => setLoading(false), 350);
    });
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        pan.setValue({ x: gesture.dx, y: gesture.dy });
        const dragDist = Math.min(Math.abs(gesture.dx) / width, 1);
        nextCardScale.setValue(0.95 + dragDist * 0.05);
        nextCardOpacity.setValue(0.9 + dragDist * 0.1);
      },
      onPanResponderRelease: (_, gesture) => {
        const velocity = gesture.vx;
        const absDx = Math.abs(gesture.dx);
        const swipeThreshold = width * 0.25;

        if (absDx > swipeThreshold || Math.abs(velocity) > 0.6) {
          const dir = gesture.dx > 0 ? 1 : -1;
          Animated.timing(pan, {
            toValue: { x: dir * width * 1.5, y: gesture.dy },
            duration: 300,
            useNativeDriver: true,
            easing: Easing.out(Easing.quad),
          }).start(() => {
            setCards((prev) => prev.slice(1));
            pan.setValue({ x: 0, y: 0 });
            nextCardScale.setValue(0.95);
            nextCardOpacity.setValue(0.9);
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
            friction: 6,
          }).start();
          Animated.spring(nextCardScale, {
            toValue: 0.95,
            useNativeDriver: true,
          }).start();
          Animated.spring(nextCardOpacity, {
            toValue: 0.9,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  function openModal() {
    setModalVisible(true);
    modalOpacity.setValue(0);
    modalScale.setValue(0.7);
    Animated.parallel([
      Animated.timing(modalOpacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(modalScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 7,
        tension: 80,
      }),
    ]).start();
  }

  function closeModal() {
    Animated.parallel([
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0.85,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setModalVisible(false);
    });
  }

  if (loading) {
    const progressTranslate = loadProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [-width * 0.6, width * 0.6],
    });

    const fade = loadProgress.interpolate({
      inputRange: [0, 0.9, 1],
      outputRange: [1, 0.6, 0],
      extrapolate: "clamp",
    });

    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <Animated.View style={[styles.loadingBox, { opacity: fade }]}>
          <Text style={styles.logo}>🔥 My App</Text>
          <Text style={styles.loadingText}>Getting things ready...</Text>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progress,
                { transform: [{ translateX: progressTranslate }] },
              ]}
            />
          </View>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.headerRow}>
        <Text style={styles.title}>Discover</Text>
        <TouchableOpacity onPress={openModal} style={styles.actionBtn}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Open Modal</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stackContainer}>
        {cards.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No more cards — nice!</Text>
          </View>
        )}

        {cards[1] && (
          <Animated.View
            style={[
              styles.card,
              {
                backgroundColor: cards[1].color,
                transform: [{ scale: nextCardScale }],
                opacity: nextCardOpacity,
                top: 8,
              },
            ]}
          >
            <Text style={styles.cardText}>{cards[1].title}</Text>
          </Animated.View>
        )}

        {cards[0] && (
          <Animated.View
            {...panResponder.panHandlers}
            style={[
              styles.card,
              {
                backgroundColor: cards[0].color,
                transform: [
                  { translateX: pan.x },
                  { translateY: pan.y },
                  {
                    rotate: pan.x.interpolate({
                      inputRange: [-width / 2, 0, width / 2],
                      outputRange: ["-12deg", "0deg", "12deg"],
                      extrapolate: "clamp",
                    }),
                  },
                  {
                    scale: pan.x.interpolate({
                      inputRange: [-width / 2, 0, width / 2],
                      outputRange: [0.98, 1, 0.98],
                    }),
                  },
                ],
                zIndex: 10,
              },
            ]}
          >
            <Text style={styles.cardText}>{cards[0].title}</Text>
          </Animated.View>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.smallBtn}
          onPress={() => {
            const nextId = cards.length ? cards[cards.length - 1].id + 1 : 1;
            const randomColor =
              "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
            setCards((c) => [
              ...c,
              { id: nextId, title: `Card ${nextId}`, color: randomColor },
            ]);
          }}
        >
          <Text>Add Card</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: "#ef476f" }]}
          onPress={() => setCards(SAMPLE_CARDS)}
        >
          <Text style={{ color: "#fff" }}>Reset</Text>
        </TouchableOpacity>
      </View>

      {modalVisible && (
        <Animated.View style={[styles.modalOverlay, { opacity: modalOpacity }]}>
          <Animated.View style={[styles.modal, { transform: [{ scale: modalScale }] }]}>
            <Text style={styles.modalTitle}>Smooth Modal</Text>
            <Text style={styles.modalBody}>
              This modal scaled up from a button with smooth opacity & spring.
            </Text>
            <TouchableOpacity style={styles.closeBtn} onPress={closeModal}>
              <Text style={{ color: "#fff" }}>Close</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const CARD_WIDTH = width - 60;
const CARD_HEIGHT = Math.round(CARD_WIDTH * 0.6);

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingBox: {
    width: width * 0.9,
    alignItems: "center",
  },
  logo: { fontSize: 28, fontWeight: "700", marginBottom: 10 },
  loadingText: { marginBottom: 18, color: "#555" },
  progressBar: {
    width: "100%",
    height: 8,
    backgroundColor: "#eee",
    borderRadius: 8,
    overflow: "hidden",
  },
  progress: {
    width: "35%",
    height: "100%",
    backgroundColor: "#06d6a0",
    borderRadius: 8,
  },
  container: { flex: 1, backgroundColor: "#f7f7f8", padding: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  actionBtn: {
    backgroundColor: "#118ab2",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  title: { fontSize: 26, fontWeight: "700" },
  stackContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: "absolute",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardText: { fontSize: 22, fontWeight: "700", color: "#fff" },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  smallBtn: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    elevation: 3,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  modal: {
    width: width * 0.86,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  modalBody: { color: "#444", textAlign: "center", marginBottom: 18 },
  closeBtn: {
    backgroundColor: "#118ab2",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  empty: { alignItems: "center" },
  emptyText: { color: "#666", fontWeight: "600" },
});
