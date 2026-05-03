import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { CARD_RADIUS, H_PAD } from '@/constants/spacing';
import GoldButton from './GoldButton';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

// One-time Coach L moment shown the first time the freeze ledger consumes a
// rest-day pass on the user's behalf. Mirrors the gold-accented chat styling
// used in CoachChatSheet so it feels like the same character speaking.
export default function FreezeNoteSheet({ visible, onDismiss }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <BlurView intensity={32} tint="dark" style={StyleSheet.absoluteFillObject} />
      <Pressable style={styles.scrim} onPress={onDismiss} accessibilityLabel="Dismiss">
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View style={styles.iconRow}>
            <View style={styles.iceBadge}>
              <Feather name="shield" size={18} color={Colors.gold} />
            </View>
            <Text style={styles.label}>COACH L</Text>
          </View>
          <Text style={styles.title}>Your streak is safe.</Text>
          <Text style={styles.body}>
            You missed yesterday — life happens. I used a rest-day pass for you, so the streak holds. You earn one of these for every full week of training, banked up to two at a time.
          </Text>
          <View style={styles.cta}>
            <GoldButton label="GOT IT" variant="primary" onPress={onDismiss} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    paddingHorizontal: H_PAD,
  },
  card: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    borderRadius: CARD_RADIUS,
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
    borderColor: Colors.gold_border,
    backgroundColor: 'rgba(255,192,3,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 24,
    lineHeight: 30,
  },
  body: {
    ...Typography.bodyDetail,
    color: Colors.glass.whiteSkeleton,
    lineHeight: 22,
  },
  cta: {
    marginTop: 6,
  },
});
