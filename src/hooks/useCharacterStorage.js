import { useState, useEffect, useRef, useCallback } from 'react';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { sanitizeForFirestore, createCharacterFromSystem } from '../utils/characterPersistence';
import {
  isLegacyCharacterRecord,
  getLegacyCharacterSummary,
  downloadLegacyCharacter,
} from '../utils/legacyCharacterExport';

const LOCAL_CHARS_KEY = 'ttrpg_guest_characters';
const LOCAL_ACTIVE_ID_KEY = 'ttrpg_guest_active_id';

const normalizeCharacterRecord = (char, fallbackSystemId) => {
  if (!char || typeof char !== 'object') return char;
  return {
    ...char,
    systemId: char.systemId || fallbackSystemId,
    identity: {
      characterName:
        char.identity?.characterName ||
        char.characterName ||
        char.header?.name ||
        'Unnamed Adventurer',
      portraitUrl: char.identity?.portraitUrl || char.portraitUrl || '',
    },
  };
};

const readGuestCharacters = (fallbackSystemId) => {
  try {
    const raw = localStorage.getItem(LOCAL_CHARS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const activeOnly = parsed.filter((c) => !isLegacyCharacterRecord(c));
        if (activeOnly.length > 0) {
          return activeOnly.map((c) => normalizeCharacterRecord(c, fallbackSystemId));
        }
      }
    }
  } catch {
    // Ignore corrupted localStorage payloads
  }
  return [];
};

const readGuestLegacyCharacters = () => {
  try {
    const raw = localStorage.getItem(LOCAL_CHARS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((c) => isLegacyCharacterRecord(c))
          .map((c, idx) => getLegacyCharacterSummary(c, c.id || `local_legacy_${idx}`));
      }
    }
  } catch {
    // Ignore corrupted localStorage payloads
  }
  return [];
};

const readRawLegacyRecords = () => {
  try {
    const raw = localStorage.getItem(LOCAL_CHARS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((c) => isLegacyCharacterRecord(c)) : [];
  } catch {
    return [];
  }
};

const writeGuestCharacters = (list, activeId = null) => {
  try {
    const legacyRecords = readRawLegacyRecords();
    localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify([...list, ...legacyRecords]));
    if (activeId) {
      localStorage.setItem(LOCAL_ACTIVE_ID_KEY, activeId);
    }
  } catch {
    // Ignore storage quota errors
  }
};

const clearGuestStorage = () => {
  try {
    const legacyRecords = readRawLegacyRecords();
    if (legacyRecords.length > 0) {
      localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(legacyRecords));
    } else {
      localStorage.removeItem(LOCAL_CHARS_KEY);
    }
    localStorage.removeItem(LOCAL_ACTIVE_ID_KEY);
  } catch {
    // Ignore storage access errors
  }
};

/**
 * Manages character persistence in localStorage for guests and Firestore for
 * authenticated users, automatically migrating guest characters on sign-in.
 *
 * @param {Object|null} currentUser - Authenticated Firebase user or null.
 * @param {Object} systemRegistry - Map of { [systemId]: systemConfigJson }.
 * @param {Object} fallbackCharacter - Default seed character when storage is empty.
 */
