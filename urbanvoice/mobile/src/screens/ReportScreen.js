import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { COLORS, FONTS, RADIUS, SHADOW, gs } from '../utils/theme';
import { ReportsAPI } from '../services/api';
import { useAuthStore, useFeedStore } from '../store';

const CATEGORIES = [
  { id: 'Pothole', icon: '🕳️', label: 'Pothole' },
  { id: 'Garbage', icon: '🗑️', label: 'Garbage' },
  { id: 'Streetlight', icon: '💡', label: 'Streetlight' },
  { id: 'Drainage', icon: '🚿', label: 'Drainage' },
  { id: 'Water', icon: '💧', label: 'Water' },
  { id: 'Traffic', icon: '🚦', label: 'Traffic' },
  { id: 'Safety', icon: '🛡️', label: 'Safety' },
  { id: 'Park', icon: '🌳', label: 'Park' },
];

const PRIORITIES = [
  { id: 'Low', label: '🟢 Low', activeColor: COLORS.green, activeBg: COLORS.greenLt },
  { id: 'Medium', label: '🟡 Medium', activeColor: COLORS.yellow, activeBg: COLORS.yellowLt },
  { id: 'High', label: '🔴 High', activeColor: COLORS.red, activeBg: COLORS.redLt },
];

export default function ReportScreen({ navigation }) {
  const { user } = useAuthStore();
  const { addPost } = useFeedStore();

  const [images, setImages]         = useState([]);
  const [category, setCategory]     = useState('Pothole');
  const [priority, setPriority]     = useState('Medium');
  const [description, setDescription] = useState('');
  const [location, setLocation]     = useState(user?.location?.name || '');
  const [coords, setCoords]         = useState({ lat: 28.6139, lng: 77.2090 });
  const [loading, setLoading]       = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [submitted, setSubmitted]   = useState(null);

  // Auto-detect location on mount
  useEffect(() => {
    if (!user?.location?.name) detectLocation();
    else setLocation(user.location.name);
  }, []);

  const detectLocation = () => {
    setGeoLoading(true);
    Geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setLocation(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
        setGeoLoading(false);
      },
      () => {
        setLocation(user?.location?.name || 'Location not detected');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const pickImage = () => {
    Alert.alert('Add Photo', 'Choose an option', [
      { text: 'Camera',  onPress: () => launchCamera({ mediaType: 'photo', quality: 0.8 }, addImage) },
      { text: 'Gallery', onPress: () => launchImageLibrary({ mediaType: 'photo', selectionLimit: 3 }, res => {
        if (res.assets) res.assets.forEach(img => addImage({ assets: [img] }));
      })},
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const addImage = (res) => {
    if (res?.assets?.[0]) {
      setImages(prev => [...prev, res.assets[0]].slice(0, 5));
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Required', 'Please describe the issue');
      return;
    }
    setLoading(true);
    try {
      const res = await ReportsAPI.create({
        category, priority,
        description: description.trim(),
        locationName: location,
        lat: coords.lat,
        lng: coords.lng,
        images,
      });
      addPost(res.report);
      setSubmitted(res);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── SUCCESS STATE ──────────────────────────────────────────────────────
  if (submitted) {
    return (
      <SafeAreaView style={[gs.flex1, { backgroundColor: COLORS.bg }]}>
        <View style={[gs.flex1, gs.center, { padding: 24 }]}>
          <Text style={{ fontSize: 72, marginBottom: 16 }}>🎉</Text>
          <Text style={styles.sucTitle}>Report Submitted!</Text>
          <Text style={styles.sucSub}>Civic authorities have been notified.</Text>
          <Text style={styles.sucSub}>You earned <Text style={{ color: COLORS.blue, fontFamily: FONTS.bold }}>+10 credits!</Text></Text>

          <View style={styles.trackBadge}>
            <Text style={styles.trackId}>{submitted.report?.trackingId}</Text>
          </View>
          <Text style={{ fontSize: 12, color: COLORS.ink3, marginBottom: 32, fontFamily: FONTS.medium }}>Your Tracking ID</Text>

          <TouchableOpacity
            style={[gs.btn, { width: '100%', marginBottom: 12 }]}
            onPress={() => navigation.navigate('Track', { trackingId: submitted.report?.trackingId })}
          >
            <Text style={gs.btnText}>Track My Report →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[gs.btn, gs.btnSec, { width: '100%' }]}
            onPress={() => { setSubmitted(null); setDescription(''); setImages([]); setCategory('Pothole'); }}
          >
            <Text style={[gs.btnText, gs.btnSecText]}>Report Another Issue</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── FORM ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[gs.flex1, { backgroundColor: COLORS.bg }]} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIc}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report a Problem</Text>
        <TouchableOpacity onPress={() => { setDescription(''); setImages([]); setCategory('Pothole'); }}>
          <Text style={{ fontSize: 13, fontFamily: FONTS.bold, color: COLORS.blue }}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={gs.flex1} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {/* Image Upload */}
        <TouchableOpacity style={[styles.uploadZone, images.length > 0 && styles.uploadZoneHasImg]} onPress={pickImage}>
          {images.length === 0 ? (
            <>
              <Text style={{ fontSize: 36 }}>📷</Text>
              <Text style={styles.uploadTitle}>Upload Photo or Video</Text>
              <Text style={styles.uploadSub}>Tap to capture or choose from gallery</Text>
            </>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 8 }}>
              {images.map((img, i) => (
                <Image key={i} source={{ uri: img.uri }} style={styles.previewImg} />
              ))}
              <TouchableOpacity style={styles.addMoreBtn} onPress={pickImage}>
                <Text style={{ fontSize: 24 }}>+</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </TouchableOpacity>

        {/* Auto-location */}
        <View style={styles.locRow}>
          <Text style={{ fontSize: 20 }}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={[gs.label, { marginBottom: 2 }]}>AUTO LOCATION</Text>
            <Text style={styles.locName} numberOfLines={1}>{geoLoading ? 'Detecting…' : location}</Text>
          </View>
          {geoLoading ? (
            <ActivityIndicator size="small" color={COLORS.green} />
          ) : (
            <TouchableOpacity onPress={detectLocation}>
              <Text style={{ fontSize: 20 }}>🔄</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category */}
        <Text style={gs.label}>CATEGORY</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c.id}
              style={[styles.catItem, category === c.id && styles.catOn]}
              onPress={() => setCategory(c.id)}
            >
              <Text style={{ fontSize: 22 }}>{c.icon}</Text>
              <Text style={[styles.catLabel, category === c.id && { color: COLORS.blue }]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Priority */}
        <Text style={gs.label}>PRIORITY LEVEL</Text>
        <View style={styles.priRow}>
          {PRIORITIES.map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.priBtn, priority === p.id && { backgroundColor: p.activeBg, borderColor: p.activeColor }]}
              onPress={() => setPriority(p.id)}
            >
              <Text style={[styles.priLabel, priority === p.id && { color: p.activeColor }]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Description */}
        <Text style={gs.label}>DESCRIPTION</Text>
        <TextInput
          style={[gs.input, styles.descInput]}
          placeholder="Describe the issue clearly — what, where, how severe…"
          placeholderTextColor={COLORS.ink3}
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={1000}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{description.length}/1000</Text>

        {/* Submit */}
        <TouchableOpacity
          style={[gs.btn, { marginTop: 8, marginBottom: 32 }, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={gs.btnText}>Submit Report 🚀</Text>
          }
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14,
    paddingVertical: 12, backgroundColor: COLORS.card,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn:      { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bg2, alignItems:'center', justifyContent:'center', marginRight: 10 },
  backIc:       { fontSize: 18, color: COLORS.ink },
  headerTitle:  { flex: 1, fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink },
  body:         { padding: 16, gap: 14 },
  uploadZone: {
    borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
    borderRadius: RADIUS.lg, height: 140, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.bg2, gap: 8,
  },
  uploadZoneHasImg: { borderStyle: 'solid', borderColor: COLORS.blue, height: 160, backgroundColor: COLORS.blueLt },
  uploadTitle:  { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink3 },
  uploadSub:    { fontSize: 11, color: COLORS.ink3 },
  previewImg:   { width: 120, height: 120, borderRadius: RADIUS.md },
  addMoreBtn: {
    width: 120, height: 120, borderRadius: RADIUS.md, backgroundColor: COLORS.bg2,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
  },
  locRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.greenLt, borderRadius: RADIUS.md, padding: 12,
  },
  locName: { fontSize: 13, fontFamily: FONTS.semiBold, color: COLORS.ink },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catItem: {
    width: '22%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', gap: 5,
    borderRadius: RADIUS.md, backgroundColor: COLORS.bg2,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  catOn:    { backgroundColor: COLORS.blueLt, borderColor: COLORS.blue },
  catLabel: { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.ink2, textAlign: 'center' },
  priRow:   { flexDirection: 'row', gap: 8 },
  priBtn: {
    flex: 1, padding: 10, borderRadius: RADIUS.md, borderWidth: 1.5,
    borderColor: COLORS.border, backgroundColor: COLORS.bg2, alignItems: 'center',
  },
  priLabel:  { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.ink3 },
  descInput: { height: 100, marginBottom: 4 },
  charCount: { fontSize: 11, color: COLORS.ink3, textAlign: 'right', fontFamily: FONTS.medium },
  sucTitle:  { fontSize: 28, fontFamily: FONTS.bold, color: COLORS.ink, marginBottom: 8, textAlign: 'center' },
  sucSub:    { fontSize: 15, color: COLORS.ink3, textAlign: 'center', lineHeight: 22, fontFamily: FONTS.medium },
  trackBadge: {
    backgroundColor: COLORS.blueLt, borderRadius: RADIUS.md,
    paddingVertical: 14, paddingHorizontal: 32, marginTop: 24, marginBottom: 8,
  },
  trackId: { fontFamily: FONTS.extraBold, fontSize: 24, color: COLORS.blue, letterSpacing: 2 },
});
