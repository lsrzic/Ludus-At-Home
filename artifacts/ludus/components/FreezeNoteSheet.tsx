import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import GlassPanel from './GlassPanel';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { CARD_RADIUS, H_PAD } from '@/constants/spacing';
import GoldButton from './GoldButton';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

export default function FreezeNoteSheet({ visible, onDismiss }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <GlassPanel
        style={StyleSheet.absoluteFillObject}
        intensity={32}
        fill="rgba(0,0,0,0.55)"
        showTopHighlight={false}
      />
      <Pressable style={styles.scrim} onPress={onDismiss} accessibilityLabel="Dismiss">
        <GlassPanel
          style={styles.card}
          intensity={32}
          fill="rgba(14,14,18,0.88)"
          borderRadius={CARD_RADIUS}
        >
          <Pressable style={styles.cardInner} onPress={(e) => e.stopPropagation()}>
            <View style={styles.iconRow}>
              <View style={styles.iceBadge}>
                <Feather name="shield" size={18} color={Colors.accent} />
              </View>
              <Text style={styles.label}>Coach L</Text>
            </View>
            <Text style={styles.title}>Your streak is safe.</Text>
            <Text style={styles.body}>
              You missed yesterday — life happens. I used a rest-day pass for you, so the streak holds. You earn one of these for every full week of training, banked up to two at a time.
            </Text>
            <View style={styles.cta}>
              <GoldButton label="Got it" variant="primary" onPress={onDismiss} />
            </View>
          </Pressable>
        </GlassPanel>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: H_PAD,
  },
  card: {
    borderWidth: 1,
    borderColor: Colors.accentDim,
    borderRadius: CARD_RADIUS,
  },
  cardInner: {
    padding: 22,
    gap: 14,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iceBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accentDim,
    backgroundColor: Colors.accentFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...Typography.label,
    color: Colors.accent,
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 24,
    lineHeight: 30,
  },
  body: {
    ...Typography.bodySm,
    color: Colors.glass.whiteStrong,
    lineHeight: 22,
  },
  cta: {
    marginTop: 6,
  },
});
