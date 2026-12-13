// "Viewing as" switcher. In a real product this would be the logged-in
// user; in the prototype it lets evaluators try all five personas.
import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { PERSONA_IDS } from '../data/mockData';
import { Button, Card, T, colors, useScale } from './ui';

export default function PersonaSwitcher({ volunteers, current, onSelect, largeText, onToggleLargeText }) {
  const [open, setOpen] = useState(false);
  const scale = useScale();
  const personas = PERSONA_IDS.map((id) => volunteers.find((v) => v.id === id));

  return (
    <Card style={{ backgroundColor: '#ECF5F5', borderColor: '#BFDCDC' }}>
      <T variant="small" style={{ color: colors.muted }}>Viewing as</T>
      <T variant="h3">
        {current.name} · {current.persona}
      </T>
      {/* The whole row is the touch target (min 48 px), not only the small switch. */}
      <Pressable
        onPress={() => onToggleLargeText(!largeText)}
        accessibilityRole="switch"
        accessibilityLabel="Large text"
        accessibilityState={{ checked: largeText }}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, minHeight: 48 }}
      >
        <T style={{ flex: 1 }}>Large text</T>
        {/* Visual indicator only: taps go to the 48 px row above, not to the small switch. */}
        <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Switch value={largeText} style={{ transform: [{ scale: Math.min(scale, 1.2) }] }} />
        </View>
      </Pressable>
      <View style={{ marginTop: 10 }}>
        <Button
          label={open ? 'Close' : 'Change person'}
          kind="secondary"
          small
          onPress={() => setOpen(!open)}
        />
      </View>
      {open
        ? personas.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => {
                onSelect(p.id);
                setOpen(false);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: p.id === current.id }}
              style={{
                padding: 12,
                marginTop: 8,
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: p.id === current.id ? colors.primary : colors.border,
                backgroundColor: '#fff',
              }}
            >
              <T variant="h3">{p.name}</T>
              <T variant="small" style={{ color: colors.muted }}>
                {p.persona} – {p.note}
              </T>
            </Pressable>
          ))
        : null}
    </Card>
  );
}
