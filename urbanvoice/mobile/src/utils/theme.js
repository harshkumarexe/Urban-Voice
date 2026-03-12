import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
  blue:      '#1A6BFF',
  blue2:     '#4D8DFF',
  blueLt:    '#EBF1FF',
  green:     '#00C47A',
  greenLt:   '#E6FAF3',
  orange:    '#FF6B35',
  orangeLt:  '#FFF0EB',
  yellow:    '#FFB800',
  yellowLt:  '#FFF8E6',
  red:       '#FF3B5C',
  redLt:     '#FFF0F3',
  purple:    '#7C3AED',
  purpleLt:  '#F3F0FF',
  ink:       '#0D1117',
  ink2:      '#3D4452',
  ink3:      '#7A8194',
  border:    '#ECEEF2',
  bg:        '#F5F7FB',
  bg2:       '#ECEEF5',
  card:      '#FFFFFF',
  white:     '#FFFFFF',
};

export const FONTS = {
  regular:  'PlusJakartaSans-Regular',
  medium:   'PlusJakartaSans-Medium',
  semiBold: 'PlusJakartaSans-SemiBold',
  bold:     'PlusJakartaSans-Bold',
  extraBold:'PlusJakartaSans-ExtraBold',
};

export const RADIUS = { sm: 10, md: 16, lg: 20, xl: 28, full: 999 };
export const SHADOW = {
  sm: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  md: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10, shadowRadius: 14, elevation: 6,
  },
};

export const STATUS_COLORS = {
  Reported:    { bg: '#FFF0EB', text: '#FF6B35' },
  Verified:    { bg: '#EBF1FF', text: '#1A6BFF' },
  'In Progress': { bg: '#FFF8E6', text: '#FFB800' },
  Resolved:    { bg: '#E6FAF3', text: '#00C47A' },
  Rejected:    { bg: '#FFF0F3', text: '#FF3B5C' },
};

export const CATEGORY_ICONS = {
  Pothole:     '🕳️',
  Garbage:     '🗑️',
  Streetlight: '💡',
  Drainage:    '🚿',
  Water:       '💧',
  Traffic:     '🚦',
  Safety:      '🛡️',
  Park:        '🌳',
  Other:       '📋',
};

export const gs = StyleSheet.create({
  flex1:    { flex: 1 },
  center:   { alignItems: 'center', justifyContent: 'center' },
  row:      { flexDirection: 'row', alignItems: 'center' },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: 16, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  input: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 14,
    fontSize: 15, color: COLORS.ink, borderWidth: 1.5, borderColor: COLORS.border,
    fontFamily: FONTS.medium,
  },
  inputFocused: { borderColor: COLORS.blue },
  btn: {
    backgroundColor: COLORS.blue, borderRadius: RADIUS.md,
    padding: 16, alignItems: 'center', ...SHADOW.sm,
  },
  btnText: { color: '#fff', fontSize: 16, fontFamily: FONTS.bold },
  btnSec: { backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border },
  btnSecText: { color: COLORS.ink },
  label: {
    fontSize: 11, fontFamily: FONTS.bold, color: COLORS.ink3,
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: 7,
  },
  pill: { fontSize: 10, fontFamily: FONTS.bold, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  sectionTitle: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink, marginBottom: 10 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon:  { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.ink, marginBottom: 6 },
  emptyText:  { fontSize: 14, color: COLORS.ink3, textAlign: 'center', lineHeight: 20 },
});
