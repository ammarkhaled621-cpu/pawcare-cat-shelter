// PawCare – Cat Shelter Shifts (Savonia PD&D prototype)
// All state lives here; screens receive data and callbacks as props.
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEMO_TODAY, cats, initialCancellations, initialShifts, volunteers } from './src/data/mockData';
import { cancelShift, joinShift } from './src/logic/shiftLogic';
import { ScaleContext, colors } from './src/components/ui';
import { isEnabled } from './src/config/featureFlags';
import DashboardScreen from './src/screens/DashboardScreen';
import ShiftDetailsScreen from './src/screens/ShiftDetailsScreen';
import CoordinatorScreen from './src/screens/CoordinatorScreen';

export default function App() {
  const [shifts, setShifts] = useState(initialShifts);
  const [cancellations, setCancellations] = useState(initialCancellations);
  const [volunteerId, setVolunteerId] = useState('v2');
  const [largeText, setLargeText] = useState(false);
  const [tab, setTab] = useState('volunteer'); // 'volunteer' | 'coordinator'
  const [openShiftId, setOpenShiftId] = useState(null); // details screen when set
  const [message, setMessage] = useState(null); // { tone, text, undoShiftId? }

  const volunteer = volunteers.find((v) => v.id === volunteerId);
  const openShift = shifts.find((s) => s.id === openShiftId);

  // Android hardware back button closes the details screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (openShiftId) {
        setOpenShiftId(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [openShiftId]);

  // Hide feedback messages after a few seconds.
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(null), message.undoShiftId ? 8000 : 5000);
    return () => clearTimeout(t);
  }, [message]);

  function handleSelectVolunteer(id) {
    setVolunteerId(id);
    setLargeText(volunteers.find((v) => v.id === id).prefersLargeText);
    setMessage(null);
  }

  function handleJoin(shiftId) {
    const { shifts: next, result } = joinShift(shifts, shiftId, volunteer);
    setShifts(next);
    const shift = shifts.find((s) => s.id === shiftId);
    setMessage(
      result.ok
        ? { tone: 'success', text: `You joined "${shift.title}". Thank you!` }
        : { tone: 'danger', text: result.reason }
    );
  }

  function handleCancel(shiftId) {
    const { shifts: next, result } = cancelShift(shifts, shiftId, volunteer.id);
    if (!result.ok) {
      setMessage({ tone: 'danger', text: result.reason });
      return;
    }
    setShifts(next);
    const now = new Date();
    const at = `${DEMO_TODAY} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry = { id: `x${Date.now()}`, shiftId, volunteerId: volunteer.id, at };
    setCancellations((list) => [entry, ...list]);
    const shift = shifts.find((s) => s.id === shiftId);
    const text = `You left "${shift.title}". The coordinator can see the open place.`;
    // Feature flag undoCancel (Kano K11): without it, the message has no UNDO button.
    setMessage(
      isEnabled('undoCancel')
        ? { tone: 'info', text, undoShiftId: shiftId, undoEntryId: entry.id }
        : { tone: 'info', text }
    );
  }

  // Design decision D9 (FR-17): an accidental cancellation can be undone.
  function handleUndo() {
    const { shifts: next, result } = joinShift(shifts, message.undoShiftId, volunteer);
    if (result.ok) {
      setShifts(next);
      setCancellations((list) => list.filter((c) => c.id !== message.undoEntryId));
      setMessage({ tone: 'success', text: 'Cancellation undone. You are back on the shift.' });
    } else {
      setMessage({ tone: 'danger', text: result.reason });
    }
  }

  const messageColors = {
    success: colors.success,
    danger: colors.danger,
    info: colors.info,
  };

  let screen;
  if (openShift) {
    screen = (
      <ShiftDetailsScreen
        shift={openShift}
        volunteer={volunteer}
        allShifts={shifts}
        onJoin={handleJoin}
        onCancel={handleCancel}
        onBack={() => setOpenShiftId(null)}
      />
    );
  } else if (tab === 'coordinator') {
    screen = (
      <CoordinatorScreen
        shifts={shifts}
        volunteers={volunteers}
        cats={cats}
        cancellations={cancellations}
        onOpen={setOpenShiftId}
      />
    );
  } else {
    screen = (
      <DashboardScreen
        shifts={shifts}
        volunteer={volunteer}
        volunteers={volunteers}
        onSelectVolunteer={handleSelectVolunteer}
        largeText={largeText}
        onToggleLargeText={setLargeText}
        onJoin={handleJoin}
        onCancel={handleCancel}
        onOpen={setOpenShiftId}
      />
    );
  }

  const scale = largeText ? 1.3 : 1;

  return (
    <SafeAreaProvider>
      <ScaleContext.Provider value={scale}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
          <StatusBar style="dark" />
          <View style={{ flex: 1 }}>{screen}</View>

          {message ? (
            <View
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 84,
                backgroundColor: messageColors[message.tone],
                borderRadius: 12,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 16 * scale, flex: 1, fontWeight: '600' }}>{message.text}</Text>
              {message.undoShiftId ? (
                <Pressable
                  onPress={handleUndo}
                  accessibilityRole="button"
                  style={{ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', marginLeft: 8, backgroundColor: '#fff', borderRadius: 8 }}
                >
                  <Text style={{ color: colors.info, fontWeight: '800', fontSize: 16 * scale }}>UNDO</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: '#fff' }}>
            {[
              { key: 'volunteer', label: 'My shifts' },
              { key: 'coordinator', label: 'Coordinator' },
            ].map((t) => {
              const active = tab === t.key && !openShift;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => {
                    setTab(t.key);
                    setOpenShiftId(null);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={{
                    flex: 1,
                    minHeight: 64,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderTopWidth: 4,
                    borderTopColor: active ? colors.primary : 'transparent',
                  }}
                >
                  <Text style={{ fontSize: 17 * scale, fontWeight: active ? '800' : '600', color: active ? colors.primary : colors.muted }}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SafeAreaView>
      </ScaleContext.Provider>
    </SafeAreaProvider>
  );
}
