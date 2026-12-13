// Screen 2 – Shift Details
import { Linking, Platform, ScrollView, View } from 'react-native';
import { SKILLS, cats, clinics, volunteers } from '../data/mockData';
import { canJoin, coverage, formatDate, mapsUrl, telUrl } from '../logic/shiftLogic';
import { Badge, Button, CapacityBar, Card, Notice, Section, T, colors, coverageStyle } from '../components/ui';

function CatProfile({ cat, volunteerTrained, shiftHasMedication }) {
  return (
    <Card>
      <T variant="h3">
        🐱 {cat.name}
      </T>
      <T variant="small" style={{ color: colors.muted, marginBottom: 8 }}>
        {[cat.sex, cat.age, cat.look, cat.room].filter(Boolean).join(' · ')}
      </T>
      {cat.warnings.map((w) => (
        <Notice key={w} tone="danger" title="Warning">
          {w}
        </Notice>
      ))}
      {cat.care.map((c) => (
        <T key={c} style={{ marginBottom: 4 }}>
          • {c}
        </T>
      ))}
      {cat.medication ? (
        <Notice
          tone={!shiftHasMedication ? 'info' : volunteerTrained ? 'warning' : 'danger'}
          title={`Medication: ${cat.medication.name}`}
        >
          <T>
            {cat.medication.dose} at {cat.medication.time}.
          </T>
          <T style={{ fontWeight: '700', marginTop: 4 }}>
            {!shiftHasMedication
              ? 'Not given on this shift. Only medication-trained volunteers give it on the medication shifts.'
              : volunteerTrained
                ? 'You are trained to give this medication. Record it in the medication log.'
                : 'Only medication-trained volunteers may give this. Do not give it yourself.'}
          </T>
        </Notice>
      ) : null}
    </Card>
  );
}

export default function ShiftDetailsScreen({ shift, volunteer, allShifts, onJoin, onCancel, onBack }) {
  const mine = shift.assigned.includes(volunteer.id);
  const check = canJoin(shift, volunteer, allShifts);
  const trained = volunteer.skills.includes('medication');
  const shiftCats = shift.catIds.map((id) => cats.find((c) => c.id === id));
  const clinic = shift.vetTrip ? clinics[shift.vetTrip.clinicId] : null;
  const team = shift.assigned.map((id) => volunteers.find((v) => v.id === id));
  const cov = coverageStyle[coverage(shift)];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }}>
      <View style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
        <Button label="‹ Back to shifts" kind="secondary" small onPress={onBack} />
      </View>

      <T variant="title">{shift.title}</T>
      <T style={{ color: colors.muted }}>
        {formatDate(shift.date)} · {shift.start}–{shift.end}
      </T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
        <Badge label={cov.label} tone={cov.tone} />
        {shift.involvesMedication ? <Badge label="Includes medication" tone="warning" /> : null}
      </View>

      <Card style={{ marginTop: 8 }}>
        <CapacityBar shift={shift} />
        <T variant="small" style={{ color: colors.muted, marginTop: 8 }}>
          Team: {team.length ? team.map((v) => v.name).join(', ') : 'nobody yet'}
        </T>
        <View style={{ marginTop: 12 }}>
          {mine ? (
            <Button label="Cancel my place" kind="danger" onPress={() => onCancel(shift.id)} />
          ) : (
            <Button label={check.ok ? 'Join shift' : 'Cannot join'} disabled={!check.ok} onPress={() => onJoin(shift.id)} />
          )}
        </View>
      </Card>

      <Section title="Can I do this shift?">
        {mine ? (
          <Notice tone="success" title="You are on this shift">See the cat information and instructions below.</Notice>
        ) : check.ok ? (
          <Notice tone="success" title="Yes, you can join">You have the training this shift needs.</Notice>
        ) : (
          <Notice tone="danger" title="Not available for you">{check.reason}</Notice>
        )}
        <Card>
          <T variant="h3" style={{ marginBottom: 6 }}>Required skills</T>
          {shift.requiredSkills.map((s) => {
            const has = volunteer.skills.includes(s);
            return (
              <T key={s} style={{ color: has ? colors.success : colors.danger, marginBottom: 2 }}>
                {has ? '✓' : '✗'} {SKILLS[s]} {has ? '' : '(training needed)'}
              </T>
            );
          })}
        </Card>
        <Card>
          <T variant="h3" style={{ marginBottom: 6 }}>Training restrictions</T>
          {shift.involvesMedication ? (
            <T>
              This shift includes giving medication. Only volunteers with completed medication training can join.
              New volunteers can do feeding and cleaning shifts while they wait for training.
            </T>
          ) : (
            <T>No medication is given on this shift. Follow the cat warnings below.</T>
          )}
        </Card>
      </Section>

      {shift.vetTrip ? (
        <Section title="Veterinary trip">
          <Card style={{ borderColor: colors.info, borderWidth: 2 }}>
            <T variant="h3">{clinic.name}</T>
            <T style={{ marginTop: 4 }} selectable>
              📍 {clinic.address}
            </T>
            <T selectable>📞 {clinic.phone}</T>
            <T variant="small" style={{ color: colors.muted }}>Opening hours: {clinic.hours}</T>
            <T variant="small" style={{ color: colors.muted, marginBottom: 8 }}>Parking: {clinic.parking}</T>
            <T>
              <T style={{ fontWeight: '700' }}>Appointment:</T> {shift.vetTrip.appointment}
            </T>
            <T>
              <T style={{ fontWeight: '700' }}>Reason:</T> {shift.vetTrip.purpose}
            </T>
            <T>
              <T style={{ fontWeight: '700' }}>Pick-up:</T> {shift.vetTrip.pickUp}
            </T>
            <T style={{ fontWeight: '700', marginTop: 6 }}>Bring:</T>
            {shift.vetTrip.bring.map((b) => (
              <T key={b}>• {b}</T>
            ))}
            <View style={{ flexDirection: 'row', marginTop: 12, gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button label="Open in maps" onPress={() => Linking.openURL(mapsUrl(clinic.address, Platform.OS))} />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Call clinic"
                  kind="secondary"
                  onPress={() => Linking.openURL(telUrl(clinic.phone))}
                />
              </View>
            </View>
          </Card>
        </Section>
      ) : null}

      <Section title={`Cats on this shift (${shiftCats.length})`}>
        {shiftCats.map((cat) => (
          <CatProfile key={cat.id} cat={cat} volunteerTrained={trained} shiftHasMedication={shift.involvesMedication} />
        ))}
      </Section>
    </ScrollView>
  );
}
