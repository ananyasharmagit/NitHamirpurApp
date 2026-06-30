import { db } from "../firebase";
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where
} from "firebase/firestore";

// Generate a URL-safe slug ID from text
export const slugify = (text) =>
  text.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]/g, "");

// Generate unique ID
export const uid = () => Math.random().toString(36).slice(2, 9);

// ── Subject Firestore CRUD ──────────────────────────────

// Fetch all subjects from Firestore
export const getSubjects = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "subjects"));
    const subjects = [];
    querySnapshot.forEach((doc) => {
      subjects.push({ id: doc.id, ...doc.data() });
    });
    return subjects;
  } catch (error) {
    console.error("Error fetching subjects: ", error);
    return [];
  }
};

// Fetch a single subject by its ID (slug)
export const getSubjectById = async (id) => {
  try {
    const docRef = doc(db, "subjects", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching subject: ", error);
    return null;
  }
};

// Add a new subject to Firestore
export const addSubject = async (subject) => {
  try {
    // We use the generated slug as the document ID
    await setDoc(doc(db, "subjects", subject.id), subject);
  } catch (error) {
    console.error("Error adding subject: ", error);
    throw error;
  }
};

// Update an existing subject
export const updateSubject = async (id, updatedSubject) => {
  try {
    const docRef = doc(db, "subjects", id);
    await updateDoc(docRef, updatedSubject);
  } catch (error) {
    console.error("Error updating subject: ", error);
    throw error;
  }
};

// Delete a subject
export const deleteSubject = async (id) => {
  try {
    await deleteDoc(doc(db, "subjects", id));
  } catch (error) {
    console.error("Error deleting subject: ", error);
    throw error;
  }
};
