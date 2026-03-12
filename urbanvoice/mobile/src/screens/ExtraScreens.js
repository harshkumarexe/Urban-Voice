// ═══════════════════════════════════════════════════════════════════════════
// REWARDS SCREEN
// ═══════════════════════════════════════════════════════════════════════════
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW, gs } from '../utils/theme';
import { useRewardsStore, useAuthStore, useNotifStore } from '../store';

export function RewardsScreen() {
  const { rewards, credits, loading, fetch, redeem } = useRewardsStore();
  const { user } = useAuthStore();
  const [pending, setPending]     = useState(null);
  const [redeeming, setRedeeming] = useState(false);
  const [receipt, setReceipt]     = useState(null);

  useEffect(() => { fetch(); }, []);

  const handleRedeem = (r) => {
    if (credits < r.cost) {
      Alert.alert('Not Enough Credits', `You need ${r.cost} credits but have ${credits}.`);
      return;
    }
    setPending(r);
  };

  const confirmRedeem = async () => {
    setRedeeming(true);
    try {
      const res = await redeem(pending.id);
      setPending(null);
      setReceipt({ ...pending, ...res });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally { setRedeeming(false); }
  };

  const progressPct = Math.min(100, (credits / 250) * 100);

  return (
    <SafeAreaView style={[gs.flex1, { backgroundColor: COLORS.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>

        {/* Credits header */}
        <View style={rwStyles.header}>
          <Text style={rwStyles.headerSub}>YOUR CIVIC CREDITS</Text>
          <Text style={rwStyles.creditsNum}>{credits}</Text>
          <Text style={rwStyles.creditsLbl}>Credits Available</Text>
          <View style={rwStyles.progressBar}><View style={[rwStyles.progressFill, { width: `${progressPct}%` }]} /></View>
          <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
            <Text style={rwStyles.progLabel}>0</Text>
            <Text style={rwStyles.progLabel}>Next level: 250</Text>
          </View>
        </View>

        <View style={{ padding: 14 }}>
          {/* Streak card */}
          <View style={rwStyles.streakCard}>
            <Text style={rwStyles.streakNum}>🔥{user?.streakDays || 0}</Text>
            <View>
              <Text style={rwStyles.streakTitle}>Day Streak!</Text>
              <Text style={rwStyles.streakSub}>Report daily for bonus points</Text>
            </View>
          </View>

          <Text style={gs.sectionTitle}>Redeem Credits</Text>
          {loading ? <ActivityIndicator color={COLORS.blue} /> : (
            <View style={rwStyles.grid}>
              {rewards.map(r => (
                <TouchableOpacity
                  key={r.id}
                  style={[gs.card, rwStyles.rewCard]}
                  onPress={() => handleRedeem(r)}
                  disabled={credits < r.cost}
                >
                  <Text style={rwStyles.rewIcon}>{r.icon}</Text>
                  <Text style={rwStyles.rewName}>{r.name}</Text>
                  <View style={rwStyles.rewCostBadge}>
                    <Text style={rwStyles.rewCost}>{r.cost} pts</Text>
                  </View>
                  {credits < r.cost && (
                    <Text style={{ fontSize: 10, color: COLORS.red, fontFamily: FONTS.medium, marginTop: 4 }}>Need more credits</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Redeem Confirm Modal */}
      <Modal visible={!!pending} transparent animationType="slide" onRequestClose={() => setPending(null)}>
        <View style={gs.center} style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' }}>
          <View style={rwStyles.modal}>
            <View style={rwStyles.handle} />
            <Text style={{ fontSize: 52, textAlign:'center', marginBottom: 12 }}>{pending?.icon}</Text>
            <Text style={rwStyles.modalTitle}>Redeem {pending?.name}</Text>
            <Text style={rwStyles.modalSub}>This will deduct <Text style={{ color: COLORS.blue, fontFamily: FONTS.bold }}>{pending?.cost} pts</Text> from your balance.</Text>
            <Text style={rwStyles.modalSub}>Remaining: <Text style={{ fontFamily: FONTS.bold, color: COLORS.ink }}>{credits - (pending?.cost||0)} pts</Text></Text>
            <TouchableOpacity style={[gs.btn, { marginTop: 20 }]} onPress={confirmRedeem} disabled={redeeming}>
              {redeeming ? <ActivityIndicator color="#fff" /> : <Text style={gs.btnText}>Confirm Redemption</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={[gs.btn, gs.btnSec, { marginTop: 10 }]} onPress={() => setPending(null)}>
              <Text style={[gs.btnText, gs.btnSecText]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Receipt Modal */}
      <Modal visible={!!receipt} transparent animationType="fade" onRequestClose={() => setReceipt(null)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', alignItems:'center', padding:24 }}>
          <View style={[gs.card, { width:'100%', alignItems:'center', padding: 32 }]}>
            <Text style={{ fontSize: 56 }}>✅</Text>
            <Text style={rwStyles.modalTitle}>{receipt?.name} Redeemed!</Text>
            <View style={rwStyles.couponBox}>
              <Text style={rwStyles.couponLabel}>COUPON CODE</Text>
              <Text style={rwStyles.couponCode}>{receipt?.couponCode}</Text>
            </View>
            <Text style={{ fontSize: 12, color: COLORS.ink3, marginBottom: 20 }}>Valid until {receipt?.expiresAt ? new Date(receipt.expiresAt).toLocaleDateString() : '30 days'}</Text>
            <TouchableOpacity style={[gs.btn, { width:'100%' }]} onPress={() => setReceipt(null)}>
              <Text style={gs.btnText}>Done ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const rwStyles = StyleSheet.create({
  header: {
    background: COLORS.blue, backgroundColor: COLORS.blue,
    padding: 24, paddingTop: 48, borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    marginBottom: 16,
  },
  headerSub:    { fontSize: 11, fontFamily: FONTS.bold, color:'rgba(255,255,255,0.7)', letterSpacing: 1.5, textTransform:'uppercase', marginBottom: 6 },
  creditsNum:   { fontSize: 62, fontFamily: FONTS.extraBold, color: '#fff', lineHeight: 68 },
  creditsLbl:   { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontFamily: FONTS.medium, marginBottom: 16 },
  progressBar:  { height: 7, backgroundColor:'rgba(255,255,255,0.2)', borderRadius: 4, marginBottom: 6, overflow:'hidden' },
  progressFill: { height: '100%', backgroundColor:'rgba(255,255,255,0.85)', borderRadius: 4 },
  progLabel:    { fontSize: 11, color: 'rgba(255,255,255,0.5)', fontFamily: FONTS.medium },
  streakCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.orange, borderRadius: RADIUS.lg, padding: 18, marginBottom: 16,
  },
  streakNum:    { fontSize: 38, fontFamily: FONTS.extraBold, color: '#fff' },
  streakTitle:  { fontSize: 14, fontFamily: FONTS.bold, color: '#fff' },
  streakSub:    { fontSize: 12, color:'rgba(255,255,255,0.8)', fontFamily: FONTS.medium },
  grid:         { flexDirection:'row', flexWrap:'wrap', gap: 10 },
  rewCard:      { width:'47%', alignItems:'center', padding: 18 },
  rewIcon:      { fontSize: 34, marginBottom: 8 },
  rewName:      { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.ink, marginBottom: 6, textAlign:'center' },
  rewCostBadge: { backgroundColor: COLORS.blueLt, borderRadius: 20, paddingVertical: 4, paddingHorizontal: 10 },
  rewCost:      { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.blue },
  modal: {
    backgroundColor: COLORS.card, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  handle:       { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle:   { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.ink, textAlign: 'center', marginBottom: 8 },
  modalSub:     { fontSize: 14, color: COLORS.ink3, textAlign: 'center', fontFamily: FONTS.medium, lineHeight: 22 },
  couponBox:    { backgroundColor: COLORS.blueLt, borderRadius: RADIUS.md, padding: 16, alignItems: 'center', marginVertical: 16, width: '100%' },
  couponLabel:  { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.blue, letterSpacing: 1.5, marginBottom: 6 },
  couponCode:   { fontSize: 24, fontFamily: FONTS.extraBold, color: COLORS.blue, letterSpacing: 4 },
});

// ═══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS SCREEN
// ═══════════════════════════════════════════════════════════════════════════
export function NotificationsScreen({ navigation }) {
  const { notifications, loading, fetch, markRead, markAll } = useNotifStore();

  useEffect(() => { fetch(); }, []);

  const unread = notifications.filter(n => !n.isRead);
  const read   = notifications.filter(n =>  n.isRead);

  return (
    <SafeAreaView style={[gs.flex1, { backgroundColor: COLORS.bg }]} edges={['top']}>
      <View style={nStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={nStyles.back}>
          <Text style={nStyles.backIc}>←</Text>
        </TouchableOpacity>
        <Text style={nStyles.title}>Notifications</Text>
        <TouchableOpacity onPress={markAll}>
          <Text style={{ fontSize: 13, fontFamily: FONTS.bold, color: COLORS.blue }}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={gs.center}><ActivityIndicator color={COLORS.blue} /></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 32 }}>
          {unread.length > 0 && (
            <>
              <Text style={nStyles.sectionLbl}>Unread ({unread.length})</Text>
              {unread.map(n => <NotifItem key={n._id} n={n} onPress={() => markRead(n._id)} />)}
            </>
          )}
          {read.length > 0 && (
            <>
              <Text style={nStyles.sectionLbl}>Earlier</Text>
              {read.map(n => <NotifItem key={n._id} n={n} onPress={() => {}} dimmed />)}
            </>
          )}
          {notifications.length === 0 && (
            <View style={gs.emptyState}>
              <Text style={gs.emptyIcon}>🔔</Text>
              <Text style={gs.emptyTitle}>All caught up!</Text>
              <Text style={gs.emptyText}>Notifications about your reports and activity will appear here.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function NotifItem({ n, onPress, dimmed }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[nStyles.item, !n.isRead && nStyles.itemUnread, dimmed && { opacity: 0.7 }]}
    >
      <View style={[nStyles.itemIc, { backgroundColor: n.icon === '✅' ? COLORS.greenLt : COLORS.blueLt }]}>
        <Text style={{ fontSize: 18 }}>{n.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={nStyles.itemTitle} numberOfLines={2}
          dangerouslySetInnerHTML={undefined}
        >{n.body}</Text>
        <Text style={nStyles.itemTime}>{new Date(n.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</Text>
      </View>
    </TouchableOpacity>
  );
}

const nStyles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', padding: 14,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back:       { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bg2, alignItems:'center', justifyContent:'center', marginRight: 10 },
  backIc:     { fontSize: 18, color: COLORS.ink },
  title:      { flex: 1, fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink },
  sectionLbl: { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.ink3, letterSpacing: 1, textTransform:'uppercase', marginBottom: 8, marginTop: 4 },
  item: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: 14,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 8, ...SHADOW.sm,
  },
  itemUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.blue, backgroundColor: COLORS.blueLt },
  itemIc:     { width: 40, height: 40, borderRadius: 20, alignItems:'center', justifyContent:'center', flexShrink: 0 },
  itemTitle:  { fontSize: 13, fontFamily: FONTS.semiBold, color: COLORS.ink, lineHeight: 20 },
  itemTime:   { fontSize: 11, color: COLORS.ink3, marginTop: 3, fontFamily: FONTS.medium },
});

// ═══════════════════════════════════════════════════════════════════════════
// SOS SCREEN
// ═══════════════════════════════════════════════════════════════════════════
export function SOSScreen({ navigation }) {
  const [holding, setHolding]   = useState(false);
  const [sent, setSent]         = useState(false);
  const timerRef = React.useRef(null);

  const startHold = () => {
    setHolding(true);
    timerRef.current = setTimeout(() => { setSent(true); setHolding(false); }, 2000);
  };
  const endHold = () => {
    setHolding(false);
    clearTimeout(timerRef.current);
  };

  const contacts = [
    { icon: '🚔', name: 'Police Control Room', num: '100', hours: 'Available 24/7' },
    { icon: '🚒', name: 'Fire Department',      num: '101', hours: 'Available 24/7' },
    { icon: '🚑', name: 'Ambulance Service',    num: '108', hours: 'Available 24/7' },
    { icon: '🏛️', name: 'Municipal Helpline',  num: '1533', hours: '8AM–8PM' },
  ];

  return (
    <SafeAreaView style={[gs.flex1, { backgroundColor: COLORS.bg }]} edges={['top']}>
      <View style={sosStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={sosStyles.back}>
          <Text style={{ fontSize: 18, color: COLORS.ink }}>←</Text>
        </TouchableOpacity>
        <Text style={[sosStyles.title, { color: COLORS.red }]}>🚨 SOS Emergency</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
        <Text style={sosStyles.hint}>Hold the button to instantly send your location to emergency services</Text>

        <TouchableOpacity
          style={[sosStyles.sosBtn, holding && { transform:[{scale:0.96}] }, sent && { backgroundColor: COLORS.green }]}
          onPressIn={startHold}
          onPressOut={endHold}
          activeOpacity={1}
        >
          <Text style={sosStyles.sosBtnText}>{sent ? '✓ SENT' : 'SOS'}</Text>
          <Text style={sosStyles.sosBtnSub}>{sent ? 'Alert Sent!' : holding ? 'Sending…' : 'Hold to Alert'}</Text>
        </TouchableOpacity>

        <View style={sosStyles.locBox}>
          <Text style={{ fontSize: 22 }}>📍</Text>
          <View>
            <Text style={sosStyles.locLabel}>YOUR LOCATION READY</Text>
            <Text style={sosStyles.locName}>Sector 62, Noida</Text>
          </View>
        </View>

        <Text style={[gs.sectionTitle, { alignSelf:'flex-start' }]}>Emergency Contacts</Text>
        {contacts.map(c => (
          <View key={c.num} style={sosStyles.contact}>
            <Text style={{ fontSize: 28 }}>{c.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={sosStyles.cName}>{c.name}</Text>
              <Text style={sosStyles.cHours}>{c.num} · {c.hours}</Text>
            </View>
            <TouchableOpacity style={sosStyles.callBtn} onPress={() => Linking.openURL(`tel:${c.num}`)}>
              <Text style={sosStyles.callBtnText}>Call</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const sosStyles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', padding: 14,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back:       { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bg2, alignItems:'center', justifyContent:'center', marginRight: 10 },
  title:      { flex: 1, fontFamily: FONTS.bold, fontSize: 18 },
  hint:       { fontSize: 13, color: COLORS.ink3, textAlign: 'center', lineHeight: 20, marginBottom: 8, fontFamily: FONTS.medium },
  sosBtn: {
    width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.red,
    alignItems: 'center', justifyContent: 'center', marginVertical: 20,
    ...SHADOW.md,
  },
  sosBtnText: { fontSize: 32, fontFamily: FONTS.extraBold, color: '#fff' },
  sosBtnSub:  { fontSize: 12, color:'rgba(255,255,255,0.8)', fontFamily: FONTS.medium, marginTop: 4 },
  locBox: {
    flexDirection: 'row', gap: 12, alignItems: 'center',
    backgroundColor: COLORS.redLt, borderRadius: RADIUS.md, padding: 14,
    marginBottom: 20, width: '100%',
  },
  locLabel: { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.red, letterSpacing: 1 },
  locName:  { fontSize: 13, color: COLORS.ink3, fontFamily: FONTS.medium },
  contact: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 10, width: '100%', ...SHADOW.sm,
  },
  cName:      { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink },
  cHours:     { fontSize: 12, color: COLORS.ink3, marginTop: 2, fontFamily: FONTS.medium },
  callBtn:    { backgroundColor: COLORS.green, borderRadius: 22, paddingVertical: 8, paddingHorizontal: 16 },
  callBtnText:{ fontSize: 12, fontFamily: FONTS.bold, color: '#fff' },
});

export default { RewardsScreen, NotificationsScreen, SOSScreen };
