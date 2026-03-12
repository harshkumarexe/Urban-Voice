import React, { useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW, CATEGORY_ICONS, STATUS_COLORS, gs } from '../utils/theme';
import { useFeedStore, useAuthStore, useNotifStore } from '../store';
import { ReportsAPI } from '../services/api';

const TABS = ['for-you', 'following', 'nearby', 'trending'];
const TAB_LABELS = { 'for-you': 'For You', following: 'Following', nearby: 'Nearby', trending: 'Trending 🔥' };

export default function HomeScreen({ navigation }) {
  const { user } = useAuthStore();
  const { posts, activeTab, loading, refreshing, setTab, fetchFeed, toggleLike } = useFeedStore();
  const { unreadCount } = useNotifStore();

  useEffect(() => { fetchFeed(true); }, []);

  const handleUpvote = useCallback(async (reportId) => {
    toggleLike(reportId);
    try { await ReportsAPI.upvote(reportId); } catch {}
  }, []);

  const renderPost = useCallback(({ item }) => (
    <PostCard
      post={item}
      onUpvote={() => handleUpvote(item._id)}
      onComment={() => navigation.navigate('ReportDetail', { reportId: item._id })}
      onShare={() => {}}
      onPress={() => navigation.navigate('ReportDetail', { reportId: item._id })}
      onProfilePress={() => navigation.navigate('UserProfile', { userId: item.reporter?._id })}
    />
  ), []);

  return (
    <SafeAreaView style={gs.flex1} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.locBtn}
          onPress={() => navigation.navigate('LocationPicker')}
        >
          <Text style={styles.locPin}>📍</Text>
          <Text style={styles.locText} numberOfLines={1}>
            {user?.location?.name || 'Select Area'}
          </Text>
          <Text style={styles.locChev}>▼</Text>
        </TouchableOpacity>
        <Text style={styles.brand}>UV</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Search')}>
            <Text style={styles.iconBtnIc}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
            <Text style={styles.iconBtnIc}>🔔</Text>
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={{ paddingHorizontal: 12 }}>
        {TABS.map(t => (
          <TouchableOpacity key={t} style={[styles.tab, activeTab === t && styles.tabOn]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, activeTab === t && styles.tabTextOn]}>{TAB_LABELS[t]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={posts}
        keyExtractor={i => i._id || i.trackingId}
        renderItem={renderPost}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchFeed(true)} tintColor={COLORS.blue} />}
        onEndReached={() => fetchFeed()}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={<FeedHeader navigation={navigation} />}
        ListEmptyComponent={!loading ? <EmptyFeed /> : null}
        ListFooterComponent={loading && posts.length > 0 ? <ActivityIndicator color={COLORS.blue} style={{ marginVertical: 20 }} /> : null}
      />
    </SafeAreaView>
  );
}

// ── SOS BANNER + CIVIC CHIPS ─────────────────────────────────────────────
function FeedHeader({ navigation }) {
  return (
    <>
      <TouchableOpacity style={styles.sosBanner} onPress={() => navigation.navigate('SOS')}>
        <Text style={{ fontSize: 26 }}>🚨</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.sosTitle}>Emergency? Use SOS</Text>
          <Text style={styles.sosSub}>Instantly alert authorities</Text>
        </View>
        <Text style={{ color: '#fff', fontSize: 18 }}>→</Text>
      </TouchableOpacity>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.civicRow} contentContainerStyle={{ paddingHorizontal: 14, gap: 8 }}>
        <CivicChip icon="🌤️" text="28°C Clear" />
        <CivicChip icon="⚠️" text="14 Open Issues" color={COLORS.orange} />
        <CivicChip icon="✅" text="3 Resolved Today" color={COLORS.green} />
        <CivicChip icon="👥" text="428 Online" color={COLORS.yellow} />
      </ScrollView>
    </>
  );
}

function CivicChip({ icon, text, color }) {
  return (
    <View style={[styles.chip, color && { borderColor: color + '50', backgroundColor: color + '18' }]}>
      <Text>{icon}</Text>
      <Text style={[styles.chipText, color && { color }]}>{text}</Text>
    </View>
  );
}

