// Screen 3 – Coordinator Dashboard
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Badge, CapacityBar, Card, Chip, Notice, Section, T, colors, coverageStyle } from '../components/ui';
import {
  cancellationStatus,
  coordinatorStats,
  coverage,
  formatDate,
  isUrgent,
  placesLeft,
  sortShifts,
} from '../logic/shiftLogic';

function Stat({ label, value, tone }) {
  return (
    <View
      style={{ width: '50%', padding: 4 }}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Card style={{ marginBottom: 0, minHeight: 86 }}>
        <T variant="title" style={{ color: tone || colors.primary }}>
          {value}
        </T>
        <T variant="small" style={{ color: colors.muted }}>{label}</T>
      </Card>
    </View>
  );
}

export default function CoordinatorScreen({ shifts, volunteers, cats, cancellations, onOpen }) {
  const [onlyGaps, setOnlyGaps] = useState(false);
  const stats = coordinatorStats(shifts, volunteers, cats);
  const sorted = sortShifts(shifts);
  const visible = onlyGaps ? sorted.filter((s) => placesLeft(s) > 0) : sorted;
  const name = (id) => volunteers.find((v) => v.id === id)?.name ?? id;

  const days = [...new Set(visible.map((s) => s.date))];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }}>
      <T variant="title">Coordinator dashboard</T>
      <T style={{ color: colors.muted, marginBottom: 12 }}>Week 51 · 14–20 Dec 2026</T>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        <Stat label="Total volunteers" value={stats.totalVolunteers} />
        <Stat label="Total cats" value={stats.totalCats} />
        <Stat label="Shifts with open places" value={`${stats.shiftsWithOpenPlaces} / ${stats.totalShifts}`} tone={colors.warning} />
        <Stat label="Empty shifts" value={stats.emptyShifts} tone={stats.emptyShifts ? colors.danger : colors.success} />
        <Stat label="Volunteers assigned this week" value={stats.assignedVolunteers} />
        <Stat label="Places filled (coverage)" value={`${stats.coveragePercent}%`} />
      </View>

      {stats.urgentShifts > 0 ? (
        <View style={{ marginTop: 12 }}>
          <Notice tone="danger" title={`Action needed: ${stats.urgentShifts} empty shift(s) in the next 2 days`}>
            <T>
              {sorted
                .filter((s) => isUrgent(s))
                .map((s) => `${s.title} – ${formatDate(s.date)} ${s.start}`)
                .join('\n')}
            </T>
          </Notice>
        </View>
      ) : null}

      <Section title={`Cancellations (${cancellations.length})`}>
        {cancellations.length === 0 ? <Notice tone="success">No cancellations this week.</Notice> : null}
        {cancellations.map((c) => {
          const shift = shifts.find((s) => s.id === c.shiftId);
          const status = cancellationStatus(c, shifts);
          return (
            <Card key={c.id}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Badge label={status.toUpperCase()} tone={status === 'Replaced' ? 'success' : 'danger'} />
              </View>
              <T variant="h3">{name(c.volunteerId)} cancelled</T>
              <T style={{ color: colors.muted }}>
                {shift.title} · {formatDate(shift.date)} {shift.start} · cancelled {c.at}
              </T>
            </Card>
          );
        })}
      </Section>

      <Section title="Shift coverage">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Chip label="All shifts" selected={!onlyGaps} onPress={() => setOnlyGaps(false)} />
          <Chip label="Only shifts needing people" selected={onlyGaps} onPress={() => setOnlyGaps(true)} />
        </View>
        {days.map((day) => (
          <View key={day} style={{ marginBottom: 8 }}>
            <T variant="h3" style={{ marginVertical: 6 }}>{formatDate(day)}</T>
            {visible
              .filter((s) => s.date === day)
              .map((s) => {
                const cov = coverageStyle[coverage(s)];
                return (
                  <Pressable key={s.id} onPress={() => onOpen(s.id)} accessibilityRole="button">
                    <Card style={{ borderLeftWidth: 6, borderLeftColor: cov.color }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        <Badge label={cov.label} tone={cov.tone} />
                        {isUrgent(s) ? <Badge label="URGENT" tone="danger" /> : null}
                        {s.involvesMedication ? <Badge label="Medication" tone="warning" /> : null}
                      </View>
                      <T variant="h3">
                        {s.start}–{s.end} {s.title}
                      </T>
                      <CapacityBar shift={s} />
                      <T variant="small" style={{ color: colors.muted, marginTop: 4 }}>
                        Assigned: {s.assigned.length ? s.assigned.map(name).join(', ') : '—'}
                      </T>
                    </Card>
                  </Pressable>
                );
              })}
          </View>
        ))}
      </Section>
    </ScrollView>
  );
}
