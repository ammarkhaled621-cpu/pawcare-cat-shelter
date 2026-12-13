// Small shared UI building blocks: theme, text scaling and basic controls.
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const colors = {
  bg: '#F6F4EF',
  card: '#FFFFFF',
  text: '#1C1917',
  muted: '#57534E',
  border: '#E7E5E4',
  primary: '#0F5F63',
  primaryText: '#FFFFFF',
  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  warning: '#92400E',
  warningBg: '#FFFBEB',
  success: '#166534',
  successBg: '#F0FDF4',
  info: '#1E40AF',
  infoBg: '#EFF6FF',
  disabled: '#D6D3D1',
};

// Large-text mode (retired volunteer persona) multiplies every font size.
export const ScaleContext = createContext(1);
export const useScale = () => useContext(ScaleContext);

const sizes = { title: 26, h2: 20, h3: 17, body: 16, small: 14 };

export function T({ variant = 'body', style, children, ...rest }) {
  const scale = useScale();
  const size = sizes[variant] * scale;
  const weight = variant === 'title' || variant === 'h2' ? '700' : variant === 'h3' ? '600' : '400';
  return (
    <Text
      style={[{ fontSize: size, lineHeight: size * 1.35, fontWeight: weight, color: colors.text }, style]}
      accessibilityRole={variant === 'title' || variant === 'h2' ? 'header' : undefined}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function Button({ label, onPress, kind = 'primary', disabled, accessibilityHint, testID, small }) {
  const scale = useScale();
  const palette = {
    primary: { bg: colors.primary, fg: colors.primaryText, border: colors.primary },
    danger: { bg: colors.card, fg: colors.danger, border: colors.danger },
    secondary: { bg: colors.card, fg: colors.primary, border: colors.primary },
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: (small ? 44 : 48) * Math.min(scale, 1.2),
          backgroundColor: disabled ? colors.disabled : palette.bg,
          borderColor: disabled ? colors.disabled : palette.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={{ color: disabled ? colors.muted : palette.fg, fontWeight: '700', fontSize: 16 * scale }}>
        {label}
      </Text>
    </Pressable>
  );
}

const badgeTones = {
  neutral: { bg: '#F5F5F4', fg: colors.muted },
  danger: { bg: colors.dangerBg, fg: colors.danger },
  warning: { bg: colors.warningBg, fg: colors.warning },
  success: { bg: colors.successBg, fg: colors.success },
  info: { bg: colors.infoBg, fg: colors.info },
};

export function Badge({ label, tone = 'neutral' }) {
  const scale = useScale();
  const t = badgeTones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={{ color: t.fg, fontSize: 13 * scale, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

// Text + colour so that coverage is never shown by colour alone.
export const coverageStyle = {
  empty: { tone: 'danger', label: 'EMPTY', color: colors.danger },
  partial: { tone: 'warning', label: 'NEEDS PEOPLE', color: '#D97706' },
  full: { tone: 'success', label: 'FULL', color: colors.success },
};

export function CapacityBar({ shift }) {
  const filled = shift.assigned.length;
  const left = shift.capacity - filled;
  const state = filled === 0 ? 'empty' : left > 0 ? 'partial' : 'full';
  return (
    <View accessible accessibilityLabel={`${filled} of ${shift.capacity} places filled, ${left} left`}>
      <View style={styles.barTrack}>
        <View
          style={{
            width: `${Math.max(filled / shift.capacity, 0.04) * 100}%`,
            height: '100%',
            borderRadius: 6,
            backgroundColor: coverageStyle[state].color,
          }}
        />
      </View>
      <T variant="small" style={{ color: colors.muted, marginTop: 4 }}>
        {filled} of {shift.capacity} places filled · {left === 0 ? 'no places left' : `${left} left`}
      </T>
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Section({ title, children, right }) {
  return (
    <View style={{ marginTop: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <T variant="h2" style={{ flexShrink: 1 }}>{title}</T>
        {right}
      </View>
      {children}
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  const scale = useScale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      <Text style={{ fontSize: 15 * scale, fontWeight: '600', color: selected ? '#fff' : colors.text }}>{label}</Text>
    </Pressable>
  );
}

export function Notice({ tone = 'info', title, children }) {
  const t = badgeTones[tone];
  return (
    <View style={[styles.notice, { backgroundColor: t.bg, borderLeftColor: t.fg }]}>
      {title ? <T variant="h3" style={{ color: t.fg, marginBottom: 2 }}>{title}</T> : null}
      {typeof children === 'string' ? <T style={{ color: colors.text }}>{children}</T> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 6, marginBottom: 6 },
  barTrack: { height: 10, backgroundColor: '#E7E5E4', borderRadius: 6, overflow: 'hidden' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chip: {
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: 8,
    marginBottom: 8,
  },
  notice: { borderLeftWidth: 5, borderRadius: 8, padding: 12, marginBottom: 12 },
});
