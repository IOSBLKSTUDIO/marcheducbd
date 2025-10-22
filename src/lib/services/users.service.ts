import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '@/types';

export const createUserProfile = async (
  uid: string,
  email: string,
  role: 'customer' | 'admin' = 'customer',
  firstName?: string,
  lastName?: string
): Promise<void> => {
  const userRef = doc(db, 'users', uid);

  const profileData: any = {
    uid,
    email,
    role,
    createdAt: serverTimestamp(),
    preferences: {
      emailNewsletter: true,
      emailPromotions: true,
      emailNewProducts: true,
      smsNotifications: false,
    },
  };

  if (firstName) {
    profileData.firstName = firstName;
  }

  if (lastName) {
    profileData.lastName = lastName;
  }

  await setDoc(userRef, profileData);
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }

  return null;
};

export const updateUserProfile = async (
  uid: string,
  updates: Partial<Pick<UserProfile, 'firstName' | 'lastName' | 'displayName' | 'phone' | 'preferences'>>
): Promise<void> => {
  const userRef = doc(db, 'users', uid);

  await updateDoc(userRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

export const isAdmin = async (uid: string): Promise<boolean> => {
  const profile = await getUserProfile(uid);
  return profile?.role === 'admin';
};

export const getAllUsers = async (): Promise<UserProfile[]> => {
  const usersRef = collection(db, 'users');
  const snapshot = await getDocs(usersRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as UserProfile[];
};
