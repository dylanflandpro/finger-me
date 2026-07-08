import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { GAMES } from '../games';
import { COLORS } from '../theme';
import type { GameDef } from '../types';

export type ToolId = 'coin' | 'dice';

const TOOLS: { id: ToolId; title: string; emoji: string; tagline: string }[] = [
  { id: 'coin', title: 'Pile ou Face', emoji: '🪙', tagline: 'Le grand classique' },
  { id: 'dice', title: 'Dé', emoji: '🎲', tagline: 'Un lancer de dé à six faces' },
];

type Props = {
  onOpenGame: (game: GameDef) => void;
  onOpenTool: (tool: ToolId) => void;
};

function Card({
  emoji,
  title,
  tagline,
  onPress,
}: {
  emoji: string;
  title: string;
  tagline: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={onPress}>
      <Text style={styles.cardEmoji}>{emoji}</Text>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardTagline}>{tagline}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

export function MenuScreen({ onOpenGame, onOpenTool }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🖐️</Text>
        <Text style={styles.title}>Finger Me</Text>
        <Text style={styles.subtitle}>
          Posez vos doigts sur l'écran, laissez le hasard décider
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Jeux à doigts</Text>
      {GAMES.map((game) => (
        <Card
          key={game.id}
          emoji={game.emoji}
          title={game.title}
          tagline={game.tagline}
          onPress={() => onOpenGame(game)}
        />
      ))}

      <Text style={styles.sectionTitle}>Petits choix</Text>
      {TOOLS.map((tool) => (
        <Card
          key={tool.id}
          emoji={tool.emoji}
          title={tool.title}
          tagline={tool.tagline}
          onPress={() => onOpenTool(tool.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 6,
  },
  heroEmoji: {
    fontSize: 56,
  },
  title: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 1,
  },
  subtitle: {
    color: COLORS.textDim,
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  sectionTitle: {
    color: COLORS.textDim,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: 24,
    marginBottom: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  cardEmoji: {
    fontSize: 30,
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  cardTagline: {
    color: COLORS.textDim,
    fontSize: 13,
  },
  chevron: {
    color: COLORS.textDim,
    fontSize: 28,
    fontWeight: '300',
  },
});
