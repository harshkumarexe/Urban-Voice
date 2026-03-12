import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW, gs } from '../utils/theme';
import { useAuthStore } from '../store';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone]         = useState('');
  const [otp, setOtp]             = useState('');
  const [step, setStep]           = useState(1); // 1=phone, 2=otp
  const [devOtp, setDevOtp]       = useState('');
  const otpRef = useRef(null);

  const { sendOTP, verifyOTP, loading } = useAuthStore();

  const handleSendOTP = async () => {
    if (phone.replace(/\s/g,'').length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit phone number');
      return;
    }
    try {
      const formatted = phone.startsWith('+') ? phone : `+91${phone.replace(/\s/g,'')}`;
      const res = await sendOTP(formatted);
      setStep(2);
      if (res.devOtp) setDevOtp(res.devOtp); // Show OTP hint in dev mode
      setTimeout(() => otpRef.current?.focus(), 300);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 6) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit OTP');
      return;
    }
    try {
      const formatted = phone.startsWith('+') ? phone : `+91${phone.replace(/\s/g,'')}`;
      await verifyOTP(formatted, otp, null);
      // Navigation is handled by the navigator watching auth state
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={gs.flex1}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.emoji}>🏙️</Text>
            <Text style={styles.title}>Urban{'\n'}Voice</Text>
            <Text style={styles.subtitle}>Your Voice for a Better City</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {step === 1 ? (
              <>
                <Text style={styles.cardTitle}>Enter Phone Number</Text>
                <Text style={styles.cardSub}>We'll send you a verification code</Text>

                <Text style={gs.label}>PHONE NUMBER</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.countryCode}>
                    <Text style={styles.ccText}>🇮🇳 +91</Text>
                  </View>
                  <TextInput
                    style={[styles.phoneInput]}
                    placeholder="00000 00000"
                    placeholderTextColor={COLORS.ink3}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    maxLength={15}
                    onSubmitEditing={handleSendOTP}
                  />
                </View>

                <TouchableOpacity
                  style={[gs.btn, { marginTop: 20 }, loading && { opacity: 0.7 }]}
                  onPress={handleSendOTP}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={gs.btnText}>Send OTP →</Text>
                  }
                </TouchableOpacity>

                <View style={styles.divRow}>
                  <View style={styles.divLine} />
                  <Text style={styles.divText}>or</Text>
                  <View style={styles.divLine} />
                </View>

                <TouchableOpacity style={[gs.btn, gs.btnSec]}>
                  <Text style={[gs.btnText, gs.btnSecText]}>🔵  Continue with Google</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={styles.backRow} onPress={() => { setStep(1); setOtp(''); }}>
                  <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>

                <Text style={styles.cardTitle}>Enter OTP</Text>
                <Text style={styles.cardSub}>
                  Sent to <Text style={{ color: COLORS.blue, fontFamily: FONTS.bold }}>{phone}</Text>
                </Text>
                {devOtp ? (
                  <View style={styles.devHint}>
                    <Text style={styles.devHintText}>🔑 Dev OTP: {devOtp}</Text>
                  </View>
                ) : null}

                <TextInput
                  ref={otpRef}
                  style={[gs.input, styles.otpInput]}
                  placeholder="• • • • • •"
                  placeholderTextColor={COLORS.ink3}
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={(v) => { setOtp(v); if (v.length === 6) handleVerifyOTP(); }}
                  maxLength={6}
                />

                <TouchableOpacity
                  style={[gs.btn, { marginTop: 16 }, loading && { opacity: 0.7 }]}
                  onPress={handleVerifyOTP}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={gs.btnText}>Verify & Continue ✓</Text>
                  }
                </TouchableOpacity>

                <TouchableOpacity style={styles.resendRow} onPress={handleSendOTP}>
                  <Text style={styles.resendText}>Didn't receive it? <Text style={{ color: COLORS.blue }}>Resend OTP</Text></Text>
                </TouchableOpacity>
              </>
            )}

            <Text style={styles.terms}>
              By continuing you agree to our{' '}
              <Text style={{ color: COLORS.blue }}>Terms of Service</Text> &{' '}
              <Text style={{ color: COLORS.blue }}>Privacy Policy</Text>
            </Text>
          </View>

          {/* Stats bar */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>12K+</Text>
              <Text style={styles.statLbl}>Issues Resolved</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>84K</Text>
              <Text style={styles.statLbl}>Citizens</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>47</Text>
              <Text style={styles.statLbl}>Cities</Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#0D1F5C' },
  scroll:     { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 32 },
  header:     { alignItems: 'center', paddingTop: 48, paddingBottom: 32 },
  emoji:      { fontSize: 52, marginBottom: 12 },
  title: {
    fontFamily: FONTS.extraBold, fontSize: 44, color: '#fff',
    letterSpacing: -2, textAlign: 'center', lineHeight: 48,
  },
  subtitle:   { fontSize: 14, color: 'rgba(255,255,255,0.65)', marginTop: 8, fontFamily: FONTS.medium },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.xl,
    padding: 24, ...SHADOW.md, marginBottom: 24,
  },
  cardTitle:  { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.ink, marginBottom: 6 },
  cardSub:    { fontSize: 14, color: COLORS.ink3, marginBottom: 20, fontFamily: FONTS.medium },
  phoneRow:   { flexDirection: 'row', gap: 10, marginBottom: 4 },
  countryCode: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md,
    padding: 14, borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  ccText:     { fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.ink },
  phoneInput: {
    flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 14,
    fontSize: 18, color: COLORS.ink, borderWidth: 1.5, borderColor: COLORS.border,
    fontFamily: FONTS.bold, letterSpacing: 2,
  },
  divRow:     { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  divLine:    { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText:    { marginHorizontal: 12, fontSize: 12, color: COLORS.ink3, fontFamily: FONTS.semiBold },
  otpInput: {
    fontSize: 28, textAlign: 'center', letterSpacing: 14, fontFamily: FONTS.bold,
    marginTop: 8, marginBottom: 4,
  },
  resendRow:  { alignItems: 'center', marginTop: 16 },
  resendText: { fontSize: 13, color: COLORS.ink3, fontFamily: FONTS.medium },
  backRow:    { marginBottom: 16 },
  backText:   { fontSize: 14, color: COLORS.blue, fontFamily: FONTS.semiBold },
  devHint: {
    backgroundColor: COLORS.yellowLt, borderRadius: RADIUS.sm,
    padding: 10, marginBottom: 12, alignItems: 'center',
  },
  devHintText: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.yellow },
  terms:      { fontSize: 11, color: COLORS.ink3, textAlign: 'center', marginTop: 20, lineHeight: 16 },
  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.lg, padding: 16, alignItems: 'center',
  },
  stat:       { flex: 1, alignItems: 'center' },
  statNum:    { fontSize: 20, fontFamily: FONTS.extraBold, color: '#fff' },
  statLbl:    { fontSize: 10, color: 'rgba(255,255,255,0.55)', marginTop: 2, fontFamily: FONTS.medium },
  statDiv:    { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.2)' },
});
