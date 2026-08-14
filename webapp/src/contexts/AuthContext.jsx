import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { EMPTY_VAULT, EMPTY_PROFILE } from '../lib/companyData';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [companyId, setCompanyId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper: Create Company and User Docs for new signups
  const initializeNewUser = async (user, displayName) => {
    // 1. Generate new company ID
    const newCompanyRef = doc(collection(db, 'companies'));
    const newCompanyId = newCompanyRef.id;

    // 2. Create the company document
    await setDoc(newCompanyRef, {
      ownerUid: user.uid,
      name: "My Company",
      profile: EMPTY_PROFILE,
      vault: EMPTY_VAULT,
      created_at: new Date().toISOString()
    });

    // 3. Create the user document
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      displayName: displayName || user.displayName || 'User',
      companyId: newCompanyId,
      created_at: new Date().toISOString()
    });

    return newCompanyId;
  };

  async function signup(email, password, displayName) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await initializeNewUser(result.user, displayName);
    return result;
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    
    // Check if user doc exists
    const userDocRef = doc(db, 'users', result.user.uid);
    const userDocSnap = await getDoc(userDocRef);
    
    if (!userDocSnap.exists()) {
      await initializeNewUser(result.user, result.user.displayName);
    }
    return result;
  }

  function logout() {
    return signOut(auth);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch custom user doc to get companyId
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);
        
        if (userDocSnap.exists()) {
          setCompanyId(userDocSnap.data().companyId);
          setCurrentUser({ ...user, ...userDocSnap.data() });
        } else {
          // Fallback if they somehow got created without a doc
          setCurrentUser(user);
        }
      } else {
        setCurrentUser(null);
        setCompanyId(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    companyId,
    login,
    signup,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
