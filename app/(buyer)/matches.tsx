import { MatchCard } from '@/components/match/MatchCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { fetchMatches, fetchSemanticMatches } from '@/services/api';
import { MatchItem } from '@/types/models';
import { Link } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

export default function BuyerMatches() {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastAction, setLastAction] = useState<'like' | 'pass' | null>(null);

  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ['-30deg', '0deg', '30deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.5, 1],
    extrapolate: 'clamp',
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.8, 1],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const data = query ? await fetchSemanticMatches('buyer', query) : await fetchMatches('buyer');
      setMatches(data);
      setCurrentIndex(0);
    } catch {
      setError('Unable to fetch matches.');
    } finally {
      setLoading(false);
    }
  };

  const swipeCard = (direction: 'right' | 'left') => {
    const x = direction === 'right' ? SCREEN_WIDTH : -SCREEN_WIDTH;
    setLastAction(direction === 'right' ? 'like' : 'pass');

    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      position.setValue({ x: 0, y: 0 });
      setCurrentIndex((prev) => prev + 1);
    });
  };

  const undoLastAction = () => {
    if (currentIndex > 0 && lastAction) {
      setCurrentIndex((prev) => prev - 1);
      setLastAction(null);
      Alert.alert('Action Undone', `Your last ${lastAction} has been undone.`);
    }
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: position.x, dy: position.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > SWIPE_THRESHOLD) {
        swipeCard('right');
      } else if (gesture.dx < -SWIPE_THRESHOLD) {
        swipeCard('left');
      } else {
        Animated.spring(position, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();
      }
    },
  });

  const currentMatch = matches[currentIndex];
  const nextMatch = matches[currentIndex + 1];
  const progress = matches.length > 0 ? ((currentIndex + 1) / matches.length) * 100 : 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingEmoji}>🌾</Text>
        <Text style={styles.loadingText}>Finding perfect farm matches...</Text>
        <View style={styles.loadingBar}>
          <Animated.View style={[styles.loadingProgress, { width: '60%' }]} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Button title="Try Again" onPress={() => loadMatches(searchQuery)} style={styles.retryButton} />
      </View>
    );
  }

  if (!currentMatch) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🎉</Text>
        <Text style={styles.emptyTitle}>All caught up!</Text>
        <Text style={styles.emptyText}>You&apos;ve reviewed all available farm matches.{'\n'}Check back later for new opportunities.</Text>
        <Button title="Refresh Matches" onPress={() => loadMatches(searchQuery)} style={styles.refreshButton} />
        {lastAction && currentIndex > 0 && (
          <Pressable onPress={undoLastAction} style={({ pressed }) => [styles.undoButton, pressed && styles.undoPressed]}>
            <Text style={styles.undoText}>↶ Undo Last Action</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Farm Matches</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{currentIndex + 1} of {matches.length}</Text>
          </View>
        </View>
        {lastAction && (
          <Pressable onPress={undoLastAction} style={({ pressed }) => [styles.undoHeaderButton, pressed && styles.undoPressed]}>
            <Text style={styles.undoHeaderText}>↶ Undo</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.searchContainer}>
        <Input
          label="Semantic search"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by crop or quality"
          onSubmitEditing={() => loadMatches(searchQuery)}
          returnKeyType="search"
        />
        <Button
          title="Re-rank matches"
          onPress={() => loadMatches(searchQuery)}
          style={styles.searchButton}
        />
      </View>

      <View style={styles.instruction}>
        <Text style={styles.instructionText}>👆 Swipe right to connect, left to pass</Text>
      </View>

      <View style={styles.cardContainer}>
        {nextMatch && (
          <Animated.View
            style={[
              styles.nextCard,
              {
                opacity: nextCardOpacity,
                transform: [{ scale: nextCardScale }],
              },
            ]}>
            <MatchCard match={nextMatch} />
          </Animated.View>
        )}

        <Animated.View
          style={[
            styles.cardWrapper,
            {
              transform: [
                { translateX: position.x },
                { rotate },
              ],
            },
          ]}
          {...panResponder.panHandlers}>
          <Animated.View style={[styles.likeStamp, { opacity: likeOpacity }]}>
            <Text style={styles.likeText}>👍 INTERESTED</Text>
          </Animated.View>
          <Animated.View style={[styles.passStamp, { opacity: passOpacity }]}>
            <Text style={styles.passText}>👎 PASS</Text>
          </Animated.View>
          <MatchCard match={currentMatch} />
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.actionButton, styles.passButton, pressed && styles.actionButtonPressed]}
          onPress={() => swipeCard('left')}
          android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
          hitSlop={8}>
          <Text style={styles.passButtonIcon}>❌</Text>
          <Text style={styles.actionButtonText}>Pass</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.actionButton, styles.likeButton, pressed && styles.actionButtonPressed]}
          onPress={() => swipeCard('right')}
          android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
          hitSlop={8}>
          <Text style={styles.likeButtonIcon}>💚</Text>
          <Text style={styles.actionButtonText}>Connect</Text>
        </Pressable>
      </View>

      <View style={styles.secondaryActions}>
        <Link href="/(buyer)/chats" style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>💬 Open chats</Text>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    color: Colors.primary,
    fontWeight: '700',
    marginBottom: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.muted,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '500',
  },
  undoHeaderButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.secondary,
    borderRadius: 16,
  },
  undoHeaderText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  instruction: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  instructionText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '500',
  },
  searchContainer: {
    marginHorizontal: 20,
    marginBottom: 12,
  },
  searchButton: {
    marginTop: 8,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
    maxWidth: 580,
    alignSelf: 'center',
  },
  nextCard: {
    position: 'absolute',
    width: '100%',
    maxWidth: 540,
    zIndex: 1,
    transform: [{ scale: 0.94 }],
    opacity: 0.92,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 540,
    zIndex: 2,
  },
  likeStamp: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: Colors.success,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    transform: [{ rotate: '20deg' }],
    zIndex: 3,
  },
  likeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  passStamp: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: Colors.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    transform: [{ rotate: '-20deg' }],
    zIndex: 3,
  },
  passText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    height: 100,
    borderRadius: 52,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#ffffffcc',
  },
  actionButtonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.88,
  },
  passButton: {
    backgroundColor: Colors.danger,
  },
  likeButton: {
    backgroundColor: Colors.success,
  },
  passButtonIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  likeButtonIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 40,
  },
  loadingEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  loadingBar: {
    width: '80%',
    height: 4,
    backgroundColor: Colors.muted,
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingProgress: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 40,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    color: Colors.danger,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    minWidth: 120,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    color: Colors.primary,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  refreshButton: {
    minWidth: 140,
    marginBottom: 16,
  },
  undoButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.secondary,
    borderRadius: 20,
  },
  undoPressed: {
    opacity: 0.72,
  },
  undoText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryActions: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  secondaryButton: {
    borderRadius: 40,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
