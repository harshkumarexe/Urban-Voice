// src/utils/firebaseUtils.js
// All database operations in one place

import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  getDocs, getDoc, query, where, orderBy, limit,
  serverTimestamp, increment, arrayUnion, arrayRemove,
  onSnapshot
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../firebase'

// ── USERS ────────────────────────────────────────────────────────

export async function createUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    createdAt: serverTimestamp(),
    points: 0,
    streak: 0,
    reportsCount: 0,
    followers: [],
    following: [],
    badges: [],
  }).catch(async () => {
    // If doc doesn't exist, create it
    const { setDoc } = await import('firebase/firestore')
    await setDoc(doc(db, 'users', uid), {
      uid,
      ...data,
      createdAt: serverTimestamp(),
      points: 0,
      streak: 0,
      reportsCount: 0,
      followers: [],
      following: [],
      badges: ['City Helper'],
    })
  })
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), data)
}

export async function addPoints(uid, pts) {
  await updateDoc(doc(db, 'users', uid), {
    points: increment(pts)
  })
}

// ── REPORTS ──────────────────────────────────────────────────────

export async function createReport({ uid, userName, userAvatar, category,
  description, priority, imageUrl, location, locationName }) {
  const trackingId = 'UV-' + Math.floor(10000 + Math.random() * 90000)
  const ref = await addDoc(collection(db, 'reports'), {
    uid, userName, userAvatar,
    category, description, priority,
    imageUrl: imageUrl || null,
    location, locationName,
    trackingId,
    status: 'reported',
    createdAt: serverTimestamp(),
    upvotes: [],
    comments: [],
    shares: 0,
    bookmarks: [],
    statusHistory: [{ status: 'reported', timestamp: new Date().toISOString(), note: 'Report submitted by citizen' }]
  })
  // increment user's report count and add points
  await updateDoc(doc(db, 'users', uid), {
    reportsCount: increment(1),
    points: increment(10)
  })
  return { id: ref.id, trackingId }
}

export function subscribeReports(locationName, callback) {
  const q = query(
    collection(db, 'reports'),
    orderBy('createdAt', 'desc'),
    limit(30)
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export function subscribeUserReports(uid, callback) {
  const q = query(
    collection(db, 'reports'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function upvoteReport(reportId, uid) {
  const ref = doc(db, 'reports', reportId)
  const snap = await getDoc(ref)
  const data = snap.data()
  const hasVoted = data.upvotes?.includes(uid)
  await updateDoc(ref, {
    upvotes: hasVoted ? arrayRemove(uid) : arrayUnion(uid)
  })
  return !hasVoted
}

export async function bookmarkReport(reportId, uid) {
  const ref = doc(db, 'reports', reportId)
  const snap = await getDoc(ref)
  const hasBookmark = snap.data().bookmarks?.includes(uid)
  await updateDoc(ref, {
    bookmarks: hasBookmark ? arrayRemove(uid) : arrayUnion(uid)
  })
}

export async function addComment(reportId, uid, userName, text) {
  await updateDoc(doc(db, 'reports', reportId), {
    comments: arrayUnion({
      uid, userName, text,
      createdAt: new Date().toISOString()
    })
  })
}

// ── POSTS (Social Feed) ───────────────────────────────────────────

export async function createPost({ uid, userName, userAvatar, text, imageUrl, location }) {
  await addDoc(collection(db, 'posts'), {
    uid, userName, userAvatar,
    text, imageUrl: imageUrl || null,
    location,
    likes: [],
    comments: [],
    shares: 0,
    bookmarks: [],
    createdAt: serverTimestamp(),
  })
}

export function subscribePosts(callback) {
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20))
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function likePost(postId, uid) {
  const ref = doc(db, 'posts', postId)
  const snap = await getDoc(ref)
  const liked = snap.data().likes?.includes(uid)
  await updateDoc(ref, { likes: liked ? arrayRemove(uid) : arrayUnion(uid) })
  return !liked
}

// ── IMAGE UPLOAD ──────────────────────────────────────────────────

export async function uploadImage(file, path) {
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  return getDownloadURL(storageRef)
}

// ── FOLLOW SYSTEM ─────────────────────────────────────────────────

export async function toggleFollow(currentUid, targetUid) {
  const currentRef = doc(db, 'users', currentUid)
  const targetRef = doc(db, 'users', targetUid)
  const snap = await getDoc(currentRef)
  const isFollowing = snap.data().following?.includes(targetUid)
  await updateDoc(currentRef, {
    following: isFollowing ? arrayRemove(targetUid) : arrayUnion(targetUid)
  })
  await updateDoc(targetRef, {
    followers: isFollowing ? arrayRemove(currentUid) : arrayUnion(currentUid)
  })
  return !isFollowing
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────

export async function createNotification(uid, data) {
  await addDoc(collection(db, 'notifications'), {
    uid, ...data,
    read: false,
    createdAt: serverTimestamp()
  })
}

export function subscribeNotifications(uid, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(30)
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function markNotificationRead(notifId) {
  await updateDoc(doc(db, 'notifications', notifId), { read: true })
}

// ── REWARDS ───────────────────────────────────────────────────────

export async function redeemReward(uid, rewardId, cost, rewardName) {
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)
  const pts = snap.data().points || 0
  if (pts < cost) throw new Error('Not enough points')
  await updateDoc(userRef, { points: increment(-cost) })
  await addDoc(collection(db, 'redemptions'), {
    uid, rewardId, rewardName, cost,
    createdAt: serverTimestamp()
  })
}

// ── LEADERBOARD ───────────────────────────────────────────────────

export async function getLeaderboard() {
  const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(20))
  const snap = await getDocs(q)
  return snap.docs.map((d, i) => ({ id: d.id, rank: i + 1, ...d.data() }))
}
