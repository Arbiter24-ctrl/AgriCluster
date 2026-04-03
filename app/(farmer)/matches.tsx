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

export default function FarmerMatches() {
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
      const data = query ? await fetchSemanticMatches('farmer', query) : await fetchMatches('farmer');
      setMatches(data);
      setCurrentIndex(0);
    } catch {
      setError('Could not load matches');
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
        <Text style={styles.loadingEmoji}>🔍</Text>
        <Text style={styles.loadingText}>Finding perfect buyer matches...</Text>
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
        <Text style={styles.emptyText}>You&apos;ve reviewed all available produce matches.{'\n'}Check back later for new opportunities.</Text>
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
          <Text style={styles.title}>Buyer Matches</Text>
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
          placeholder="Search for buyers by crop or volume"
          onSubmitEditing={() => loadMatches(searchQuery)}
          returnKeyType="search"
        />
        <Button title="Re-rank matches" onPress={() => loadMatches(searchQuery)} style={styles.searchButton} />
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
        <Link href="/(farmer)/chats" style={styles.secondaryButton}>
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
    paddingTop: 48,
    paddingBottom: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginRight: 10,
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
    padding: 8,
  },
  undoHeaderText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  instruction: {
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: Colors.card,
    marginHorizontal: 20,
    borderRadius: 20,
    marginBottom: 10,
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
    maxWidth: 580,
    alignSelf: 'center',
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 540,
    position: 'absolute',
  },
  nextCard: {
    width: '100%',
    maxWidth: 540,
    position: 'absolute',
  },
  likeStamp: {
    position: 'absolute',
    top: 50,
    right: 40,
    transform: [{ rotate: '30deg' }],
    zIndex: 10,
  },
  likeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.success,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  passStamp: {
    position: 'absolute',
    top: 50,
    left: 40,
    transform: [{ rotate: '-30deg' }],
    zIndex: 10,
  },
  passText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.danger,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingBottom: 30,
    paddingTop: 10,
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
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 18,
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: 30,
    fontWeight: '500',
  },
  loadingBar: {
    width: '80%',
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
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
    padding: 40,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 30,
  },
  retryButton: {
    minWidth: 150,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  refreshButton: {
    minWidth: 180,
    marginBottom: 20,
  },
  undoButton: {
    padding: 12,
  },
  undoPressed: {
    opacity: 0.72,
  },
  undoText: {
    color: Colors.primary,
    fontSize: 16,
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
