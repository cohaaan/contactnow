import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config';

// Collection references
const contactsRef = collection(db, 'contacts');
const customFieldsRef = collection(db, 'customFields');

// Contact Services
export const contactServices = {
  // Create a new contact
  createContact: async (contactData: any) => {
    try {
      // Validate required fields
      if (!contactData.name || !contactData.email) {
        throw new Error('Name and email are required fields');
      }

      // Format the data
      const formattedData = {
        ...contactData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      // Add the document
      const docRef = await addDoc(contactsRef, formattedData);
      console.log('Contact created with ID:', docRef.id);
      
      // Return the created contact with its ID
      return { 
        id: docRef.id, 
        ...contactData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    } catch (error) {
      console.error('Error creating contact:', error);
      throw error;
    }
  },

  // Get all contacts
  getAllContacts: async () => {
    try {
      const q = query(contactsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Convert Timestamps to Dates
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
        const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
        
        return {
          id: doc.id,
          ...data,
          createdAt,
          updatedAt
        };
      });
    } catch (error) {
      console.error('Error getting contacts:', error);
      throw error;
    }
  },

  // Get a single contact by ID
  getContactById: async (id: string) => {
    try {
      const docRef = doc(contactsRef, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Convert Timestamps to Dates
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
        const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
        
        return {
          id: docSnap.id,
          ...data,
          createdAt,
          updatedAt
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting contact:', error);
      throw error;
    }
  },

  // Update a contact
  updateContact: async (id: string, contactData: any) => {
    try {
      const docRef = doc(contactsRef, id);
      const formattedData = {
        ...contactData,
        updatedAt: serverTimestamp()
      };
      
      await updateDoc(docRef, formattedData);
      console.log('Contact updated successfully:', id);
      
      return {
        id,
        ...contactData,
        updatedAt: new Date()
      };
    } catch (error) {
      console.error('Error updating contact:', error);
      throw error;
    }
  },

  // Delete a contact
  deleteContact: async (id: string) => {
    try {
      const docRef = doc(contactsRef, id);
      await deleteDoc(docRef);
      console.log('Contact deleted successfully:', id);
      return true;
    } catch (error) {
      console.error('Error deleting contact:', error);
      throw error;
    }
  },

  // Search contacts
  searchContacts: async (searchTerm: string) => {
    try {
      const q = query(
        contactsRef,
        where('name', '>=', searchTerm),
        where('name', '<=', searchTerm + '\uf8ff'),
        orderBy('name')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Convert Timestamps to Dates
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
        const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
        
        return {
          id: doc.id,
          ...data,
          createdAt,
          updatedAt
        };
      });
    } catch (error) {
      console.error('Error searching contacts:', error);
      throw error;
    }
  }
};

// Custom Fields Services
export const customFieldServices = {
  // Create a new custom field
  createCustomField: async (fieldData: any) => {
    try {
      if (!fieldData.name || !fieldData.type) {
        throw new Error('Name and type are required fields');
      }

      const docRef = await addDoc(customFieldsRef, {
        ...fieldData,
        createdAt: serverTimestamp()
      });
      
      return { id: docRef.id, ...fieldData };
    } catch (error) {
      console.error('Error creating custom field:', error);
      throw error;
    }
  },

  // Get all custom fields
  getAllCustomFields: async () => {
    try {
      const querySnapshot = await getDocs(customFieldsRef);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
        
        return {
          id: doc.id,
          ...data,
          createdAt
        };
      });
    } catch (error) {
      console.error('Error getting custom fields:', error);
      throw error;
    }
  },

  // Update a custom field
  updateCustomField: async (id: string, fieldData: any) => {
    try {
      const docRef = doc(customFieldsRef, id);
      await updateDoc(docRef, fieldData);
      return { id, ...fieldData };
    } catch (error) {
      console.error('Error updating custom field:', error);
      throw error;
    }
  },

  // Delete a custom field
  deleteCustomField: async (id: string) => {
    try {
      const docRef = doc(customFieldsRef, id);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting custom field:', error);
      throw error;
    }
  }
};

// Types
export interface Contact {
  id?: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  accountId: string;
  notes: string;
  customFields: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CustomField {
  id?: string;
  name: string;
  type: string;
  format: string;
  createdAt?: Date;
}