export const useCharacterStorage = (currentUser, systemRegistry = {}) => {
  const defaultSystemId = Object.keys(systemRegistry)[0] || 'generic5e_v2';
  const [isStorageReady, setIsStorageReady] = useState(() => !currentUser?.uid);

  const [characters, setCharacters] = useState(() => readGuestCharacters(defaultSystemId));

  const [activeCharacterId, setActiveCharacterId] = useState(() => {
    const initialList = readGuestCharacters(defaultSystemId);
    const savedActiveId = localStorage.getItem(LOCAL_ACTIVE_ID_KEY);
    if (savedActiveId && initialList.some((c) => c.characterId === savedActiveId)) {
      return savedActiveId;
    }
    return initialList[0]?.characterId || null;
  });

  const [characterData, setCharacterDataState] = useState(() => {
    const initialList = readGuestCharacters(defaultSystemId);
    const savedActiveId = localStorage.getItem(LOCAL_ACTIVE_ID_KEY);
    return initialList.find((c) => c.characterId === savedActiveId) || initialList[0] || null;
  });

  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  const isRemoteSyncRef = useRef(false);
  const saveTimerRef = useRef(null);
  const previousUidRef = useRef(currentUser?.uid || null);

  const [legacyCharacters, setLegacyCharacters] = useState([]);
  const getActiveIdStorageKey = (uid) => (uid ? `ttrpg_active_id_${uid}` : LOCAL_ACTIVE_ID_KEY);
  // 1. Handle Sign-In Migration, Firestore Subscription, and Sign-Out Reset
  useEffect(() => {
    const uid = currentUser?.uid || null;
    const prevUid = previousUidRef.current;
    previousUidRef.current = uid;

    // Guest mode (signed out)
    if (!uid) {
      setSaveStatus('idle');
      setIsStorageReady(true);
      const localLegacy = readGuestLegacyCharacters();
      setLegacyCharacters(localLegacy);

      if (prevUid) {
        const guestList = readGuestCharacters(defaultSystemId);
        const nextActive = guestList[0] || null;
        isRemoteSyncRef.current = true;
        setCharacters(guestList);
        setActiveCharacterId(nextActive?.characterId || null);
        setCharacterDataState(nextActive);
      }
      return undefined;
    }

    let isCancelled = false;
    let unsubscribeSnapshot = () => {};
    setIsStorageReady(false);

    const initCloudSync = async () => {
      setSaveStatus('saving');
      let preferredActiveId = localStorage.getItem(LOCAL_ACTIVE_ID_KEY);

      // Step A: Migrate all localStorage characters (v2 AND legacy) into Firestore
      let remainingLocalLegacy = readGuestLegacyCharacters();
      try {
        const rawGuest = localStorage.getItem(LOCAL_CHARS_KEY);
        const guestChars = rawGuest ? JSON.parse(rawGuest) : [];

        if (Array.isArray(guestChars) && guestChars.length > 0) {
          const validGuestChars = guestChars.filter((c) => !isLegacyCharacterRecord(c));
          const legacyGuestChars = guestChars.filter((c) => isLegacyCharacterRecord(c));
          const batch = writeBatch(db);
          let hasWrites = false;

          validGuestChars.forEach((char) => {
            const charId =
              char.characterId || `char_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            const charRef = doc(db, 'users', uid, 'characters', charId);
            batch.set(
              charRef,
              sanitizeForFirestore({
                ...char,
                characterId: charId,
                updatedAt: serverTimestamp(),
              }),
              { merge: true },
            );
            hasWrites = true;
          });

          legacyGuestChars.forEach((legacyChar, idx) => {
            const legacyId =
              legacyChar.id || legacyChar.characterId || `legacy_${Date.now()}_${idx}`;
            const legacyRef = doc(db, 'users', uid, 'characters', legacyId);
            batch.set(
              legacyRef,
              sanitizeForFirestore({
                ...legacyChar,
                id: legacyId,
                updatedAt: serverTimestamp(),
              }),
              { merge: true },
            );
            hasWrites = true;
          });

          if (hasWrites) {
            await batch.commit();
            if (!preferredActiveId && validGuestChars.length > 0) {
              preferredActiveId = validGuestChars[0].characterId || null;
            }
          }

          // Clear localStorage only after the Firestore commit succeeds
          localStorage.removeItem(LOCAL_CHARS_KEY);
          localStorage.removeItem(LOCAL_ACTIVE_ID_KEY);
          remainingLocalLegacy = [];
        }
      } catch (err) {
        console.error('Failed to migrate local characters to Firestore:', err);
        // Leave localStorage untouched so nothing is lost on a failed upload
      }

      if (isCancelled) return;

      // Step B: Subscribe to the user's cloud character collection
      const charsColRef = collection(db, 'users', uid, 'characters');

      unsubscribeSnapshot = onSnapshot(
        charsColRef,
        (snapshot) => {
          const activeDocs = [];
          const cloudLegacyDocs = [];

          snapshot.docs.forEach((docSnap) => {
            const raw = { ...docSnap.data(), id: docSnap.id };
            if (isLegacyCharacterRecord(raw)) {
              cloudLegacyDocs.push(getLegacyCharacterSummary(raw, docSnap.id));
            } else {
              activeDocs.push(
                normalizeCharacterRecord({ ...raw, characterId: docSnap.id }, defaultSystemId),
              );
            }
          });

          // Combine cloud legacy saves with any local-only legacy saves
          const seenLegacyIds = new Set(cloudLegacyDocs.map((c) => c.id));
          const mergedLegacy = [
            ...cloudLegacyDocs,
            ...remainingLocalLegacy.filter((c) => !seenLegacyIds.has(c.id)),
          ];
          setLegacyCharacters(mergedLegacy);

          if (activeDocs.length === 0) {
            setCharacters([]);
            setActiveCharacterId(null);
            setCharacterDataState(null);
            setSaveStatus('saved');
            setIsStorageReady(true);
            return;
          }

          setCharacters(activeDocs);
          setSaveStatus('saved');
          setIsStorageReady(true);

          setActiveCharacterId((currentActiveId) => {
            const storedUserActiveId = localStorage.getItem(getActiveIdStorageKey(uid));
            const candidateId = preferredActiveId || currentActiveId || storedUserActiveId;
            preferredActiveId = null;

            const exists = activeDocs.some((c) => c.characterId === candidateId);
            const nextId = exists ? candidateId : activeDocs[0].characterId;
            const nextDoc = activeDocs.find((c) => c.characterId === nextId);
            localStorage.setItem(getActiveIdStorageKey(uid), nextId);

            if (nextDoc) {
              isRemoteSyncRef.current = true;
              setCharacterDataState(nextDoc);
            }

            return nextId;
          });
        },
        (err) => {
          console.error('Firestore character sync error:', err);
          setSaveStatus('error');
        },
      );
    };

    initCloudSync();

    return () => {
      isCancelled = true;
      unsubscribeSnapshot();
    };
  }, [currentUser?.uid, defaultSystemId, systemRegistry]);
  // 2. Wrapped setter so local mutations trigger debounced auto-save
  const setCharacterData = useCallback((updater) => {
    isRemoteSyncRef.current = false;
    setCharacterDataState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  // 3. Debounced auto-save (Firestore when signed in, localStorage when guest)
  useEffect(() => {
    if (!characterData?.characterId) return;

    setCharacters((prev) =>
      prev.map((c) => (c.characterId === characterData.characterId ? characterData : c)),
    );

    if (isRemoteSyncRef.current) {
      isRemoteSyncRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    setSaveStatus('saving');

    saveTimerRef.current = setTimeout(async () => {
      try {
        if (currentUser?.uid) {
          const charRef = doc(
            db,
            'users',
            currentUser.uid,
            'characters',
            characterData.characterId,
          );
          await setDoc(
            charRef,
            sanitizeForFirestore({
              ...characterData,
              updatedAt: serverTimestamp(),
            }),
            { merge: true },
          );
        } else {
          setCharacters((latestList) => {
            writeGuestCharacters(latestList, characterData.characterId);
            return latestList;
          });
        }
        setSaveStatus('saved');
      } catch (err) {
        console.error('Auto-save failed:', err);
        setSaveStatus('error');
      }
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [characterData, currentUser?.uid]);

  // 4. Select active character (persists selection in guest mode too)
  const selectCharacter = useCallback(
    (charId) => {
      const found = characters.find((c) => c.characterId === charId);
      if (!found) return;

      isRemoteSyncRef.current = true;
      setActiveCharacterId(charId);
      setCharacterDataState(found);

      localStorage.setItem(getActiveIdStorageKey(currentUser?.uid), charId);

      if (!currentUser?.uid) {
        writeGuestCharacters(characters, charId);
      }
    },
    [characters, currentUser?.uid],
  );

  // 5. Create new character for a chosen system (Firestore or localStorage)
  const createCharacter = useCallback(
    async (systemId, characterName = '', randomizedData = null) => {
      const targetConfig = systemRegistry[systemId] || systemRegistry[defaultSystemId];
      const newChar = createCharacterFromSystem(targetConfig, characterName, randomizedData);

      if (currentUser?.uid) {
        const charRef = doc(db, 'users', currentUser.uid, 'characters', newChar.characterId);
        await setDoc(
          charRef,
          sanitizeForFirestore({
            ...newChar,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }),
        );
      } else {
        const nextList = [newChar, ...characters];
        setCharacters(nextList);
        writeGuestCharacters(nextList, newChar.characterId);
      }

      isRemoteSyncRef.current = true;
      setActiveCharacterId(newChar.characterId);
      setCharacterDataState(newChar);
      localStorage.setItem(getActiveIdStorageKey(currentUser?.uid), newChar.characterId);
      return newChar;
    },
    [currentUser?.uid, systemRegistry, defaultSystemId, characters],
  );

  // 6. Delete character (Firestore or localStorage)
  const deleteCharacter = useCallback(
    async (charId) => {
      if (currentUser?.uid) {
        const charRef = doc(db, 'users', currentUser.uid, 'characters', charId);
        await deleteDoc(charRef);
      } else {
        const remaining = characters.filter((c) => c.characterId !== charId);
        const nextActive = activeCharacterId === charId ? remaining[0] || null : characterData;

        isRemoteSyncRef.current = true;
        setCharacters(remaining);
        setActiveCharacterId(nextActive?.characterId || null);
        setCharacterDataState(nextActive);

        if (remaining.length > 0) {
          writeGuestCharacters(remaining, nextActive?.characterId);
        } else {
          clearGuestStorage();
        }
      }
    },
    [characters, currentUser?.uid, activeCharacterId, characterData],
  );

  const exportLegacyCharacter = useCallback(
    (legacyId, format = 'md') => {
      const found = legacyCharacters.find((c) => c.id === legacyId);
      if (!found) return;
      downloadLegacyCharacter(found.rawRecord, format);
    },
    [legacyCharacters],
  );

  const deleteLegacyCharacter = useCallback(
    async (legacyId) => {
      let foundInLocal = false;
      try {
        const rawGuest = localStorage.getItem(LOCAL_CHARS_KEY);
        const parsedGuest = rawGuest ? JSON.parse(rawGuest) : [];
        if (Array.isArray(parsedGuest)) {
          const filtered = parsedGuest.filter((c, idx) => {
            const id = c.id || c.characterId || `local_legacy_${idx}`;
            const matches = isLegacyCharacterRecord(c) && id === legacyId;
            if (matches) foundInLocal = true;
            return !matches;
          });
          if (foundInLocal) {
            if (filtered.length > 0) {
              localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(filtered));
            } else {
              localStorage.removeItem(LOCAL_CHARS_KEY);
            }
          }
        }
      } catch {
        // Ignore storage errors
      }

      if (currentUser?.uid) {
        const charRef = doc(db, 'users', currentUser.uid, 'characters', legacyId);
        await deleteDoc(charRef);
      }

      setLegacyCharacters((prev) => prev.filter((c) => c.id !== legacyId));
    },
    [currentUser?.uid],
  );

  const activeSystemConfig =
    systemRegistry[characterData?.systemId] || systemRegistry[defaultSystemId];

  const characterList = characters.map((c) => ({
    id: c.characterId,
    name: c.identity?.characterName || 'Unnamed Adventurer',
    systemName: systemRegistry[c.systemId]?.systemMetadata?.name || c.systemId || '',
  }));

  return {
    characterList,
    activeCharacterId,
    characterData,
    setCharacterData,
    activeSystemConfig,
    saveStatus,
    selectCharacter,
    createCharacter,
    deleteCharacter,
    legacyCharacters,
    exportLegacyCharacter,
    deleteLegacyCharacter,
    isStorageReady,
  };
};