// ── POST CARD ─────────────────────────────────────────────────────────────
export function PostCard({ post, onUpvote, onComment, onShare, onPress, onProfilePress }) {
  const sc = STATUS_COLORS[post.status] || STATUS_COLORS['Reported'];
  const icon = CATEGORY_ICONS[post.category] || '📋';
  const reporter = post.reporter || {};
  const initials = (reporter.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const upvotes = post.upvotes?.length ?? 0;
  const comments = post.comments?.length ?? 0;

  return (
    <TouchableOpacity style={[gs.card, styles.postCard]} activeOpacity={0.95} onPress={onPress}>
      {/* Header */}
      <View style={[gs.row, { marginBottom: 10 }]}>
        <TouchableOpacity onPress={onProfilePress}>
          <View style={[gs.avatar, { backgroundColor: COLORS.blue, marginRight: 10 }]}>
            <Text style={gs.avatarText}>{initials}</Text>
          </View>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.pName}>{reporter.name || 'Anonymous'}</Text>
          <Text style={styles.pMeta}>📍 {post.location?.name} · {timeAgo(post.createdAt)}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: sc.bg }]}>
          <Text style={[styles.pillText, { color: sc.text }]}>{post.status}</Text>
        </View>
      </View>

      {/* Content */}
      <Text style={styles.pText} numberOfLines={3}>{post.description}</Text>

      {/* Image placeholder */}
      <View style={[styles.pImg, { backgroundColor: COLORS.bg2 }]}>
        <Text style={{ fontSize: 40 }}>{icon}</Text>
      </View>

      {/* Actions */}
      <View style={[gs.row, { gap: 4 }]}>
        <ActionBtn icon="👍" count={upvotes} onPress={onUpvote} />
        <ActionBtn icon="💬" count={comments} onPress={onComment} />
        <ActionBtn icon="🔁" label="Share" onPress={onShare} />
        <ActionBtn icon="🔖" onPress={() => {}} />
      </View>
    </TouchableOpacity>
  );
}

function ActionBtn({ icon, count, label, onPress }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <Text style={styles.actionIc}>{icon}</Text>
      {(count !== undefined || label) && (
        <Text style={styles.actionTxt}>{label || count}</Text>
      )}
    </TouchableOpacity>
  );
}

function EmptyFeed() {
  return (
    <View style={gs.emptyState}>
      <Text style={gs.emptyIcon}>🏙️</Text>
      <Text style={gs.emptyTitle}>No posts yet</Text>
      <Text style={gs.emptyText}>Be the first to report an issue in your area!</Text>
    </View>
  );
}

function timeAgo(date) {
  if (!date) return '';
  const sec = Math.floor((Date.now() - new Date(date)) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec/60)}m`;
  if (sec < 86400) return `${Math.floor(sec/3600)}h`;
  return `${Math.floor(sec/86400)}d`;
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  locBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.blueLt,
    borderRadius: RADIUS.full, paddingVertical: 7, paddingHorizontal: 12, gap: 4, maxWidth: 180,
  },
  locPin:   { fontSize: 14 },
  locText:  { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.blue, flex: 1 },
  locChev:  { fontSize: 9, color: COLORS.blue },
  brand:    { fontFamily: FONTS.extraBold, fontSize: 18, color: COLORS.blue },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bg2,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  iconBtnIc: { fontSize: 16 },
  badge: {
    position: 'absolute', top: 1, right: 1, width: 16, height: 16,
    borderRadius: 8, backgroundColor: COLORS.red, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 9, fontFamily: FONTS.bold, color: '#fff' },

  tabBar: { backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: COLORS.blue },
  tabText: { fontSize: 13, fontFamily: FONTS.semiBold, color: COLORS.ink3 },
  tabTextOn: { color: COLORS.blue },

  sosBanner: {
    margin: 14, marginBottom: 8, borderRadius: RADIUS.lg,
    backgroundColor: COLORS.red, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  sosTitle: { fontSize: 14, fontFamily: FONTS.bold, color: '#fff' },
  sosSub:   { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  civicRow: { marginBottom: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.card, borderRadius: RADIUS.full,
    paddingVertical: 7, paddingHorizontal: 13, borderWidth: 1, borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  chipText: { fontSize: 12, fontFamily: FONTS.semiBold, color: COLORS.ink2 },

  postCard:  { marginHorizontal: 14, marginBottom: 10 },
  pName:     { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink },
  pMeta:     { fontSize: 11, color: COLORS.ink3, marginTop: 1 },
  pill:      { borderRadius: 20, paddingVertical: 4, paddingHorizontal: 10 },
  pillText:  { fontSize: 10, fontFamily: FONTS.bold },
  pText:     { fontSize: 14, color: COLORS.ink2, lineHeight: 22, marginBottom: 10 },
  pImg: {
    height: 140, borderRadius: RADIUS.md, marginBottom: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: 8, borderRadius: RADIUS.sm,
  },
  actionIc:  { fontSize: 15 },
  actionTxt: { fontSize: 12, fontFamily: FONTS.semiBold, color: COLORS.ink3 },
});
