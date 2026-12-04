import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  Award,
  Camera,
  CheckCircle2,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  FileBadge,
  FileText,
  Flag,
  Globe,
  Heart,
  Home,
  LogOut,
  Paperclip,
  PawPrint,
  Plus,
  QrCode,
  ScanLine,
  Search,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION
// (If you already have ./firebase.ts, replace this block with:
//  import { auth, db, storage } from './firebase';)
// ============================================================================
const firebaseConfig = {
  const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBPrzxmGuAy4-uinT-1vH2IPhD6cxUizh0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'olivia-bcd57.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'olivia-bcd57',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'olivia-bcd57.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '414272586668',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:414272586668:web:3678d56de3f8ffa7bef009",
};


const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const storage = getStorage(firebaseApp);

// ============================================================================
// CONSTANTS & TYPES
// ============================================================================
const SUPER_ADMIN_UID = 'vPdAZAu0WZcvv3miSOAuu6jK1UO2';
const ID_PREFIX = '241800';

type Lang = 'en' | 'bn';
type TabRoute = 'home' | 'cats' | 'scan' | 'profile' | 'admin';
type UserRole = 'super_admin' | 'admin' | 'member';
type DocCategory = 'vaccination' | 'health' | 'registration' | 'microchip' | 'other';

interface UserProfile {
  uid: string;
  userId: string;
  fullName: string;
  username: string;
  usernameLowercase: string;
  email: string;
  profilePhotoUrl: string;
  role: UserRole;
}

interface CatDocument {
  id: string;
  title: string;
  category: DocCategory;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  issuedDate: string;
  issuer?: string;
  uploadedAt: number;
}

interface CatProfile {
  catId: string;
  ownerUid: string;
  ownerName: string;
  ownerUsername: string;
  catName: string;
  photoUrl: string;
  dateOfBirth: string;
  gender: 'Female' | 'Male';
  breed: string;
  color: string;
  description: string;
  isPublic: boolean;
  documents: CatDocument[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface CatReport {
  reportId: string;
  catId: string;
  catName: string;
  reporterUid: string;
  reason: string;
  status: 'open' | 'resolved';
}

// ============================================================================
// TRANSLATIONS (EN / বাংলা)
// ============================================================================
const T = {
  en: {
    brandSubtitle: 'Digital Cat Identity & Certificate Platform',
    login: 'Log In',
    register: 'Create Account',
    welcomeBack: 'Welcome Back',
    joinOlivia: 'Join OLIVIA',
    fullName: 'Full Name',
    email: 'Email',
    username: 'Username',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot Password?',
    continueGoogle: 'Continue with Google',
    noAccount: 'New to OLIVIA? Create an account',
    haveAccount: 'Already have an account? Log In',
    home: 'Home',
    myCats: 'My Cats',
    scanQr: 'Scan QR',
    profile: 'Profile',
    adminPanel: 'Admin',
    hello: 'Hello',
    userId: 'User ID',
    catId: 'Cat ID',
    totalCats: 'Total Registered Cats',
    createCat: 'Register Cat',
    recentCat: 'Recently Added Cat',
    noCatsTitle: 'No Cats Registered Yet',
    noCatsSubtitle: 'Create an official OLIVIA digital identity, QR code, and certificate for your cat.',
    registerFirstCat: 'Register Your First Cat',
    catName: 'Cat Name',
    catPhoto: 'Cat Photo',
    dob: 'Date of Birth',
    gender: 'Gender',
    female: 'Female',
    male: 'Male',
    breed: 'Breed (Optional)',
    color: 'Color (Optional)',
    description: 'Description (Optional)',
    publicProfile: 'Public Profile',
    publicDesc: 'Allow QR code scans and /cat/ID public viewing',
    saveChanges: 'Save Changes',
    generateCatId: 'Generate Cat ID & Register',
    editCat: 'Edit Cat Profile',
    deleteCat: 'Delete Cat',
    shareProfile: 'Share Profile',
    reportProfile: 'Report Profile',
    docsSection: 'Certificates & Documents',
    uploadDocBtn: 'Upload Certificate / Document',
    docTitle: 'Document Title (e.g., Rabies Vaccine 2026)',
    docCategory: 'Document Type',
    docDate: 'Issued Date',
    docIssuer: 'Vet / Clinic / Registry (Optional)',
    chooseDocFile: 'Select Image or PDF File',
    noDocsYet: 'No documents uploaded yet. Upload vaccination, health, or registration records to enrich this cat’s official certificate.',
    certSection: 'Olivia Digital Cat Certificate',
    certSubtitle: 'Official Pet Identity & Verified Document Card',
    certNumber: 'Certificate No.',
    verifiedDocs: 'Attached Documents',
    downloadCert: 'Download Certificate',
    shareCert: 'Share Certificate',
    downloading: 'Generating Certificate...',
    certDownloaded: 'Certificate downloaded! Check your device Gallery / Downloads.',
    certShared: 'Opened share sheet — tap "Save Image" to save to your Gallery.',
    scannerTitle: 'Scan OLIVIA Cat QR',
    scannerHint: 'Point your camera at any official OLIVIA Cat QR code',
    invalidQr: 'Invalid QR code. Please scan an official OLIVIA cat QR code.',
    scanAgain: 'Scan Again',
    logout: 'Log Out',
    saveProfile: 'Save Profile',
    publicBadge: 'Public',
    privateBadge: 'Private',
    owner: 'Owner',
    back: 'Back',
    catCategories: {
      vaccination: 'Vaccination Record',
      health: 'Health Certificate',
      registration: 'Registration / Pedigree',
      microchip: 'Microchip / Vet Record',
      other: 'Other Certificate',
    } as Record<DocCategory, string>,
  },
  bn: {
    brandSubtitle: 'ডিজিটাল বিড়াল পরিচিতি ও সার্টিফিকেট প্ল্যাটফর্ম',
    login: 'লগ ইন',
    register: 'অ্যাকাউন্ট খুলুন',
    welcomeBack: 'স্বাগতম',
    joinOlivia: 'অলিভিয়ায় যোগ দিন',
    fullName: 'পূর্ণ নাম',
    email: 'ইমেইল',
    username: 'ইউজারনেম',
    password: 'পাসওয়ার্ড',
    confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
    forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    continueGoogle: 'গুগল দিয়ে চালিয়ে যান',
    noAccount: 'নতুন ব্যবহারকারী? অ্যাকাউন্ট খুলুন',
    haveAccount: 'ইতিমধ্যেই অ্যাকাউন্ট আছে? লগ ইন করুন',
    home: 'হোম',
    myCats: 'আমার বিড়াল',
    scanQr: 'QR স্ক্যান',
    profile: 'প্রোফাইল',
    adminPanel: 'অ্যাডমিন',
    hello: 'হ্যালো',
    userId: 'ইউজার আইডি',
    catId: 'বিড়াল আইডি',
    totalCats: 'মোট নিবন্ধিত বিড়াল',
    createCat: 'বিড়াল নিবন্ধন',
    recentCat: 'সর্বশেষ যোগ করা বিড়াল',
    noCatsTitle: 'এখনো কোনো বিড়াল নিবন্ধিত হয়নি',
    noCatsSubtitle: 'আপনার বিড়ালের জন্য অফিশিয়াল OLIVIA ডিজিটাল আইডি, QR কোড এবং সার্টিফিকেট তৈরি করুন।',
    registerFirstCat: 'প্রথম বিড়াল নিবন্ধন করুন',
    catName: 'বিড়ালের নাম',
    catPhoto: 'বিড়ালের ছবি',
    dob: 'জন্ম তারিখ',
    gender: 'লিঙ্গ',
    female: 'মেয়ে',
    male: 'ছেলে',
    breed: 'জাত (ঐচ্ছিক)',
    color: 'রঙ (ঐচ্ছিক)',
    description: 'বিবরণ (ঐচ্ছিক)',
    publicProfile: 'পাবলিক প্রোফাইল',
    publicDesc: 'QR স্ক্যান ও /cat/ID পাবলিক লিংকে দেখার অনুমতি দিন',
    saveChanges: 'পরিবর্তন সংরক্ষণ',
    generateCatId: 'বিড়াল আইডি তৈরি ও নিবন্ধন',
    editCat: 'বিড়ালের তথ্য সম্পাদনা',
    deleteCat: 'মুছে ফেলুন',
    shareProfile: 'প্রোফাইল শেয়ার',
    reportProfile: 'রিপোর্ট করুন',
    docsSection: 'সার্টিফিকেট ও ডকুমেন্টস',
    uploadDocBtn: 'সার্টিফিকেট / ডকুমেন্ট আপলোড করুন',
    docTitle: 'ডকুমেন্টের শিরোনাম (যেমন: র‍্যাবিস টিকা ২০২৬)',
    docCategory: 'ডকুমেন্টের ধরন',
    docDate: 'ইস্যুর তারিখ',
    docIssuer: 'ভেট / ক্লিনিক / রেজিস্ট্রি (ঐচ্ছিক)',
    chooseDocFile: 'ছবি বা PDF ফাইল নির্বাচন করুন',
    noDocsYet: 'এখনো কোনো ডকুমেন্ট আপলোড করা হয়নি। ভ্যাকসিনেশন, স্বাস্থ্য বা রেজিস্ট্রেশন ডকুমেন্ট আপলোড করলে সার্টিফিকেটে যুক্ত হবে।',
    certSection: 'অলিভিয়া ডিজিটাল বিড়াল সার্টিফিকেট',
    certSubtitle: 'অফিশিয়াল ডিজিটাল আইডি ও ভেরিফাইড ডকুমেন্ট কার্ড',
    certNumber: 'সার্টিফিকেট নং',
    verifiedDocs: 'সংযুক্ত ডকুমেন্টস',
    downloadCert: 'সার্টিফিকেট ডাউনলোড',
    shareCert: 'সার্টিফিকেট শেয়ার',
    downloading: 'সার্টিফিকেট তৈরি হচ্ছে...',
    certDownloaded: 'সার্টিফিকেট ডাউনলোড সম্পন্ন হয়েছে! গ্যালারি / ডাউনলোড ফোল্ডার দেখুন।',
    certShared: 'শেয়ার অপশন খোলা হয়েছে — গ্যালারিতে সেভ করতে "Save Image" চাপুন।',
    scannerTitle: 'OLIVIA বিড়াল QR স্ক্যান',
    scannerHint: 'যেকোনো অফিশিয়াল OLIVIA QR কোডের দিকে ক্যামেরা ধরুন',
    invalidQr: 'ভুল QR কোড। অনুগ্রহ করে একটি অফিশিয়াল OLIVIA QR কোড স্ক্যান করুন।',
    scanAgain: 'আবার স্ক্যান করুন',
    logout: 'লগ আউট',
    saveProfile: 'প্রোফাইল সংরক্ষণ',
    publicBadge: 'পাবলিক',
    privateBadge: 'প্রাইভেট',
    owner: 'মালিক',
    back: 'ফিরে যান',
    catCategories: {
      vaccination: 'ভ্যাকসিনেশন রেকর্ড',
      health: 'হেলথ সার্টিফিকেট',
      registration: 'রেজিস্ট্রেশন / পেডিগ্রি',
      microchip: 'মাইক্রোচিপ / ভেট ডকুমেন্ট',
      other: 'অন্যান্য সার্টিফিকেট',
    } as Record<DocCategory, string>,
  },
};

// ============================================================================
// HELPERS: IDS, QR PARSING, URL ROUTING, CERTIFICATE CANVAS EXPORT
// ============================================================================
function formatOliviaId(seq: number): string {
  return `${ID_PREFIX}${String(seq).padStart(2, '0')}`;
}

function getCatPublicUrl(catId: string): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/cat/${catId}`;
  }
  return `https://olivia.app/cat/${catId}`;
}

function extractCatIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/cat\/([^/]+)\/?$/i);
  return match ? decodeURIComponent(match[1]) : null;
}

