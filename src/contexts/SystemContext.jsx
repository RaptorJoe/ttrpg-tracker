import React, { createContext, useRef, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../firebase';
import { doc, onSnapshot, setDoc, getDoc, collection, deleteDoc } from 'firebase/firestore';
import { generateNewCharacter } from '../utils/characterHelper';
import { customSystemPack as vagabondSystemPack } from '../systems/vagabond.js';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { downloadFile } from '../utils/csvHelper';

const systemModules = import.meta.glob('../systems/*.js');
export const SystemContext = createContext();

export const SystemProvider = ({ children }) => {
  const { currentUser, loading } = useAuth();

  // --- Core App State ---
  const [systemConfig, setSystemConfig] = useState(vagabondSystemPack.config);
  const [calculations, setCalculations] = useState(() => vagabondSystemPack.calculations);
  const defaultSystem = 'vagabond';
  const [currentSystemName, setCurrentSystemName] = useState(defaultSystem);
  const [character, setCharacter] = useState(null);
  const [savedCharacters, setSavedCharacters] = useState([]);
  const [activeCharacterId, setActiveCharacterId] = useLocalStorage('activeCharacterId', null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const savedCharactersRef = useRef(savedCharacters);
  useEffect(() => {
    savedCharactersRef.current = savedCharacters;
  }, [savedCharacters]);
  const loadBlankCharacter = useCallback(() => {
    // This function creates a blank, un-rolled character
    const config = vagabondSystemPack.config;
    const calculations = vagabondSystemPack.calculations;

    const newChar = generateNewCharacter(
      config,
      calculations,
      null // <-- No random data
    );

    setCharacter(newChar);
    setSystemConfig(config);
    setCalculations(() => calculations);
    setCurrentSystemName(defaultSystem);
    setActiveCharacterId(null);
  }, []);

  // --- Unified Character and System Loader ---
  const loadCharacterAndSystem = useCallback(
    async (charData, charId) => {
      if (!charData) {
        // If no character data, create a fresh ROLLED one

        const config = vagabondSystemPack.config;
        const calculations = vagabondSystemPack.calculations;
        let randomData = null;
        let rollResultString = '';

        // Run the randomization logic
        if (calculations.randomizeNewCharacter) {
          try {
            randomData = calculations.randomizeNewCharacter(config);
            const { rollResults } = randomData;
            rollResultString = `
Random Character Roll Results:
------------------------------
Ancestry (d12): Rolled ${rollResults.ancestryRoll} -> ${rollResults.ancestryResult}
Class (d66):    Rolled ${rollResults.classRoll} -> ${rollResults.classResult}
Stats (d12):    Rolled ${rollResults.statsRoll} -> [${rollResults.statsResult}]
              `.trim();
          } catch (error) {
            console.error('Failed to randomize initial character, creating blank instead:', error);
            // Fallback to null randomData, which generateNewCharacter handles
            randomData = null;
          }
        }

        // Generate the new character, passing in the random data
        const newChar = generateNewCharacter(config, calculations, randomData);

        // Add the note and show the alert if randomization worked
        if (randomData && rollResultString) {
          const newNote = {
            id: Date.now() - 1,
            content: rollResultString,
          };
          newChar.notes.unshift(newNote); // Add to the front of the notes

          const alertString = `${rollResultString}\n\nA note with this info has been added to your Notes tab.`;
          alert(alertString);
        }

        // Set all the default states
        setCharacter(newChar);
        setSystemConfig(config);
        setCalculations(() => calculations);
        setCurrentSystemName(defaultSystem);
        setActiveCharacterId(null);
        return;
      }

      const systemName = charData.systemName || defaultSystem;
      const systemPath = `../systems/${systemName}.js`;

      // Set character and system config first for immediate UI update
      setCharacter(charData.characterData);
      setCurrentSystemName(systemName);
      setActiveCharacterId(charId);

      // Then, load the correct calculation module
      try {
        const module = await systemModules[systemPath]();
        const systemPack = module[Object.keys(module)[0]];
        const loadedConfig = { ...vagabondSystemPack.config, ...systemPack.config };
        setSystemConfig(loadedConfig);
        setCalculations(() => systemPack.calculations || vagabondSystemPack.calculations);
      } catch (error) {
        console.error(
          `Could not load system module for '${systemName}'. Using default calculations.`,
          error
        );
        setCalculations(() => vagabondSystemPack.calculations);
      }
    },
    [loadBlankCharacter]
  );

  // --- Debug function to switch systems directly ---
  const debugSwitchSystem = async (systemPath) => {
    try {
      console.log(`[DevTools] Switching to ${systemPath} (No Fallback)...`);
      const module = await systemModules[systemPath]();
      // Get the main export (e.g., customSystemPack or dnd5eConfig)
      const exportKey = Object.keys(module)[0];
      const loadedModule = module[exportKey];

      // Determine structure: Is it a "Pack" { config, calculations } or just a Config object?
      let newConfig = {};
      let newCalculations = null;

      if (loadedModule.config) {
        // It's a System Pack (like vagabond.js)
        newConfig = loadedModule.config;
        newCalculations = loadedModule.calculations;
      } else {
        // It's likely just a Config object (legacy or simple file)
        newConfig = loadedModule;
        // No calculations found, so it will be null (this will likely break the app, which is what you want to test!)
      }

      // 1. Force the Config (No merge with default)
      setSystemConfig(newConfig);

      // 2. Force the Calculations (No fallback)
      setCalculations(() => newCalculations);

      // 3. Update System Name
      const name = systemPath.split('/').pop().replace('.js', '');
      setCurrentSystemName(name);

      console.log(`[DevTools] Successfully loaded ${name}.`);
      alert(`Switched to system: ${name}\nNote: If this system is incomplete, the app may crash.`);
    } catch (error) {
      console.error('[DevTools] Failed to switch system:', error);
      alert(`Error loading system: ${error.message}`);
    }
  };

  // EFFECT 1: Load saved character list
  useEffect(() => {
    if (loading) return;
    let unsubscribe = () => {};
    if (currentUser) {
      const collectionRef = collection(db, 'users', currentUser.uid, 'characters');
      unsubscribe = onSnapshot(collectionRef, (snapshot) => {
        const chars = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setSavedCharacters(chars);
      });
    } else {
      setSavedCharacters(JSON.parse(localStorage.getItem('savedCharacters')) || []);
    }
    return unsubscribe;
  }, [currentUser, loading]);

  // EFFECT 2: Load the active character on initial page load
  useEffect(() => {
    if (loading || !isInitialLoad) return;

    const loadInitialCharacter = async () => {
      if (activeCharacterId) {
        if (currentUser) {
          const docRef = doc(db, 'users', currentUser.uid, 'characters', activeCharacterId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            await loadCharacterAndSystem(docSnap.data(), activeCharacterId);
          } else {
            // Character not found in Firestore, create new
            await loadCharacterAndSystem(null);
          }
        } else {
          // Guest user
          const localChars = JSON.parse(localStorage.getItem('savedCharacters')) || [];
          const charToLoad = localChars.find((c) => c.id === activeCharacterId);
          await loadCharacterAndSystem(charToLoad, activeCharacterId);
        }
      } else {
        // No active character, load a fresh one
        await loadCharacterAndSystem(null);
      }
      setIsInitialLoad(false); // Mark initial load as complete
    };

    loadInitialCharacter();
  }, [currentUser, loading, activeCharacterId, isInitialLoad, loadCharacterAndSystem]);

  // EFFECT 3: Auto-save the active character
  useEffect(() => {
    if (!character || isInitialLoad) return;

    const handler = setTimeout(() => {
      const characterName = character.header.name || 'Unnamed Character';
      const saveData = {
        characterName,
        systemName: currentSystemName,
        characterData: character,
        lastModified: Date.now(),
      };

      if (activeCharacterId) {
        if (currentUser) {
          const charRef = doc(db, 'users', currentUser.uid, 'characters', activeCharacterId);
          setDoc(charRef, saveData, { merge: true });
        } else {
          // Use REF here to avoid dependency loop
          const updatedList = savedCharactersRef.current.map((sc) =>
            sc.id === activeCharacterId ? { ...sc, ...saveData, id: activeCharacterId } : sc
          );
          setSavedCharacters(updatedList);
          localStorage.setItem('savedCharacters', JSON.stringify(updatedList));
        }
      } else {
        const newCharId = String(Date.now());
        const newSaveData = { ...saveData, id: newCharId };

        if (currentUser) {
          const charRef = doc(db, 'users', currentUser.uid, 'characters', newCharId);
          setDoc(charRef, newSaveData);
        } else {
          // Use REF here
          const updatedList = [...savedCharactersRef.current, newSaveData];
          setSavedCharacters(updatedList);
          localStorage.setItem('savedCharacters', JSON.stringify(updatedList));
        }
        setActiveCharacterId(newCharId);
      }
    }, 1500);

    return () => clearTimeout(handler);
  }, [
    character,
    currentSystemName,
    activeCharacterId,
    currentUser,
    isInitialLoad,
    setActiveCharacterId,
  ]);

  // EFFECT 4: Handle deleted active character
  useEffect(() => {
    // Don't run this on the initial load; useEffect 2 handles that.
    if (isInitialLoad || loading) return;

    // If we have an active ID, check if it's still valid
    if (activeCharacterId) {
      const isActiveCharPresent = savedCharacters.some((c) => c.id === activeCharacterId);

      if (!isActiveCharPresent) {
        // The active character was just deleted
        if (savedCharacters.length > 0) {
          // Load the first available character
          loadCharacterAndSystem(savedCharacters[0], savedCharacters[0].id);
        } else {
          // No characters left, load a blank (non-rolled) one
          loadBlankCharacter();
        }
      }
    }
  }, [
    savedCharacters,
    activeCharacterId,
    isInitialLoad,
    loading,
    loadCharacterAndSystem,
    loadBlankCharacter,
  ]);

  // --- HANDLER FUNCTIONS ---

  const createNewCharacter = async (systemName, systemPath, randomize = false) => {
    if (window.confirm('Are you sure? Unsaved changes to the current character will be lost.')) {
      const module = await systemModules[systemPath]();
      const systemPack = module[Object.keys(module)[0]];
      const newConfig = { ...vagabondSystemPack.config, ...systemPack.config };
      const newCalculations = systemPack.calculations || vagabondSystemPack.calculations;

      let randomData = null;
      let rollResultString = '';
      if (randomize && newCalculations.randomizeNewCharacter) {
        try {
          randomData = newCalculations.randomizeNewCharacter(newConfig);
          const { rollResults } = randomData;
          // Using template literals for easy formatting
          rollResultString = `
Random Character Roll Results:
------------------------------
Ancestry (d12): Rolled ${rollResults.ancestryRoll} -> ${rollResults.ancestryResult}
Class (d66):    Rolled ${rollResults.classRoll} -> ${rollResults.classResult}
Stats (d12):    Rolled ${rollResults.statsRoll} -> [${rollResults.statsResult}]
                    `.trim(); // trim() removes leading/trailing whitespace
        } catch (error) {
          console.error('Failed to randomize character, creating blank instead:', error);
        }
      }

      const newChar = generateNewCharacter(newConfig, newCalculations, randomData);

      if (randomData && rollResultString) {
        // 1. Create the new note object
        const newNote = {
          id: Date.now() - 1, // Ensure unique ID
          content: rollResultString,
        };
        // 2. Prepend the new note to the notes array
        newChar.notes.unshift(newNote);

        // 3. Show the alert to the user
        const alertString = `${rollResultString}\n\nA note with this info has been added to your Notes tab.`;
        alert(alertString);
      }

      const newCharId = String(Date.now());
      const charName = randomData
        ? `${randomData.ancestry} ${randomData.className}`
        : 'New Character';

      const saveData = {
        id: newCharId,
        characterName: charName,
        systemName,
        characterData: newChar,
      };

      if (currentUser) {
        const charRef = doc(db, 'users', currentUser.uid, 'characters', newCharId);
        await setDoc(charRef, saveData);
      } else {
        const updatedChars = [...savedCharacters, saveData];
        setSavedCharacters(updatedChars);
        localStorage.setItem('savedCharacters', JSON.stringify(updatedChars));
      }

      await loadCharacterAndSystem(saveData, newCharId);
    }
  };

  const deleteCharacter = async (charIdToDelete) => {
    if (window.confirm(`Are you sure you want to permanently delete this character?`)) {
      if (currentUser) {
        await deleteDoc(doc(db, 'users', currentUser.uid, 'characters', charIdToDelete));
      } else {
        const updatedChars = savedCharacters.filter((c) => c.id !== charIdToDelete);
        setSavedCharacters(updatedChars);
        localStorage.setItem('savedCharacters', JSON.stringify(updatedChars));
      }
    }
  };

  /**
   * Exports the currently active character as a .json file
   */
  const exportCharacter = () => {
    if (!character) {
      alert('No active character to export.');
      return;
    }
    const characterName = character.header.name || 'Unnamed Character';
    const fileName = `${characterName.replace(/\s+/g, '_')}_${currentSystemName}.json`;

    // Create the export object
    const exportData = {
      characterName: character.header.name || 'Unnamed Character',
      systemName: currentSystemName,
      characterData: character,
      // Note: We don't export 'id' for a single file
      // to encourage cloning on import.
    };

    downloadFile(fileName, JSON.stringify(exportData, null, 2), 'application/json');
  };

  /**
   * Exports all characters from the savedCharacters list as a single .json file
   */
  const exportAllCharacters = () => {
    if (savedCharacters.length === 0) {
      alert('No saved characters to export.');
      return;
    }
    // The savedCharacters array is already in the correct format
    downloadFile(
      'all_characters.json',
      JSON.stringify(savedCharacters, null, 2),
      'application/json'
    );
  };

  /**
   * Imports one or more characters from a .json file
   */
  const importCharacters = async (fileContent) => {
    try {
      const data = JSON.parse(fileContent);
      // Ensure data is always an array
      const charactersToImport = Array.isArray(data) ? data : [data];

      if (charactersToImport.length === 0) {
        alert('No characters found in file.');
        return;
      }

      const importedCharsData = [];
      let firstImportedId = null;
      let firstImportedData = null;

      for (const [index, char] of charactersToImport.entries()) {
        // Basic validation
        if (!char.characterName || !char.systemName || !char.characterData) {
          console.warn('Skipping invalid character object:', char);
          continue;
        }

        // Generate a new, unique ID for the imported character
        const newCharId = String(Date.now() + index);

        const saveData = {
          id: newCharId,
          characterName: char.characterName,
          systemName: char.systemName,
          characterData: char.characterData,
        };

        importedCharsData.push(saveData);

        if (currentUser) {
          // Save to Firestore for logged-in user
          await setDoc(doc(db, 'users', currentUser.uid, 'characters', newCharId), saveData);
        }

        if (index === 0) {
          firstImportedId = newCharId;
          firstImportedData = saveData;
        }
      }

      if (!currentUser) {
        // Guest user: Update local storage
        const updatedChars = [...savedCharacters, ...importedCharsData];
        setSavedCharacters(updatedChars);
        localStorage.setItem('savedCharacters', JSON.stringify(updatedChars));
      }

      // Load the first character that was successfully imported
      if (firstImportedData) {
        await loadCharacterAndSystem(firstImportedData, firstImportedId);
      }
      alert(`Successfully imported ${importedCharsData.length} character(s)!`);
    } catch (error) {
      console.error('Failed to import characters:', error);
      alert('Failed to import file. Make sure it is a valid character JSON file.');
    }
  };

  const value = {
    systemConfig,
    setSystemConfig,
    calculations,
    currentSystemName,
    character,
    setCharacter,
    savedCharacters,
    activeCharacterId,
    setActiveCharacterId,
    availableSystems: Object.keys(systemModules),
    loadCharacter: (charId) => {
      const charToLoad = savedCharacters.find((c) => c.id === charId);
      if (charToLoad) {
        loadCharacterAndSystem(charToLoad, charId);
      }
    },
    createNewCharacter,
    deleteCharacter,
    exportCharacter,
    exportAllCharacters,
    importCharacters,
    debugSwitchSystem,
  };

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
};

export const useSystem = () => {
  return useContext(SystemContext);
};
