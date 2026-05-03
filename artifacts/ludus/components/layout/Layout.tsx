import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, Spacing } from '@/constants/spacing';

const HAIR = StyleSheet.hairlineWidth;

/* -----------------------------------------------------------------------------
 * ScreenGutter
 * Standard horizontal page gutter. Keeps screens visually consistent.
 * -------------------------------------------------------------------------- */
export function ScreenGutter({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ paddingHorizontal: H_PAD }, style]}>{children}</View>;
}

/* -----------------------------------------------------------------------------
 * SectionHeader
 * Tiny uppercase muted label that sits above grouped content.
 * -------------------------------------------------------------------------- */
export function SectionHeader({
  label,
  trailing,
  style,
}: {
  label: string;
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={styles.sectionHeaderText}>{label}</Text>
      {trailing ? <View>{trailing}</View> : null}
    </View>
  );
}

/* -----------------------------------------------------------------------------
 * HeroMetric
 * Oversized single value + tiny label, used as the per-screen anchor.
 * -------------------------------------------------------------------------- */
export function HeroMetric({
  value,
  label,
  trailing,
  align = 'left',
  style,
}: {
  value: React.ReactNode;
  label: string;
  trailing?: React.ReactNode;
  align?: 'left' | 'center';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.heroBlock,
        align === 'center' && { alignItems: 'center' },
        style,
      ]}
    >
      <View style={styles.heroValueRow}>
        {typeof value === 'string' || typeof value === 'number' ? (
          <Text style={styles.heroValue}>{value}</Text>
        ) : (
          value
        )}
        {trailing ? <View style={styles.heroTrailing}>{trailing}</View> : null}
      </View>
      <Text style={styles.heroLabel}>{label}</Text>
    </View>
  );
}

/* -----------------------------------------------------------------------------
 * StatGrid
 * 2- or 3-up grid with hairline vertical dividers between cells.
 * Each cell is bare (no card chrome): big value on top, micro label under.
 * -------------------------------------------------------------------------- */
type Stat = { value: React.ReactNode; label: string };

export function StatGrid({
  stats,
  style,
}: {
  stats: Stat[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.statGrid, style]}>
      {stats.map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && <View style={styles.statGridDivider} />}
          <View style={styles.statGridCell}>
            {typeof s.value === 'string' || typeof s.value === 'number' ? (
              <Text style={styles.statGridValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {s.value}
              </Text>
            ) : (
              s.value
            )}
            <Text style={styles.statGridLabel} numberOfLines={1}>
              {s.label}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

/* -----------------------------------------------------------------------------
 * HairlineGroup
 * Container that draws a hairline above its first child and below its last.
 * Children are usually HairlineRow instances — they handle their own bottom
 * dividers between siblings.
 * -------------------------------------------------------------------------- */
export function HairlineGroup({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.hairlineGroup, style]}>{children}</View>;
}

/* -----------------------------------------------------------------------------
 * HairlineRow
 * Dense row: optional leading icon, label (left), value/sublabel (right),
 * optional chevron. Hairline bottom divider; the parent group handles the
 * top/bottom edges.
 * -------------------------------------------------------------------------- */
type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

export function HairlineRow({
  icon,
  label,
  value,
  sublabel,
  onPress,
  disabled,
  chevron,
  danger,
  warning,
  isLast,
  rightContent,
  accessibilityLabel,
}: {
  icon?: FeatherIconName;
  label: string;
  value?: string;
  sublabel?: string;
  onPress?: () => void;
  disabled?: boolean;
  chevron?: boolean;
  danger?: boolean;
  warning?: boolean;
  isLast?: boolean;
  /** Replaces the default value/chevron on the right. */
  rightContent?: React.ReactNode;
  accessibilityLabel?: string;
}) {
  const labelColor = danger ? Colors.danger : warning ? Colors.accent : Colors.white;
  const iconColor = danger ? Colors.danger : warning ? Colors.accent : Colors.muted;

  const inner = (
    <>
      {icon ? <Feather name={icon} size={16} color={iconColor} style={styles.rowIcon} /> : null}
      <View style={styles.rowLabelCol}>
        <Text style={[styles.rowLabel, { color: labelColor }]} numberOfLines={1}>
          {label}
        </Text>
        {sublabel ? (
          <Text
            style={[styles.rowSublabel, warning && { color: Colors.accent }]}
            numberOfLines={1}
          >
            {sublabel}
          </Text>
        ) : null}
      </View>
      {rightContent
        ? rightContent
        : value
        ? (
          <Text style={styles.rowValue} numberOfLines={1}>
            {value}
          </Text>
        )
        : null}
      {chevron ? (
        <Feather name="chevron-right" size={16} color={Colors.muted} style={styles.rowChevron} />
      ) : null}
    </>
  );

  const containerStyle = [
    styles.row,
    !isLast && styles.rowDivider,
    disabled && { opacity: 0.45 },
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => [...containerStyle, pressed && !disabled && { opacity: 0.6 }]}
      >
        {inner}
      </Pressable>
    );
  }
  return (
    <View style={containerStyle} accessibilityLabel={accessibilityLabel}>
      {inner}
    </View>
  );
}

/* -----------------------------------------------------------------------------
 * PinnedCTA
 * Full-width CTA pinned to the bottom of a screen with a hairline divider
 * above. Sharp corners by default to match the dense grid aesthetic.
 * -------------------------------------------------------------------------- */
export function PinnedCTA({
  children,
  bottomInset = 0,
  style,
}: {
  children: React.ReactNode;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.pinned,
        { paddingBottom: bottomInset > 0 ? bottomInset : Spacing.lg },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  /* Section header */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionHeaderText: {
    ...Typography.label,
    color: Colors.muted,
  },

  /* Hero */
  heroBlock: {
    gap: 4,
    marginBottom: Spacing.xl,
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  heroValue: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -1.2,
  },
  heroTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  heroLabel: {
    ...Typography.label,
    color: Colors.muted,
  },

  /* StatGrid */
  statGrid: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderTopWidth: HAIR,
    borderBottomWidth: HAIR,
    borderColor: Colors.divider,
    paddingVertical: Spacing.md,
  },
  statGridCell: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    gap: 2,
  },
  statGridValue: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  statGridLabel: {
    ...Typography.label,
    color: Colors.muted,
    fontSize: 10,
    letterSpacing: 1.2,
  },
  statGridDivider: {
    width: HAIR,
    backgroundColor: Colors.divider,
  },

  /* Hairline group + row */
  hairlineGroup: {
    borderTopWidth: HAIR,
    borderColor: Colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  rowDivider: {
    borderBottomWidth: HAIR,
    borderColor: Colors.divider,
  },
  rowIcon: {
    width: 18,
    textAlign: 'center',
  },
  rowLabelCol: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...Typography.bodySm,
    color: Colors.white,
  },
  rowSublabel: {
    ...Typography.caption,
    color: Colors.muted,
  },
  rowValue: {
    ...Typography.bodySm,
    color: Colors.muted,
    flexShrink: 0,
    textAlign: 'right',
    maxWidth: '55%',
  },
  rowChevron: {
    marginLeft: -4,
  },

  /* Pinned CTA */
  pinned: {
    paddingHorizontal: H_PAD,
    paddingTop: Spacing.md,
    borderTopWidth: HAIR,
    borderColor: Colors.divider,
    backgroundColor: Colors.arenaBlack,
  },
});