function extractValidCatIdFromQr(raw: string): string | null {
  const trimmed = raw.trim();
  const idRegex = /^241800\d+$/;
  if (idRegex.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.protocol === 'olivia:' && url.host === 'cat' && parts[0] && idRegex.test(parts[0])) {
      return parts[0];
    }
    if (parts.length >= 2 && parts[0].toLowerCase() === 'cat' && idRegex.test(parts[1])) {
      return parts[1];
    }
  } catch {
    return null;
  }
  return null;
}

async function uploadFileWithProgress(
  path: string,
  file: File,
  onProgress: (pct: number) => void
): Promise<string> {
  const ref = storageRef(storage, path);
  const task = uploadBytesResumable(ref, file);
  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

async function loadCorsSafeImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  // 1. Try fetch as blob (cleanest way to avoid tainted canvas when CORS is enabled)
  try {
    const res = await fetch(src, { mode: 'cors' });
    if (res.ok) {
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => {
          URL.revokeObjectURL(objUrl);
          resolve(el);
        };
        el.onerror = () => {
          URL.revokeObjectURL(objUrl);
          reject(new Error('Image load failed'));
        };
        el.src = objUrl;
      });
      return img;
    }
  } catch {
    // Fallback below
  }

  // 2. Fallback with crossOrigin = 'anonymous'
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('CORS blocked'));
      el.src = src;
    });
  } catch {
    return null;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function renderCertificateCanvas(cat: CatProfile): Promise<HTMLCanvasElement> {
  const W = 1600;
  const H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Soft blush-white gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.55, '#FFF5F8');
  bg.addColorStop(1, '#FFE4EE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative pastel circles
  ctx.fillStyle = 'rgba(248, 187, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(1480, 120, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(120, 1020, 240, 0, Math.PI * 2);
  ctx.fill();

  // Outer pink certificate border & inner gold accent border
  ctx.strokeStyle = '#E91E63';
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 36);
  ctx.stroke();

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 50, 50, W - 100, H - 100, 28);
  ctx.stroke();

  // Header Banner
  const headerGrad = ctx.createLinearGradient(80, 76, W - 80, 210);
  headerGrad.addColorStop(0, '#E91E63');
  headerGrad.addColorStop(1, '#C2185B');
  ctx.fillStyle = headerGrad;
  drawRoundedRect(ctx, 80, 76, W - 160, 146, 26);
  ctx.fill();

  // Brand emblem inside header
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(165, 149, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E91E63';
  ctx.font = 'bold 42px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🐾', 165, 164);

  // Header Titles
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 44px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.fillText('OLIVIA OFFICIAL CAT CERTIFICATE', 238, 140);
  ctx.fillStyle = '#FFE4EE';
  ctx.font = '600 24px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.fillText(`Certificate No: OLV-CERT-${cat.catId}   •   Digital Pet Identity`, 238, 184);

  // Cat ID pill on top-right
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, W - 365, 108, 255, 80, 20);
  ctx.fill();
  ctx.fillStyle = '#7A5B68';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFICIAL CAT ID', W - 237, 138);
  ctx.fillStyle = '#C2185B';
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(cat.catId, W - 237, 174);

  // Cat Photo Frame (Left)
  const photoX = 95;
  const photoY = 268;
  const photoSize = 370;

  ctx.fillStyle = '#FFEBF2';
  drawRoundedRect(ctx, photoX - 10, photoY - 10, photoSize + 20, photoSize + 20, 34);
  ctx.fill();
  ctx.strokeStyle = '#F48FB1';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, photoX - 10, photoY - 10, photoSize + 20, photoSize + 20, 34);
  ctx.stroke();

  const catImg = await loadCorsSafeImage(cat.photoUrl);
  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoSize, photoSize, 26);
  ctx.clip();
  if (catImg) {
    // Cover fit
    const scale = Math.max(photoSize / catImg.width, photoSize / catImg.height);
    const dw = catImg.width * scale;
    const dh = catImg.height * scale;
    ctx.drawImage(catImg, photoX + (photoSize - dw) / 2, photoY + (photoSize - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#FCE4EC';
    ctx.fillRect(photoX, photoY, photoSize, photoSize);
    ctx.fillStyle = '#E91E63';
    ctx.font = 'bold 90px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐱', photoX + photoSize / 2, photoY + photoSize / 2 + 28);
  }
  ctx.restore();

  // Cat Main Details (Center)
  const infoX = 520;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A5B68';
  ctx.font = '600 22px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.fillText('THIS CERTIFIES THE REGISTERED IDENTITY OF', infoX, 296);

  ctx.fillStyle = '#2B1B22';
  ctx.font = 'bold 58px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.fillText(cat.catName.slice(0, 26), infoX, 362);

  const details: Array<[string, string]> = [
    ['Date of Birth', cat.dateOfBirth || '—'],
    ['Gender', cat.gender || '—'],
    ['Breed', cat.breed || 'Domestic Cat'],
    ['Color', cat.color || '—'],
    ['Owner', `${cat.ownerName || 'Owner'} (@${cat.ownerUsername || 'olivia'})`],
  ];

  let rowY = 422;
  details.forEach(([label, value], i) => {
    const colX = i % 2 === 0 ? infoX : infoX + 360;
    if (i > 0 && i % 2 === 0) rowY += 84;
    ctx.fillStyle = '#7A5B68';
    ctx.font = '600 20px "Noto Sans Bengali", system-ui, sans-serif';
    ctx.fillText(label.toUpperCase(), colX, rowY);

    ctx.fillStyle = '#2B1B22';
    ctx.font = 'bold 28px "Noto Sans Bengali", system-ui, sans-serif';
    ctx.fillText(String(value).slice(0, 28), colX, rowY + 34);
  });

  // Attached Documents / Certificates Summary Box (Bottom Left + Center)
  const docsBoxY = 690;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 95, docsBoxY, 1085, 235, 24);
  ctx.fill();
  ctx.strokeStyle = '#F5D0DE';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 95, docsBoxY, 1085, 235, 24);
  ctx.stroke();

  ctx.fillStyle = '#C2185B';
  ctx.font = 'bold 26px "Noto Sans Bengali", system-ui, sans-serif';
  ctx.fillText(
    `VERIFIED CERTIFICATES & DOCUMENTS (${cat.documents?.length || 0})`,
    125,
    docsBoxY + 46
  );

  const docs = cat.documents || [];
  if (docs.length === 0) {
    ctx.fillStyle = '#7A5B68';
    ctx.font = '500 22px "Noto Sans Bengali", system-ui, sans-serif';
    ctx.fillText('Registered Olivia Cat Identity • No supplementary documents attached yet.', 125, docsBoxY + 100);
  } else {
    docs.slice(0, 4).forEach((d, idx) => {
      const dx = idx % 2 === 0 ? 125 : 655;
      const dy = docsBoxY + 86 + Math.floor(idx / 2) * 66;
      ctx.fillStyle = '#FFF5F8';
      drawRoundedRect(ctx, dx, dy, 495, 52, 14);
      ctx.fill();

      ctx.fillStyle = '#2E7D32';
      ctx.font = 'bold 21px system-ui, sans-serif';
      ctx.fillText('✓', dx + 16, dy + 33);

      ctx.fillStyle = '#2B1B22';
      ctx.font = '600 21px "Noto Sans Bengali", system-ui, sans-serif';
      const label = `${d.title} (${d.issuedDate || d.category})`.slice(0, 38);
      ctx.fillText(label, dx + 46, dy + 33);
    });
  }

  // QR Code Box (Bottom Right)
  const qrBoxX = 1225;
  const qrBoxY = 580;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, 290, 345, 24);
  ctx.fill();
  ctx.strokeStyle = '#F5D0DE';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, 290, 345, 24);
  ctx.stroke();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, getCatPublicUrl(cat.catId), {
    width: 225,
    margin: 1,
    color: { dark: '#2B1B22', light: '#FFFFFF' },
  });
  ctx.drawImage(qrCanvas, qrBoxX + 32, qrBoxY + 28, 226, 226);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#C2185B';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('SCAN TO VERIFY', qrBoxX + 145, qrBoxY + 288);
  ctx.fillStyle = '#7A5B68';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText(`olivia.app/cat/${cat.catId}`, qrBoxX + 145, qrBoxY + 318);

  // Gold Seal + Footer
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(1370, 360, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('OLIVIA', 1370, 346);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('VERIFIED', 1370, 374);
  ctx.fillText('CAT ID', 1370, 400);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A5B68';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText(
    `Issued via OLIVIA Digital Cat Identity Platform • Generated ${new Date().toISOString().slice(0, 10)}`,
    95,
    H - 78
  );

  return canvas;
}

