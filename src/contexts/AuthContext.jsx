import React, { useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = React.createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncUserDocument = async (user, displayNameOverride = null) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const resolvedName = (displayNameOverride ?? user.displayName ?? '').trim();

    const payload = {
      email: user.email,
      lastLogin: serverTimestamp(),
    };

    if (resolvedName) {
      payload.displayName = resolvedName;
    }

    await setDoc(userRef, payload, { merge: true });
  };

  const signup = async (email, password, username) => {
    const cleanName = username?.trim();
    if (!cleanName) {
      throw new Error('Please choose a username.');
    }

    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: cleanName });
    await syncUserDocument(credential.user, cleanName);

    setCurrentUser({
      ...credential.user,
      displayName: cleanName,
    });

    return credential;
  };

  const login = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await syncUserDocument(credential.user);
    return credential;
  };

  const updateUsername = async (username) => {
    const cleanName = username?.trim();
    if (!cleanName) {
      throw new Error('Username cannot be empty.');
    }
    if (!auth.currentUser) {
      throw new Error('No authenticated user found.');
    }

    await updateProfile(auth.currentUser, { displayName: cleanName });
    await syncUserDocument(auth.currentUser, cleanName);

    setCurrentUser({
      ...auth.currentUser,
      displayName: cleanName,
    });
  };

  const logout = () => signOut(auth);

  const resetPassword = (email) => sendPasswordResetEmail(auth, email);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    user: currentUser,
    login,
    signup,
    logout,
    resetPassword,
    updateUsername,
    loading,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
