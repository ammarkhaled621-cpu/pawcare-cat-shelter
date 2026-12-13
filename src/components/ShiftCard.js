import { Pressable, View } from 'react-native';
import { SKILLS } from '../data/mockData';
import { canJoin, coverage, formatDate, isUrgent } from '../logic/shiftLogic';
import { Badge, Button, CapacityBar, Card, T, colors, coverageStyle } from './ui';

const TYPE_LABEL = {
  morning: 'Morning',
  evening: 'Evening',
  vet: 'Vet trip',
  adoption: 'Adoption',
  foster: 'Fostering',
};

export default function ShiftCard({ shift, volunteer, allShifts, onJoin, onCancel, onOpen }) {
  const mine = shift.assigned.includes(volunteer.id);
  const check = canJoin(shift, volunteer, allShifts);
  const cov = coverageStyle[coverage(shift)];

  return (
    <Card style={isUrgent(shift) ? { borderColor: colors.danger, borderWidth: 2 } : null}>
      <Pressable
        onPress={() => onOpen(shift.id)}
        accessibilityRole="button"
        accessibilityLabel={`${shift.title}, ${formatDate(shift.date)} ${shift.start} to ${shift.end}. Open details`}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Badge label={TYPE_LABEL[shift.type]} tone="info" />
          <Badge label={cov.label} tone={cov.tone} />
          {isUrgent(shift) ? <Badge label="URGENT" tone="danger" /> : null}
          {shift.involvesMedication ? <Badge label="Medication" tone="warning" /> : null}
        </View>
        <T variant="h3">{shift.title}</T>
        <T style={{ color: colors.muted, marginBottom: 8 }}>
          {formatDate(shift.date)} · {shift.start}–{shift.end}
        </T>
        <CapacityBar shift={shift} />
        <T variant="small" style={{ color: colors.muted, marginTop: 6 }}>
          Needs: {shift.requiredSkills.map((s) => SKILLS[s]).join(', ')}
        </T>
      </Pressable>

      <View style={{ marginTop: 12 }}>
        {mine ? (
          <>
            <T variant="small" style={{ color: colors.success, fontWeight: '700', marginBottom: 6 }}>
              ✓ You are on this shift
            </T>
            <Button label="Cancel my place" kind="danger" onPress={() => onCancel(shift.id)} />
          </>
        ) : check.ok ? (
          <Button label="Join shift" onPress={() => onJoin(shift.id)} />
        ) : (
          <>
            <Button label={check.code === 'FULL' ? 'Shift full' : 'Cannot join'} disabled />
            <T variant="small" style={{ color: colors.danger, marginTop: 6 }}>{check.reason}</T>
          </>
        )}
        <View style={{ marginTop: 8 }}>
          <Button label="View details" kind="secondary" small onPress={() => onOpen(shift.id)} />
        </View>
      </View>
    </Card>
  );
}
