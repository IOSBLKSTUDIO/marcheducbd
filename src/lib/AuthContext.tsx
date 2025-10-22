'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import {
  User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import { notifications } from '@mantine/notifications';
import { createUserProfile, getUserProfile } from './services/users.service';
import { initializeLoyalty } from './services/loyalty.service';
import { UserProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (mounted) {
        setUser(firebaseUser);

        // Désabonner de l'ancien snapshot si existant
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = null;
        }

        if (firebaseUser) {
          // Écouter les changements du profil utilisateur en temps réel
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          unsubscribeProfile = onSnapshot(
            userDocRef,
            (docSnapshot) => {
              if (mounted) {
                if (docSnapshot.exists()) {
                  const data = docSnapshot.data();
                  console.log('👤 Profil utilisateur chargé:', {
                    uid: docSnapshot.id,
                    email: data.email,
                    role: data.role,
                    hasRole: !!data.role,
                  });
                  setUserProfile({
                    uid: docSnapshot.id,
                    email: data.email,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    displayName: data.displayName,
                    phone: data.phone,
                    role: data.role,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate(),
                    loyaltyPoints: data.loyaltyPoints,
                    loyaltyTier: data.loyaltyTier,
                    totalPointsEarned: data.totalPointsEarned,
                    preferences: data.preferences,
                  } as UserProfile);
                } else {
                  console.log('⚠️ Document utilisateur n\'existe pas');
                  setUserProfile(null);
                }
                // Ne mettre loading à false qu'APRÈS avoir chargé (ou tenté de charger) le profil
                setLoading(false);
              }
            },
            (error) => {
              console.error('Error listening to user profile:', error);
              if (mounted) {
                setLoading(false);
              }
            }
          );
        } else {
          setUserProfile(null);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      notifications.show({
        title: 'Connexion réussie',
        message: 'Bienvenue !',
        color: 'green',
      });
    } catch (error: any) {
      console.error('Error signing in:', error);
      notifications.show({
        title: 'Erreur de connexion',
        message: error.message || 'Email ou mot de passe incorrect',
        color: 'red',
      });
      throw error;
    }
  };

  const signUp = async (email: string, password: string, firstName?: string, lastName?: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Créer le profil utilisateur dans Firestore avec le rôle 'customer'
      await createUserProfile(userCredential.user.uid, email, 'customer', firstName, lastName);

      // Initialiser le système de fidélité avec 10 points de bienvenue
      await initializeLoyalty(userCredential.user.uid);

      notifications.show({
        title: 'Compte créé',
        message: 'Bienvenue ! Vous avez reçu 10 points de bienvenue 🎁',
        color: 'green',
      });
    } catch (error: any) {
      console.error('Error signing up:', error);
      notifications.show({
        title: 'Erreur de création',
        message: error.message || 'Une erreur est survenue',
        color: 'red',
      });
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      notifications.show({
        title: 'Déconnexion',
        message: 'Vous avez été déconnecté',
        color: 'blue',
      });
    } catch (error: any) {
      console.error('Error signing out:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la déconnexion',
        color: 'red',
      });
      throw error;
    }
  };

  const isAdmin = userProfile?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signIn, signUp, signOut, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