// ============================================================================
// OLIVIA BRANDING LOGO (ORIGINAL CAT CROWN-PAW EMBLEM)
// ============================================================================
const OliviaEmblem: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <div
    style={{ width: size, height: size }}
    className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-md shadow-pink-200 shrink-0"
  >
    <Crown className="w-4 h-4 text-amber-300 absolute -top-2 drop-shadow" />
    <PawPrint className="w-3/5 h-3/5 text-white" />
  </div>
);

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('olivia_lang') : null;
    return saved === 'bn' ? 'bn' : 'en';
  });
  const t = T[lang];

  useEffect(() => {
    localStorage.setItem('olivia_lang', lang);
  }, [lang]);

  // Routing state (supports /cat/:catId deep links + normal SPA tabs)
  const [publicCatRouteId, setPublicCatRouteId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractCatIdFromPath(window.location.pathname) : null
  );
  const [activeTab, setActiveTab] = useState<TabRoute>('home');
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [editingCat, setEditingCat] = useState<CatProfile | null>(null);
  const [showCreateCat, setShowCreateCat] = useState(false);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPop = () => {
      setPublicCatRouteId(extractCatIdFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateToPublicCat = useCallback((catId: string) => {
    window.history.pushState({}, '', `/cat/${catId}`);
    setPublicCatRouteId(catId);
  }, []);

  const exitPublicCatRoute = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPublicCatRouteId(null);
  }, []);

  // Auth & Current User Profile
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Real-time user's cats list
  const [myCats, setMyCats] = useState<CatProfile[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = useCallback((text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4200);
  }, []);

  // Ensure Google / new users have a Firestore profile + sequential 241800xx User ID
  const ensureUserProvisioned = useCallback(
    async (fbUser: FirebaseUser, customFullName?: string, customUsername?: string) => {
      const userRef = doc(db, 'users', fbUser.uid);
      const existing = await getDoc(userRef);
      if (existing.exists()) return;

      const baseName = customFullName?.trim() || fbUser.displayName || 'Olivia Cat Lover';
      const fallbackUsername =
        customUsername?.trim() ||
        `${(fbUser.email?.split('@')[0] || 'cat').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 14)}_${fbUser.uid.slice(0, 4).toLowerCase()}`;
      const unameLower = fallbackUsername.toLowerCase();
      const role: UserRole = fbUser.uid === SUPER_ADMIN_UID ? 'super_admin' : 'member';

      await runTransaction(db, async (tx) => {
        const uCheck = await tx.get(userRef);
        if (uCheck.exists()) return;

        const unameRef = doc(db, 'usernames', unameLower);
        const unameSnap = await tx.get(unameRef);
        if (unameSnap.exists()) {
          throw new Error('Username is already taken.');
        }

        const counterRef = doc(db, 'counters', 'userIds');
        const counterSnap = await tx.get(counterRef);
        const nextSeq = ((counterSnap.data()?.lastSequence as number) || 0) + 1;
        const userId = formatOliviaId(nextSeq);

        tx.set(counterRef, { lastSequence: nextSeq }, { merge: true });
        tx.set(unameRef, { uid: fbUser.uid, username: fallbackUsername });
        tx.set(userRef, {
          userId,
          fullName: baseName,
          username: fallbackUsername,
          usernameLowercase: unameLower,
          email: fbUser.email || '',
          profilePhotoUrl: fbUser.photoURL || '',
          role,
          createdAt: serverTimestamp(),
        });
      });
    },
    []
  );

  // Firebase Auth listener + real-time UserProfile listener
  useEffect(() => {
    let unsubUserDoc: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (!fbUser) {
        setUserProfile(null);
        setMyCats([]);
        setAuthReady(true);
        return;
      }

      try {
        await ensureUserProvisioned(fbUser);
      } catch (err) {
        console.error(err);
      }

      unsubUserDoc = onSnapshot(doc(db, 'users', fbUser.uid), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const resolvedRole: UserRole =
            fbUser.uid === SUPER_ADMIN_UID ? 'super_admin' : (data.role as UserRole) || 'member';
          setUserProfile({
            uid: fbUser.uid,
            userId: data.userId || '',
            fullName: data.fullName || '',
            username: data.username || '',
            usernameLowercase: data.usernameLowercase || '',
            email: data.email || fbUser.email || '',
            profilePhotoUrl: data.profilePhotoUrl || '',
            role: resolvedRole,
          });
        }
        setAuthReady(true);
      });
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
    };
  }, [ensureUserProvisioned]);

  // Real-time Firestore cats list for logged-in owner
  useEffect(() => {
    if (!firebaseUser) return;
    const q = query(collection(db, 'cats'), where('ownerUid', '==', firebaseUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: CatProfile[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            catId: d.id,
            ownerUid: data.ownerUid || '',
            ownerName: data.ownerName || '',
            ownerUsername: data.ownerUsername || '',
            catName: data.catName || '',
            photoUrl: data.photoUrl || '',
            dateOfBirth: data.dateOfBirth || '',
            gender: data.gender || 'Female',
            breed: data.breed || '',
            color: data.color || '',
            description: data.description || '',
            isPublic: data.isPublic !== false,
            documents: Array.isArray(data.documents) ? data.documents : [],
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        // Sort newest first safely without requiring composite index
        rows.sort((a, b) => Number(b.catId) - Number(a.catId));
        setMyCats(rows);
      },
      (err) => showToast(err.message, 'err')
    );
    return () => unsub();
  }, [firebaseUser, showToast]);

  const isAdminOrSuper =
    userProfile?.role === 'admin' ||
    userProfile?.role === 'super_admin' ||
    firebaseUser?.uid === SUPER_ADMIN_UID;

  return (
    <div
      style={{ fontFamily: "'Noto Sans Bengali', 'Inter', system-ui, sans-serif" }}
      className="min-h-screen bg-gradient-to-b from-white via-pink-50/40 to-rose-50/60 text-[#2B1B22]"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              if (publicCatRouteId) exitPublicCatRoute();
              setSelectedCatId(null);
              setShowCreateCat(false);
              setEditingCat(null);
              setActiveTab('home');
            }}
            className="flex items-center gap-3 text-left"
          >
            <OliviaEmblem size={42} />
            <div>
              <h1 className="text-lg font-extrabold tracking-wide text-rose-600 leading-tight">OLIVIA</h1>
              <p className="text-[11px] text-pink-900/60 hidden sm:block">{t.brandSubtitle}</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {/* Language Toggle: EN / বাংলা */}
            <button
              onClick={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-200 text-xs font-bold text-rose-700 transition"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
            </button>

            {firebaseUser && (
              <button
                onClick={() => signOut(auth)}
                title={t.logout}
                className="p-2 rounded-full bg-pink-50 hover:bg-rose-100 text-rose-600 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 max-w-md w-full">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg text-sm font-semibold flex items-center justify-between gap-3 ${
              toast.type === 'ok'
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            <span>{toast.text}</span>
            <button onClick={() => setToast(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pt-5 pb-28">
        {!authReady ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full border-4 border-pink-200 border-t-pink-600 animate-spin" />
            <p className="text-sm text-pink-900/60 font-medium">Loading OLIVIA...</p>
          </div>
        ) : publicCatRouteId ? (
          /* PUBLIC /cat/:catId ROUTE (works signed-in or signed-out) */
          <PublicOrDetailCatView
            catId={publicCatRouteId}
            currentUser={userProfile}
            t={t}
            isPublicRoute
            onBack={exitPublicCatRoute}
            onEdit={(cat) => {
              exitPublicCatRoute();
              setEditingCat(cat);
              setShowCreateCat(true);
            }}
            onToast={showToast}
          />
        ) : !firebaseUser || !userProfile ? (
          /* AUTHENTICATION SCREEN */
          <AuthView
            t={t}
            onProvisionUser={ensureUserProvisioned}
            onToast={showToast}
          />
        ) : showCreateCat || editingCat ? (
          /* CAT REGISTRATION / EDIT FORM */
          <CatFormView
            t={t}
            user={userProfile}
            existingCat={editingCat}
            onCancel={() => {
              setShowCreateCat(false);
              setEditingCat(null);
            }}
            onSaved={(savedId) => {
              setShowCreateCat(false);
              setEditingCat(null);
              setSelectedCatId(savedId);
              setActiveTab('cats');
            }}
            onToast={showToast}
          />
        ) : selectedCatId ? (
          /* IN-APP CAT PROFILE + DOC UPLOAD + GENERATED CERTIFICATE + DOWNLOAD */
          <PublicOrDetailCatView
            catId={selectedCatId}
            currentUser={userProfile}
            t={t}
            isPublicRoute={false}
            onBack={() => setSelectedCatId(null)}
            onEdit={(cat) => setEditingCat(cat)}
            onToast={showToast}
          />
        ) : activeTab === 'home' ? (
          /* DASHBOARD */
          <DashboardView
            t={t}
            user={userProfile}
            cats={myCats}
            onCreateCat={() => setShowCreateCat(true)}
            onScanQr={() => setActiveTab('scan')}
            onOpenCat={(id) => setSelectedCatId(id)}
          />
        ) : activeTab === 'cats' ? (
          /* MY CATS LIST */
          <MyCatsView
            t={t}
            cats={myCats}
            onCreateCat={() => setShowCreateCat(true)}
            onOpenCat={(id) => setSelectedCatId(id)}
          />
        ) : activeTab === 'scan' ? (
          /* LIVE QR SCANNER */
          <QrScannerView
            t={t}
            onValidCatId={(catId) => navigateToPublicCat(catId)}
          />
        ) : activeTab === 'profile' ? (
          /* USER PROFILE */
          <UserProfileView
            t={t}
            user={userProfile}
            cats={myCats}
            onOpenCat={(id) => setSelectedCatId(id)}
            onToast={showToast}
          />
        ) : (
          /* ADMIN / SUPER ADMIN PANEL */
          <AdminPanelView
            currentUser={userProfile}
            onOpenCat={(id) => navigateToPublicCat(id)}
            onToast={showToast}
          />
        )}
      </main>

      {/* Bottom Navigation (Logged-in Users only, outside /cat/:id deep link) */}
      {authReady && firebaseUser && userProfile && !publicCatRouteId && !showCreateCat && !editingCat && (
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-pink-100">
          <div className="max-w-4xl mx-auto px-2 py-2 flex items-center justify-around">
            <NavButton
              active={activeTab === 'home' && !selectedCatId}
              icon={<Home className="w-5 h-5" />}
              label={t.home}
              onClick={() => {
                setSelectedCatId(null);
                setActiveTab('home');
              }}
            />
            <NavButton
              active={activeTab === 'cats' || Boolean(selectedCatId)}
              icon={<PawPrint className="w-5 h-5" />}
              label={t.myCats}
              onClick={() => {
                setSelectedCatId(null);
                setActiveTab('cats');
              }}
            />
            <NavButton
              active={activeTab === 'scan'}
              icon={<ScanLine className="w-5 h-5" />}
              label={t.scanQr}
              onClick={() => {
                setSelectedCatId(null);
                setActiveTab('scan');
              }}
            />
            <NavButton
              active={activeTab === 'profile'}
              icon={<User className="w-5 h-5" />}
              label={t.profile}
              onClick={() => {
                setSelectedCatId(null);
                setActiveTab('profile');
              }}
            />
            {isAdminOrSuper && (
              <NavButton
                active={activeTab === 'admin'}
                icon={<Shield className="w-5 h-5" />}
                label={t.adminPanel}
                onClick={() => {
                  setSelectedCatId(null);
                  setActiveTab('admin');
                }}
              />
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

const NavButton: React.FC<{
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl transition ${
      active ? 'text-rose-600 bg-pink-50 font-bold' : 'text-pink-900/55 hover:text-rose-500'
    }`}
  >
    {icon}
    <span className="text-[11px]">{label}</span>
  </button>
);

// ============================================================================
// AUTH VIEW
// ============================================================================
const AuthView: React.FC<{
  t: (typeof T)['en'];
  onProvisionUser: (u: FirebaseUser, fullName?: string, username?: string) => Promise<void>;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ t, onProvisionUser, onToast }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        if (fullName.trim().length < 2) throw new Error('Full name must be at least 2 characters.');
        if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
          throw new Error('Username must be 3-24 characters (letters, numbers, underscore).');
        }
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        if (password !== confirmPassword) throw new Error('Passwords do not match.');

        const unameSnap = await getDoc(doc(db, 'usernames', username.trim().toLowerCase()));
        if (unameSnap.exists()) throw new Error('This username is already taken.');

        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await onProvisionUser(cred.user, fullName.trim(), username.trim());
      }
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Authentication failed.', 'err');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, provider);
      } else {
        onToast(err instanceof Error ? err.message : 'Google Sign-In failed.', 'err');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      onToast('Enter your email first to reset your password.', 'err');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      onToast(`Password reset link sent to ${email.trim()}`);
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Could not send reset email.', 'err');
    }
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="flex flex-col items-center text-center mb-6">
        <OliviaEmblem size={72} />
        <h2 className="mt-4 text-3xl font-extrabold text-rose-600">OLIVIA</h2>
        <p className="text-sm text-pink-900/65">{t.brandSubtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 shadow-xl shadow-pink-100/60 border border-pink-100 space-y-3.5"
      >
        <h3 className="text-xl font-bold">{mode === 'login' ? t.welcomeBack : t.joinOlivia}</h3>

        {mode === 'register' && (
          <>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.fullName}
              className="w-full px-4 py-3 rounded-2xl border border-pink-200 focus:outline-none focus:border-rose-500 text-sm"
            />
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.username}
              className="w-full px-4 py-3 rounded-2xl border border-pink-200 focus:outline-none focus:border-rose-500 text-sm"
            />
          </>
        )}

        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.email}
          className="w-full px-4 py-3 rounded-2xl border border-pink-200 focus:outline-none focus:border-rose-500 text-sm"
        />
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.password}
          className="w-full px-4 py-3 rounded-2xl border border-pink-200 focus:outline-none focus:border-rose-500 text-sm"
        />

        {mode === 'register' && (
          <input
            required
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t.confirmPassword}
            className="w-full px-4 py-3 rounded-2xl border border-pink-200 focus:outline-none focus:border-rose-500 text-sm"
          />
        )}

        {mode === 'login' && (
          <div className="text-right">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              {t.forgotPassword}
            </button>
          </div>
        )}

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold shadow-md shadow-pink-200 hover:opacity-95 disabled:opacity-60 transition"
        >
          {loading ? '...' : mode === 'login' ? t.login : t.register}
        </button>

        {mode === 'login' && (
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogle}
            className="w-full py-3 rounded-2xl border border-pink-200 bg-pink-50/50 hover:bg-pink-50 text-sm font-semibold transition"
          >
            {t.continueGoogle}
          </button>
        )}
      </form>

      <div className="text-center mt-4">
        <button
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="text-sm font-semibold text-rose-600 hover:underline"
        >
          {mode === 'login' ? t.noAccount : t.haveAccount}
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// DASHBOARD & MY CATS
// ============================================================================
const DashboardView: React.FC<{
  t: (typeof T)['en'];
  user: UserProfile;
  cats: CatProfile[];
  onCreateCat: () => void;
  onScanQr: () => void;
  onOpenCat: (catId: string) => void;
}> = ({ t, user, cats, onCreateCat, onScanQr, onOpenCat }) => {
  const recent = cats[0];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">
            {t.hello}, {user.fullName} 🐾
          </h2>
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100 text-rose-700 text-xs font-bold">
            <span>{t.userId}: {user.userId}</span>
            <span>•</span>
            <span>@{user.username}</span>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onScanQr}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pink-50 hover:bg-pink-100 text-rose-700 font-bold text-sm border border-pink-200 transition"
          >
            <QrCode className="w-4 h-4" />
            {t.scanQr}
          </button>
          <button
            onClick={onCreateCat}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm shadow-md shadow-pink-200 transition"
          >
            <Plus className="w-4 h-4" />
            {t.createCat}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-pink-50 to-white rounded-3xl p-5 border border-pink-100">
          <p className="text-xs font-semibold text-pink-900/60">{t.totalCats}</p>
          <p className="text-3xl font-extrabold text-rose-600 mt-1">{cats.length}</p>
        </div>
        <div className="bg-gradient-to-br from-rose-50 to-white rounded-3xl p-5 border border-pink-100">
          <p className="text-xs font-semibold text-pink-900/60">{t.verifiedDocs}</p>
          <p className="text-3xl font-extrabold text-rose-600 mt-1">
            {cats.reduce((acc, c) => acc + (c.documents?.length || 0), 0)}
          </p>
        </div>
      </div>

      {!recent ? (
        <div className="bg-white rounded-3xl p-8 border border-pink-100 text-center space-y-3 shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-full bg-pink-100 flex items-center justify-center text-rose-600">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold">{t.noCatsTitle}</h3>
          <p className="text-sm text-pink-900/65 max-w-md mx-auto">{t.noCatsSubtitle}</p>
          <button
            onClick={onCreateCat}
            className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm shadow-md shadow-pink-200"
          >
            <Plus className="w-4 h-4" />
            {t.registerFirstCat}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-pink-900/60">{t.recentCat}</h3>
          <CatSummaryCard cat={recent} t={t} onClick={() => onOpenCat(recent.catId)} />
        </div>
      )}
    </div>
  );
};

const MyCatsView: React.FC<{
  t: (typeof T)['en'];
  cats: CatProfile[];
  onCreateCat: () => void;
  onOpenCat: (id: string) => void;
}> = ({ t, cats, onCreateCat, onOpenCat }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-extrabold">{t.myCats}</h2>
      <button
        onClick={onCreateCat}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-rose-600 text-white text-sm font-bold shadow"
      >
        <Plus className="w-4 h-4" />
        {t.createCat}
      </button>
    </div>

    {cats.length === 0 ? (
      <div className="bg-white rounded-3xl p-8 border border-pink-100 text-center">
        <p className="text-sm text-pink-900/60">{t.noCatsTitle}</p>
      </div>
    ) : (
      <div className="grid sm:grid-cols-2 gap-4">
        {cats.map((cat) => (
          <CatSummaryCard key={cat.catId} cat={cat} t={t} onClick={() => onOpenCat(cat.catId)} />
        ))}
      </div>
    )}
  </div>
);

const CatSummaryCard: React.FC<{
  cat: CatProfile;
  t: (typeof T)['en'];
  onClick: () => void;
}> = ({ cat, t, onClick }) => (
  <button
    onClick={onClick}
    className="w-full text-left bg-white hover:bg-pink-50/40 rounded-3xl p-4 border border-pink-100 shadow-sm flex items-center gap-4 transition"
  >
    <img
      src={cat.photoUrl}
      alt={cat.catName}
      className="w-20 h-20 rounded-2xl object-cover bg-pink-100 shrink-0"
    />
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-lg font-bold truncate">{cat.catName}</h4>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pink-100 text-rose-700 shrink-0">
          {cat.documents?.length || 0} Docs
        </span>
      </div>
      <p className="text-xs font-bold text-rose-600 mt-0.5">
        {t.catId}: {cat.catId}
      </p>
      <p className="text-xs text-pink-900/65 mt-1 truncate">
        {cat.gender} • {cat.dateOfBirth} {cat.breed ? `• ${cat.breed}` : ''}
      </p>
    </div>
  </button>
);

// ============================================================================
// CREATE / EDIT CAT FORM (WITH OPTIONAL INITIAL CERTIFICATE/DOCUMENT UPLOAD)
// ============================================================================
const CatFormView: React.FC<{
  t: (typeof T)['en'];
  user: UserProfile;
  existingCat: CatProfile | null;
  onCancel: () => void;
  onSaved: (catId: string) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ t, user, existingCat, onCancel, onSaved, onToast }) => {
  const [catName, setCatName] = useState(existingCat?.catName || '');
  const [dob, setDob] = useState(existingCat?.dateOfBirth || '');
  const [gender, setGender] = useState<'Female' | 'Male'>(existingCat?.gender || 'Female');
  const [breed, setBreed] = useState(existingCat?.breed || '');
  const [color, setColor] = useState(existingCat?.color || '');
  const [description, setDescription] = useState(existingCat?.description || '');
  const [isPublic, setIsPublic] = useState(existingCat ? existingCat.isPublic : true);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState(existingCat?.photoUrl || '');

  // Optional immediate certificate/doc upload during creation
  const [initialDocFile, setInitialDocFile] = useState<File | null>(null);
  const [initialDocTitle, setInitialDocTitle] = useState('');
  const [initialDocCat, setInitialDocCat] = useState<DocCategory>('vaccination');

  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);

  const handlePhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !dob || (!photoPreview && !photoFile)) {
      onToast('Cat name, photo, and date of birth are required.', 'err');
      return;
    }

    setSaving(true);
    setProgress(5);
    try {
      let photoUrl = existingCat?.photoUrl || '';
      if (photoFile) {
        const path = `cats/${user.uid}/photo_${Date.now()}_${photoFile.name}`;
        photoUrl = await uploadFileWithProgress(path, photoFile, setProgress);
      }

      if (existingCat) {
        await updateDoc(doc(db, 'cats', existingCat.catId), {
          catName: catName.trim(),
          photoUrl,
          dateOfBirth: dob,
          gender,
          breed: breed.trim(),
          color: color.trim(),
          description: description.trim(),
          isPublic,
          updatedAt: serverTimestamp(),
        });
        onToast('Cat profile updated!');
        onSaved(existingCat.catId);
      } else {
        // Atomic Cat ID generation (separate counter from User IDs)
        const newCatId = await runTransaction(db, async (tx) => {
          const counterRef = doc(db, 'counters', 'catIds');
          const snap = await tx.get(counterRef);
          const nextSeq = ((snap.data()?.lastSequence as number) || 0) + 1;
          const generatedId = formatOliviaId(nextSeq);
          tx.set(counterRef, { lastSequence: nextSeq }, { merge: true });
          return generatedId;
        });

        const initialDocs: CatDocument[] = [];
        if (initialDocFile) {
          const docPath = `cats/${user.uid}/${newCatId}/docs/${Date.now()}_${initialDocFile.name}`;
          const fileUrl = await uploadFileWithProgress(docPath, initialDocFile, setProgress);
          initialDocs.push({
            id: `${Date.now()}`,
            title: initialDocTitle.trim() || initialDocFile.name,
            category: initialDocCat,
            fileUrl,
            fileName: initialDocFile.name,
            mimeType: initialDocFile.type || 'application/octet-stream',
            issuedDate: new Date().toISOString().slice(0, 10),
            uploadedAt: Date.now(),
          });
        }

        await runTransaction(db, async (tx) => {
          tx.set(doc(db, 'cats', newCatId), {
            catId: newCatId,
            ownerUid: user.uid,
            ownerName: user.fullName,
            ownerUsername: user.username,
            catName: catName.trim(),
            photoUrl,
            dateOfBirth: dob,
            gender,
            breed: breed.trim(),
            color: color.trim(),
            description: description.trim(),
            isPublic,
            documents: initialDocs,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });

        onToast(`Cat registered with ID ${newCatId}!`);
        onSaved(newCatId);
      }
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Failed to save cat.', 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-4 max-w-xl mx-auto"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">{existingCat ? t.editCat : t.createCat}</h2>
        <button type="button" onClick={onCancel} className="text-sm font-semibold text-rose-600">
          {t.back}
        </button>
      </div>

      {/* Photo Upload */}
      <label className="block cursor-pointer">
        <div className="h-48 rounded-2xl border-2 border-dashed border-pink-300 bg-pink-50/50 overflow-hidden flex flex-col items-center justify-center">
          {photoPreview ? (
            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center text-rose-600 gap-1.5">
              <Camera className="w-8 h-8" />
              <span className="text-sm font-semibold">{t.catPhoto} *</span>
            </div>
          )}
        </div>
        <input type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
      </label>

      {saving && (
        <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
          <div className="h-full bg-rose-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      <input
        required
        value={catName}
        onChange={(e) => setCatName(e.target.value)}
        placeholder={`${t.catName} *`}
        className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-pink-900/60 block mb-1">{t.dob} *</label>
          <input
            required
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full px-3 py-2.5 rounded-2xl border border-pink-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-pink-900/60 block mb-1">{t.gender} *</label>
          <div className="flex gap-2">
            {(['Female', 'Male'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`flex-1 py-2.5 rounded-2xl text-sm font-bold border transition ${
                  gender === g
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-pink-50 text-pink-900 border-pink-200'
                }`}
              >
                {g === 'Female' ? t.female : t.male}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <input
          value={breed}
          onChange={(e) => setBreed(e.target.value)}
          placeholder={t.breed}
          className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
        />
        <input
          value={color}
          onChange={(e) => setColor(e.target.value)}
          placeholder={t.color}
          className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
        />
      </div>

      <textarea
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={t.description}
        className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
      />

      {/* Optional Initial Certificate/Doc Attach when creating */}
      {!existingCat && (
        <div className="rounded-2xl bg-pink-50/70 border border-pink-200 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-700">
            <FileBadge className="w-4 h-4" />
            <span>{t.docsSection} (Optional)</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <select
              value={initialDocCat}
              onChange={(e) => setInitialDocCat(e.target.value as DocCategory)}
              className="px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold"
            >
              {(Object.keys(t.catCategories) as DocCategory[]).map((k) => (
                <option key={k} value={k}>
                  {t.catCategories[k]}
                </option>
              ))}
            </select>
            <input
              value={initialDocTitle}
              onChange={(e) => setInitialDocTitle(e.target.value)}
              placeholder={t.docTitle}
              className="px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-pink-200 text-xs font-bold text-rose-600 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{initialDocFile ? initialDocFile.name : t.chooseDocFile}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setInitialDocFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>
      )}

      <label className="flex items-center justify-between p-3 rounded-2xl bg-pink-50/60 border border-pink-100 cursor-pointer">
        <div>
          <p className="text-sm font-bold">{t.publicProfile}</p>
          <p className="text-xs text-pink-900/60">{t.publicDesc}</p>
        </div>
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="w-5 h-5 accent-rose-600"
        />
      </label>

      <button
        disabled={saving}
        type="submit"
        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold shadow-md shadow-pink-200 disabled:opacity-60"
      >
        {saving ? `${progress}%` : existingCat ? t.saveChanges : t.generateCatId}
      </button>
    </form>
  );
};

// ============================================================================
// CAT PROFILE + DOCUMENT UPLOAD + GENERATED CERTIFICATE CARD + GALLERY DOWNLOAD
// ============================================================================
const PublicOrDetailCatView: React.FC<{
  catId: string;
  currentUser: UserProfile | null;
  t: (typeof T)['en'];
  isPublicRoute: boolean;
  onBack: () => void;
  onEdit: (cat: CatProfile) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ catId, currentUser, t, isPublicRoute, onBack, onEdit, onToast }) => {
  const [cat, setCat] = useState<CatProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Document Upload Form State
  const [showDocUploader, setShowDocUploader] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocCategory>('vaccination');
  const [docDate, setDocDate] = useState(new Date().toISOString().slice(0, 10));
  const [docIssuer, setDocIssuer] = useState('');
  const [docFiles, setDocFiles] = useState<File[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docProgress, setDocProgress] = useState(0);

  // Certificate Export State
  const [downloadingCert, setDownloadingCert] = useState(false);

  // Real-time listener on single cat doc
  useEffect(() => {
    setLoading(true);
    const unsub = onSnapshot(
      doc(db, 'cats', catId),
      (snap) => {
        if (!snap.exists()) {
          setCat(null);
        } else {
          const d = snap.data();
          setCat({
            catId: snap.id,
            ownerUid: d.ownerUid || '',
            ownerName: d.ownerName || '',
            ownerUsername: d.ownerUsername || '',
            catName: d.catName || '',
            photoUrl: d.photoUrl || '',
            dateOfBirth: d.dateOfBirth || '',
            gender: d.gender || 'Female',
            breed: d.breed || '',
            color: d.color || '',
            description: d.description || '',
            isPublic: d.isPublic !== false,
            documents: Array.isArray(d.documents) ? d.documents : [],
          });
        }
        setLoading(false);
      },
      () => {
        setCat(null);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [catId]);

  useEffect(() => {
    QRCode.toDataURL(getCatPublicUrl(catId), {
      width: 240,
      margin: 1,
      color: { dark: '#2B1B22', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [catId]);

  const isOwner = Boolean(currentUser && cat && currentUser.uid === cat.ownerUid);

  const handleUploadDocuments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cat || !currentUser || docFiles.length === 0) {
      onToast('Please select at least one document image or PDF.', 'err');
      return;
    }

    setUploadingDoc(true);
    setDocProgress(5);
    try {
      const uploadedList: CatDocument[] = [];
      for (let i = 0; i < docFiles.length; i++) {
        const file = docFiles[i];
        const path = `cats/${cat.ownerUid}/${cat.catId}/docs/${Date.now()}_${file.name}`;
        const fileUrl = await uploadFileWithProgress(path, file, (p) => {
          const overall = Math.round(((i + p / 100) / docFiles.length) * 100);
          setDocProgress(overall);
        });
        uploadedList.push({
          id: `${Date.now()}_${i}`,
          title:
            docFiles.length === 1 && docTitle.trim()
              ? docTitle.trim()
              : docTitle.trim()
              ? `${docTitle.trim()} (${i + 1})`
              : file.name,
          category: docCategory,
          fileUrl,
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          issuedDate: docDate,
          issuer: docIssuer.trim(),
          uploadedAt: Date.now(),
        });
      }

      await updateDoc(doc(db, 'cats', cat.catId), {
        documents: [...(cat.documents || []), ...uploadedList],
        updatedAt: serverTimestamp(),
      });

      setDocTitle('');
      setDocIssuer('');
      setDocFiles([]);
      setShowDocUploader(false);
      onToast('Certificate / document uploaded and added to the Digital Certificate!');
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Upload failed.', 'err');
    } finally {
      setUploadingDoc(false);
      setDocProgress(0);
    }
  };

  const handleDeleteDocument = async (docItem: CatDocument) => {
    if (!cat || !isOwner) return;
    try {
      const remaining = (cat.documents || []).filter((d) => d.id !== docItem.id);
      await updateDoc(doc(db, 'cats', cat.catId), {
        documents: remaining,
        updatedAt: serverTimestamp(),
      });
      // Best-effort storage cleanup
      try {
        await deleteObject(storageRef(storage, docItem.fileUrl));
      } catch {
        // Ignore if URL cleanup isn't needed
      }
      onToast('Document removed.');
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Could not delete document.', 'err');
    }
  };

  // Download Generated Certificate Card directly to Device / Gallery (PWA + Web)
  const handleDownloadCertificate = async (preferShare = false) => {
    if (!cat) return;
    setDownloadingCert(true);
    try {
      const canvas = await renderCertificateCanvas(cat);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG'))), 'image/png', 1.0);
      });
      const fileName = `olivia-certificate-${cat.catId}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      const isIOS =
        typeof navigator !== 'undefined' &&
        (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
         (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

      const canShareFile =
        typeof navigator !== 'undefined' &&
        'canShare' in navigator &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if ((preferShare || isIOS) && canShareFile) {
        await navigator.share({
          files: [file],
          title: `${cat.catName} — OLIVIA Cat Certificate`,
          text: `Official OLIVIA Cat Certificate (ID: ${cat.catId})`,
        });
        onToast(t.certShared);
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        onToast(t.certDownloaded);
      }
    } catch (err: unknown) {
      // Ignore user-cancelled share dialog
      if ((err as { name?: string })?.name !== 'AbortError') {
        onToast(err instanceof Error ? err.message : 'Could not export certificate.', 'err');
      }
    } finally {
      setDownloadingCert(false);
    }
  };

  const handleShareProfile = async () => {
    if (!cat) return;
    const url = getCatPublicUrl(cat.catId);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${cat.catName} on OLIVIA`, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    onToast('Public cat profile link copied!');
  };

  const handleReport = async () => {
    if (!cat || !currentUser) return;
    const reason = window.prompt('Reason for reporting this public profile:');
    if (!reason || reason.trim().length < 3) return;
    await addDoc(collection(db, 'reports'), {
      catId: cat.catId,
      catName: cat.catName,
      reporterUid: currentUser.uid,
      reason: reason.trim(),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    onToast('Report submitted to OLIVIA admins.');
  };

  const handleDeleteCat = async () => {
    if (!cat || !isOwner) return;
    if (!window.confirm(`Delete ${cat.catName}? Cat ID ${cat.catId} will never be reused.`)) return;
    await deleteDoc(doc(db, 'cats', cat.catId));
    onToast('Cat profile deleted.');
    onBack();
  };

  if (loading) {
    return <div className="py-20 text-center text-sm text-pink-900/60">Loading cat profile...</div>;
  }

  if (!cat || (!cat.isPublic && !isOwner && currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin')) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-pink-100 text-center space-y-3">
        <p className="font-bold text-rose-600">Cat profile not found or set to private.</p>
        <button onClick={onBack} className="px-5 py-2.5 rounded-2xl bg-pink-100 text-rose-700 font-bold text-sm">
          {t.back}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-2xl bg-white border border-pink-200 text-sm font-bold text-rose-700"
        >
          ← {t.back}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleShareProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-pink-50 border border-pink-200 text-xs font-bold text-rose-700"
          >
            <Share2 className="w-3.5 h-3.5" />
            {t.shareProfile}
          </button>

          {isOwner ? (
            <>
              <button
                onClick={() => onEdit(cat)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-pink-200 text-xs font-bold"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {t.editCat}
              </button>
              <button
                onClick={handleDeleteCat}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.deleteCat}
              </button>
            </>
          ) : (
            currentUser && (
              <button
                onClick={handleReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-pink-200 text-xs font-bold text-pink-900/70"
              >
                <Flag className="w-3.5 h-3.5" />
                {t.reportProfile}
              </button>
            )
          )}
        </div>
      </div>

      {/* Cat Overview Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-pink-100 shadow-sm grid md:grid-cols-[240px_1fr] gap-6">
        <img
          src={cat.photoUrl}
          alt={cat.catName}
          className="w-full h-60 md:h-full rounded-2xl object-cover bg-pink-100"
        />
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-3xl font-extrabold">{cat.catName}</h2>
              <p className="text-sm font-bold text-rose-600">
                {t.catId}: {cat.catId}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-100 text-rose-700">
              {cat.isPublic ? t.publicBadge : t.privateBadge}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm pt-1">
            <div>
              <span className="text-xs text-pink-900/55 block">{t.dob}</span>
              <span className="font-semibold">{cat.dateOfBirth}</span>
            </div>
            <div>
              <span className="text-xs text-pink-900/55 block">{t.gender}</span>
              <span className="font-semibold">{cat.gender}</span>
            </div>
            {cat.breed && (
              <div>
                <span className="text-xs text-pink-900/55 block">{t.breed}</span>
                <span className="font-semibold">{cat.breed}</span>
              </div>
            )}
            {cat.color && (
              <div>
                <span className="text-xs text-pink-900/55 block">{t.color}</span>
                <span className="font-semibold">{cat.color}</span>
              </div>
            )}
            <div className="col-span-2">
              <span className="text-xs text-pink-900/55 block">{t.owner}</span>
              <span className="font-semibold">
                {cat.ownerName} (@{cat.ownerUsername})
              </span>
            </div>
          </div>

          {cat.description && (
            <p className="text-sm text-pink-900/75 bg-pink-50/60 p-3 rounded-2xl">{cat.description}</p>
          )}
        </div>
      </div>

      {/* 1. CERTIFICATES & DOCUMENTS UPLOAD SECTION */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-pink-100 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-100 text-rose-600">
              <Paperclip className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">{t.docsSection}</h3>
              <p className="text-xs text-pink-900/60">
                {cat.documents?.length || 0} {t.verifiedDocs.toLowerCase()}
              </p>
            </div>
          </div>

          {isOwner && !isPublicRoute && (
            <button
              onClick={() => setShowDocUploader((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-rose-600 text-white text-xs font-bold shadow-sm"
            >
              <Upload className="w-4 h-4" />
              {t.uploadDocBtn}
            </button>
          )}
        </div>

        {/* Upload Form */}
        {isOwner && showDocUploader && (
          <form
            onSubmit={handleUploadDocuments}
            className="rounded-2xl bg-pink-50/70 border border-pink-200 p-4 space-y-3"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-pink-900/70 block mb-1">{t.docCategory}</label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as DocCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 bg-white text-sm"
                >
                  {(Object.keys(t.catCategories) as DocCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {t.catCategories[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-pink-900/70 block mb-1">{t.docDate}</label>
                <input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-pink-200 bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder={t.docTitle}
                className="w-full px-3 py-2.5 rounded-xl border border-pink-200 bg-white text-sm"
              />
              <input
                value={docIssuer}
                onChange={(e) => setDocIssuer(e.target.value)}
                placeholder={t.docIssuer}
                className="w-full px-3 py-2.5 rounded-xl border border-pink-200 bg-white text-sm"
              />
            </div>

            <label className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-pink-300 bg-white text-sm font-bold text-rose-600 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {docFiles.length > 0
                  ? `${docFiles.length} file(s) selected: ${docFiles.map((f) => f.name).join(', ')}`
                  : t.chooseDocFile}
              </span>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                onChange={(e) => setDocFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>

            {uploadingDoc && (
              <div className="w-full h-2 rounded-full bg-pink-200 overflow-hidden">
                <div className="h-full bg-rose-600 transition-all" style={{ width: `${docProgress}%` }} />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDocUploader(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-pink-900/60"
              >
                Cancel
              </button>
              <button
                disabled={uploadingDoc}
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold disabled:opacity-60"
              >
                {uploadingDoc ? `${docProgress}%` : t.uploadDocBtn}
              </button>
            </div>
          </form>
        )}

        {/* Uploaded Documents List */}
        {!cat.documents || cat.documents.length === 0 ? (
          <p className="text-sm text-pink-900/60 bg-pink-50/40 rounded-2xl p-4">{t.noDocsYet}</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {cat.documents.map((docItem) => {
              const isImg = docItem.mimeType.startsWith('image/');
              return (
                <div
                  key={docItem.id}
                  className="rounded-2xl border border-pink-100 bg-pink-50/30 p-3 flex items-center gap-3"
                >
                  {isImg ? (
                    <img
                      src={docItem.fileUrl}
                      alt={docItem.title}
                      className="w-14 h-14 rounded-xl object-cover border border-pink-200 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate">{docItem.title}</p>
                    <p className="text-[11px] text-rose-700 font-semibold">
                      {t.catCategories[docItem.category] || docItem.category}
                    </p>
                    <p className="text-[11px] text-pink-900/55">
                      {docItem.issuedDate} {docItem.issuer ? `• ${docItem.issuer}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={docItem.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-white border border-pink-200 text-rose-600 hover:bg-pink-50"
                      title="Open Document"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    {isOwner && (
                      <button
                        onClick={() => handleDeleteDocument(docItem)}
                        className="p-2 rounded-xl bg-white border border-pink-200 text-rose-500 hover:bg-rose-50"
                        title="Remove Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2 & 3. GENERATED OLIVIA DIGITAL CAT CERTIFICATE CARD + DOWNLOAD TO GALLERY */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">{t.certSection}</h3>
              <p className="text-xs text-pink-900/60">{t.certSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={downloadingCert}
              onClick={() => handleDownloadCertificate(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white text-sm font-bold shadow-md shadow-pink-200 hover:opacity-95 disabled:opacity-60 transition"
            >
              <Download className="w-4 h-4" />
              {downloadingCert ? t.downloading : t.downloadCert}
            </button>
            <button
              disabled={downloadingCert}
              onClick={() => handleDownloadCertificate(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-pink-200 text-rose-700 text-sm font-bold hover:bg-pink-50 disabled:opacity-60 transition"
            >
              <Share2 className="w-4 h-4" />
              {t.shareCert}
            </button>
          </div>
        </div>

        {/* Clean Visual Certificate Card */}
        <div className="relative rounded-[28px] p-1.5 bg-gradient-to-br from-rose-500 via-pink-400 to-amber-400 shadow-xl shadow-pink-200/60">
          <div className="rounded-[24px] bg-gradient-to-br from-white via-pink-50/60 to-rose-50 p-5 sm:p-7 border-2 border-amber-200/80 space-y-6">
            {/* Certificate Header */}
            <div className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white text-rose-600 flex items-center justify-center shadow">
                  <PawPrint className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span className="text-xs font-bold uppercase tracking-widest text-pink-100">
                      OLIVIA PET REGISTRY
                    </span>
                  </div>
                  <h4 className="text-lg sm:text-xl font-extrabold tracking-tight">
                    {t.certSection}
                  </h4>
                  <p className="text-xs text-pink-100">
                    {t.certNumber}: OLV-CERT-{cat.catId}
                  </p>
                </div>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-white text-center shadow-sm">
                <span className="text-[10px] font-bold uppercase tracking-wider text-pink-900/60 block">
                  {t.catId}
                </span>
                <span className="text-lg font-extrabold text-rose-600">{cat.catId}</span>
              </div>
            </div>

            {/* Certificate Body */}
            <div className="grid md:grid-cols-[190px_1fr_140px] gap-5 items-center">
              <div className="mx-auto md:mx-0">
                <div className="p-1.5 rounded-3xl bg-gradient-to-br from-pink-300 to-amber-300 shadow">
                  <img
                    src={cat.photoUrl}
                    alt={cat.catName}
                    className="w-44 h-44 rounded-[20px] object-cover bg-white"
                  />
                </div>
              </div>

              <div className="space-y-3 text-center md:text-left">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-pink-900/55">
                    Certified Cat Identity
                  </p>
                  <h5 className="text-2xl sm:text-3xl font-extrabold text-[#2B1B22]">{cat.catName}</h5>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <span className="text-[11px] text-pink-900/55 block">{t.dob}</span>
                    <span className="font-bold">{cat.dateOfBirth}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-pink-900/55 block">{t.gender}</span>
                    <span className="font-bold">{cat.gender}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-pink-900/55 block">{t.breed}</span>
                    <span className="font-bold">{cat.breed || 'Domestic Cat'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-pink-900/55 block">{t.owner}</span>
                    <span className="font-bold truncate block">{cat.ownerName}</span>
                  </div>
                </div>
              </div>
              {/* QR Verification Seal */}
              <div className="flex flex-col items-center justify-center bg-white rounded-2xl p-3 border border-pink-100 shadow-sm mx-auto">
                {qrDataUrl && <img src={qrDataUrl} alt="Certificate QR" className="w-28 h-28" />}
                <span className="mt-1 text-[10px] font-extrabold text-rose-600 tracking-wider">
                  SCAN TO VERIFY
                </span>
              </div>
            </div>

            {/* Verified Documents Strip inside Certificate */}
            <div className="rounded-2xl bg-white/90 border border-pink-100 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {t.verifiedDocs} ({cat.documents?.length || 0})
                </span>
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  OLIVIA VERIFIED
                </span>
              </div>
              {cat.documents && cat.documents.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {cat.documents.map((d) => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 border border-pink-200 text-xs font-semibold text-[#2B1B22]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {d.title}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-pink-900/60">
                  Identity verified by OLIVIA • Upload vaccination or health documents above to display badges here.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// LIVE QR SCANNER VIEW (jsQR + getUserMedia)
// ============================================================================
const QrScannerView: React.FC<{
  t: (typeof T)['en'];
  onValidCatId: (catId: string) => void;
}> = ({ t, onValidCatId }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let rafId = 0;
    let active = true;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (!active || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const tick = () => {
          if (!active) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (!paused && video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: 'dontInvert',
              });
              if (code?.data) {
                const catId = extractValidCatIdFromQr(code.data);
                if (catId) {
                  setPaused(true);
                  onValidCatId(catId);
                  return;
                } else {
                  setPaused(true);
                  setError(t.invalidQr);
                }
              }
            }
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setError('Camera access denied or unavailable. Please allow camera permission.');
      }
    }

    startCamera();
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [onValidCatId, paused, t.invalidQr]);

  return (
    <div className="max-w-md mx-auto space-y-4 text-center">
      <h2 className="text-2xl font-extrabold">{t.scannerTitle}</h2>
      <p className="text-sm text-pink-900/65">{t.scannerHint}</p>

      <div className="relative rounded-3xl overflow-hidden border-4 border-rose-500 bg-black aspect-square shadow-lg">
        <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
        <canvas ref={canvasRef} className="hidden" />
        <div className="absolute inset-8 border-2 border-white/70 rounded-2xl pointer-events-none" />
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl space-y-2">
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setPaused(false);
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
          >
            {t.scanAgain}
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// USER PROFILE VIEW
// ============================================================================
const UserProfileView: React.FC<{
  t: (typeof T)['en'];
  user: UserProfile;
  cats: CatProfile[];
  onOpenCat: (catId: string) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ t, user, cats, onOpenCat, onToast }) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadFileWithProgress(
        `users/${user.uid}/avatar_${Date.now()}_${file.name}`,
        file,
        () => {}
      );
      await updateDoc(doc(db, 'users', user.uid), { profilePhotoUrl: url });
      onToast('Profile photo updated!');
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Photo update failed.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      onToast('Full name must be at least 2 characters.', 'err');
      return;
    }
    setSaving(true);
    try {
      const nextUsername = username.trim();
      if (nextUsername !== user.username) {
        if (!/^[a-zA-Z0-9_]{3,24}$/.test(nextUsername)) {
          throw new Error('Username must be 3-24 characters (letters, numbers, _).');
        }
        await runTransaction(db, async (tx) => {
          const newLower = nextUsername.toLowerCase();
          const newRef = doc(db, 'usernames', newLower);
          const snap = await tx.get(newRef);
          if (snap.exists() && snap.data().uid !== user.uid) {
            throw new Error('Username is already taken.');
          }
          if (user.usernameLowercase && user.usernameLowercase !== newLower) {
            tx.delete(doc(db, 'usernames', user.usernameLowercase));
          }
          tx.set(newRef, { uid: user.uid, username: nextUsername });
          tx.update(doc(db, 'users', user.uid), {
            fullName: fullName.trim(),
            username: nextUsername,
            usernameLowercase: newLower,
          });
        });
      } else {
        await updateDoc(doc(db, 'users', user.uid), { fullName: fullName.trim() });
      }
      onToast('Profile saved!');
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Update failed.', 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm text-center space-y-3">
        <label className="relative inline-block cursor-pointer">
          {user.profilePhotoUrl ? (
            <img
              src={user.profilePhotoUrl}
              alt={user.fullName}
              className="w-24 h-24 rounded-full object-cover border-4 border-pink-200 mx-auto"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-pink-100 text-rose-600 flex items-center justify-center mx-auto">
              <User className="w-10 h-10" />
            </div>
          )}
          <span className="text-[11px] font-bold text-rose-600 block mt-1">Change Photo</span>
          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
        </label>

        <div>
          <p className="text-xs font-bold text-rose-600">
            {t.userId}: {user.userId}
          </p>
          <p className="text-xs text-pink-900/60">{user.email}</p>
          {(user.role === 'admin' || user.role === 'super_admin') && (
            <span className="mt-1.5 inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
              {user.role === 'super_admin' ? 'Super Admin' : 'Admin'}
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3 text-left pt-2">
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t.fullName}
            className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
          />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t.username}
            className="w-full px-4 py-3 rounded-2xl border border-pink-200 text-sm"
          />
          <button
            disabled={saving}
            type="submit"
            className="w-full py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm"
          >
            {saving ? '...' : t.saveProfile}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl p-5 border border-pink-100 space-y-2.5">
        <h3 className="font-bold text-sm">
          {t.myCats} ({cats.length})
        </h3>
        {cats.map((c) => (
          <button
            key={c.catId}
            onClick={() => onOpenCat(c.catId)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-pink-50/60 hover:bg-pink-100/60 text-sm font-semibold"
          >
            <span>{c.catName}</span>
            <span className="text-rose-600 font-bold">{c.catId}</span>
          </button>
        ))}
      </div>

      <button
        onClick={() => signOut(auth)}
        className="w-full py-3 rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 font-bold text-sm"
      >
        {t.logout}
      </button>
    </div>
  );
};

// ============================================================================
// ADMIN & SUPER ADMIN PANEL
// ============================================================================
const AdminPanelView: React.FC<{
  currentUser: UserProfile;
  onOpenCat: (catId: string) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ currentUser, onOpenCat, onToast }) => {
  const isSuper = currentUser.uid === SUPER_ADMIN_UID || currentUser.role === 'super_admin';
  const isAdmin = isSuper || currentUser.role === 'admin';

  const [tab, setTab] = useState<'users' | 'cats' | 'reports'>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [cats, setCats] = useState<CatProfile[]>([]);
  const [reports, setReports] = useState<CatReport[]>([]);
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [uSnap, cSnap, rSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'cats'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'))),
      ]);
      setUsers(
        uSnap.docs.map((d) => ({
          uid: d.id,
          userId: d.data().userId || '',
          fullName: d.data().fullName || '',
          username: d.data().username || '',
          usernameLowercase: d.data().usernameLowercase || '',
          email: d.data().email || '',
          profilePhotoUrl: d.data().profilePhotoUrl || '',
          role: d.id === SUPER_ADMIN_UID ? 'super_admin' : d.data().role || 'member',
        }))
      );
      setCats(
        cSnap.docs.map((d) => ({
          catId: d.id,
          ownerUid: d.data().ownerUid || '',
          ownerName: d.data().ownerName || '',
          ownerUsername: d.data().ownerUsername || '',
          catName: d.data().catName || '',
          photoUrl: d.data().photoUrl || '',
          dateOfBirth: d.data().dateOfBirth || '',
          gender: d.data().gender || 'Female',
          breed: d.data().breed || '',
          color: d.data().color || '',
          description: d.data().description || '',
          isPublic: d.data().isPublic !== false,
          documents: d.data().documents || [],
        }))
      );
      setReports(
        rSnap.docs.map((d) => ({
          reportId: d.id,
          catId: d.data().catId || '',
          catName: d.data().catName || '',
          reporterUid: d.data().reporterUid || '',
          reason: d.data().reason || '',
          status: d.data().status || 'open',
        }))
      );
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Admin load failed.', 'err');
    }
  }, [isAdmin, onToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isAdmin) {
    return <div className="p-8 text-center font-bold text-rose-600">Access Denied</div>;
  }

  const handleSetRole = async (targetUid: string, role: 'admin' | 'member') => {
    if (!isSuper || targetUid === SUPER_ADMIN_UID) return;
    await updateDoc(doc(db, 'users', targetUid), { role });
    onToast(`Updated user role to ${role}`);
    loadData();
  };

  const q = search.trim().toLowerCase();
  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          !q ||
          u.fullName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.userId.includes(q)
      ),
    [users, q]
  );
  const filteredCats = useMemo(
    () =>
      cats.filter(
        (c) => !q || c.catName.toLowerCase().includes(q) || c.catId.includes(q)
      ),
    [cats, q]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-extrabold text-rose-700">
          {isSuper ? 'Super Admin Panel' : 'Admin Panel'}
        </h2>
        <div className="flex gap-2 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-pink-100 text-rose-700">Users: {users.length}</span>
          <span className="px-3 py-1 rounded-full bg-pink-100 text-rose-700">Cats: {cats.length}</span>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            Open Reports: {reports.filter((r) => r.status === 'open').length}
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        {(['users', 'cats', 'reports'] as const).map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold capitalize ${
              tab === tb ? 'bg-rose-600 text-white' : 'bg-white border border-pink-200'
            }`}
          >
            {tb}
          </button>
        ))}
      </div>

      {tab !== 'reports' && (
        <div className="relative">
          <Search className="w-4 h-4 text-pink-900/40 absolute left-3.5 top-3.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, username, or ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-pink-200 text-sm"
          />
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-2.5">
          {filteredUsers.map((u) => (
            <div
              key={u.uid}
              className="bg-white rounded-2xl p-4 border border-pink-100 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold">{u.fullName}</p>
                <p className="text-xs text-pink-900/60">
                  @{u.username} • ID: {u.userId} • Role: <strong className="text-rose-600">{u.role}</strong>
                </p>
              </div>
              {isSuper && u.uid !== SUPER_ADMIN_UID && (
                <button
                  onClick={() => handleSetRole(u.uid, u.role === 'admin' ? 'member' : 'admin')}
                  className="px-3.5 py-1.5 rounded-xl bg-pink-50 border border-pink-200 text-xs font-bold text-rose-700"
                >
                  {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'cats' && (
        <div className="space-y-2.5">
          {filteredCats.map((c) => (
            <div
              key={c.catId}
              className="bg-white rounded-2xl p-4 border border-pink-100 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <button onClick={() => onOpenCat(c.catId)} className="font-bold text-rose-700 hover:underline">
                  {c.catName} ({c.catId})
                </button>
                <p className="text-xs text-pink-900/60">
                  Owner: @{c.ownerUsername} • Public: {String(c.isPublic)} • Docs: {c.documents?.length || 0}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await updateDoc(doc(db, 'cats', c.catId), { isPublic: !c.isPublic });
                    loadData();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-pink-50 text-xs font-bold text-rose-700"
                >
                  {c.isPublic ? 'Hide' : 'Show'}
                </button>
                <button
                  onClick={async () => {
                    await deleteDoc(doc(db, 'cats', c.catId));
                    onToast('Cat profile deleted.');
                    loadData();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 text-xs font-bold text-rose-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-2.5">
          {reports.map((r) => (
            <div key={r.reportId} className="bg-white rounded-2xl p-4 border border-pink-100 space-y-2">
              <div className="flex items-center justify-between">
                <button onClick={() => onOpenCat(r.catId)} className="font-bold text-rose-700 hover:underline">
                  {r.catName} ({r.catId})
                </button>
                <span className="text-xs font-bold uppercase text-amber-700">{r.status}</span>
              </div>
              <p className="text-xs text-pink-900/75">{r.reason}</p>
                    {r.status === 'open' && (
                      <button
                        onClick={async () => {
                          await updateDoc(doc(db, 'reports', r.reportId), { status: 'resolved' });
                          loadData();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };
