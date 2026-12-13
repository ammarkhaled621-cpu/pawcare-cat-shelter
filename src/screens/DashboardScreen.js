// Screen 1 – Volunteer Dashboard
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import PersonaSwitcher from '../components/PersonaSwitcher';
import ShiftCard from '../components/ShiftCard';
import { Chip, Notice, Section, T, colors } from '../components/ui';
import { canJoin, formatDate, isUrgent, myShifts, sortShifts } from '../logic/shiftLogic';
import { DEMO_TODAY } from '../data/mockData';
import { isEnabled } from '../config/featureFlags';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'morning', label: 'Morning' },
  { key: 'evening', label: 'Evening' },
  { key: 'other', label: 'Vet / adoption / foster' },
];

export default function DashboardScreen({
  shifts,
  volunteer,
  volunteers,
  onSelectVolunteer,
  largeText,
  onToggleLargeText,
  onJoin,
  onCancel,
  onOpen,
}) {
  const [filter, setFilter] = useState('all');
  const [onlyEligible, setOnlyEligible] = useState(false);

  const sorted = sortShifts(shifts);
  const mine = myShifts(sorted, volunteer.id);
  const available = sorted.filter((s) => {
    if (s.assigned.includes(volunteer.id)) return false;
    if (filter === 'morning' && s.type !== 'morning') return false;
    if (filter === 'evening' && s.type !== 'evening') return false;
    if (filter === 'other' && (s.type === 'morning' || s.type === 'evening')) return false;
    if (onlyEligible && !canJoin(s, volunteer, shifts).ok) return false;
    return true;
  });
  const urgent = sorted.filter((s) => isUrgent(s));

  const cardProps = { volunteer, allShifts: shifts, onJoin, onCancel, onOpen };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }}>
      <T variant="title">Hello, {volunteer.name.split(' ')[0]}!</T>
      <T style={{ color: colors.muted, marginBottom: 12 }}>
        PawCare shift week · today is {formatDate(DEMO_TODAY)}
      </T>

      <PersonaSwitcher
        volunteers={volunteers}
        current={volunteer}
        onSelect={onSelectVolunteer}
        largeText={largeText}
        onToggleLargeText={onToggleLargeText}
      />

      {urgent.length > 0 ? (
        <Notice tone="danger" title={`${urgent.length} shift${urgent.length > 1 ? 's' : ''} in the next 2 days ha${urgent.length > 1 ? 've' : 's'} nobody yet`}>
          <T>{urgent.map((s) => `${s.title} (${formatDate(s.date)} ${s.start})`).join('\n')}</T>
        </Notice>
      ) : null}

      <Section title={`My shifts (${mine.length})`}>
        {mine.length === 0 ? (
          <Notice tone="info">You have no shifts this week. Pick one below.</Notice>
        ) : (
          mine.map((s) => <ShiftCard key={s.id} shift={s} {...cardProps} />)
        )}
      </Section>

      <Section title="Available shifts">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
          {/* Feature flag onlyEligibleFilter (Kano K12). */}
          {isEnabled('onlyEligibleFilter') ? (
            <Chip
              label="Only shifts I can join"
              selected={onlyEligible}
              onPress={() => setOnlyEligible(!onlyEligible)}
            />
          ) : null}
        </View>
        {available.length === 0 ? <Notice tone="info">No shifts match this filter.</Notice> : null}
        {available.map((s) => (
          <ShiftCard key={s.id} shift={s} {...cardProps} />
        ))}
      </Section>
    </ScrollView>
  );
}
