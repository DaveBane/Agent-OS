/**
 * Appwrite Client Configuration
 * Provides initialized clients and helper functions for authentication, database, and storage
 */

import { Client, Account, Databases, Storage, ID, Query } from "appwrite";
import pako from "pako";

// Initialize Appwrite Client
const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID);

// Service instances
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Database and Collection IDs
export const DATABASE_ID = "nexus_os_prod";
export const COLLECTIONS = {
  USER_PROFILES: "user_profiles",
  APPS: "apps",
  APP_VERSIONS: "app_versions",
  CANVAS_CONVERSATIONS: "canvas_conversations",
  CANVAS_MESSAGES: "canvas_messages",
  STORE_RATINGS: "store_ratings",
  STORE_COMMENTS: "store_comments",
  APP_INSTALLATIONS: "app_installations",
  REPORTED_CONTENT: "reported_content",
};

export const BUCKET_ID = "nexus_storage";

// Helper: Generate unique IDs
export { ID, Query };

// ==================== AUTH HELPERS ====================

/**
 * Create new account with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} name - User name
 * @returns {Promise<Object>} User object
 */
export async function createAccount(email, password, name) {
  return await account.create(ID.unique(), email, password, name);
}

/**
 * Send numeric OTP to verify user's email (Appwrite Email Token flow)
 * @param {string} userId - Target user ID (returned from account.create)
 * @param {string} email - User email address
 * @returns {Promise<Object>} Email token metadata
 */
export async function sendVerificationOTP(userId, email) {
  if (!userId || !email) {
    throw new Error("Missing user ID or email for verification.");
  }

  return await account.createEmailToken({ userId, email });
}

/**
 * Confirm email verification by exchanging OTP for a session
 * @param {string} userId - User ID tied to the OTP
 * @param {string} secret - 6-digit OTP code from the email
 * @returns {Promise<Object>} Newly created session
 */
export async function confirmEmailVerification(userId, secret) {
  if (!userId || !secret) {
    throw new Error("Missing user ID or verification code.");
  }

  return await account.createSession({ userId, secret });
}

/**
 * Login with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} Session object
 */
export async function login(email, password) {
  return await account.createEmailPasswordSession(email, password);
}

/**
 * Create Magic URL session (passwordless link sent to email)
 * @param {string} email - User email
 * @param {string} redirectUrl - URL to redirect after clicking magic link
 * @returns {Promise<Object>} Token object
 */
export async function createMagicURL(email, redirectUrl) {
  return await account.createMagicURLToken(ID.unique(), email, redirectUrl);
}

/**
 * Get current user session
 * @returns {Promise<Object|null>} Current user or null if not authenticated
 */
export async function getCurrentUser() {
  try {
    return await account.get();
  } catch (error) {
    return null;
  }
}

/**
 * Get current active session
 * @returns {Promise<Object|null>} Current session or null
 */
export async function getCurrentSession() {
  try {
    return await account.getSession("current");
  } catch (error) {
    return null;
  }
}

/**
 * Logout current session
 * @returns {Promise<void>}
 */
export async function logout() {
  return await account.deleteSession("current");
}

/**
 * Update user email
 * @param {string} email - New email
 * @param {string} password - Current password for verification
 * @returns {Promise<Object>}
 */
export async function updateEmail(email, password) {
  return await account.updateEmail(email, password);
}

/**
 * Update user name
 * @param {string} name - New name
 * @returns {Promise<Object>}
 */
export async function updateName(name) {
  return await account.updateName(name);
}

// ==================== USER PROFILE HELPERS ====================

/**
 * Get user profile from database
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} User profile or null if not found
 */
export async function getUserProfile(userId) {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      [Query.equal("userId", userId), Query.limit(1)]
    );
    return response.documents[0] || null;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
}

/**
 * Create user profile in database
 * @param {Object} profileData - Profile data (userId, username, displayName, etc.)
 * @returns {Promise<Object>} Created profile document
 */
export async function createUserProfile(profileData) {
  return await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.USER_PROFILES,
    ID.unique(),
    profileData
  );
}

/**
 * Update user profile in database
 * @param {string} documentId - Profile document ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated profile document
 */
export async function updateUserProfile(documentId, updates) {
  return await databases.updateDocument(
    DATABASE_ID,
    COLLECTIONS.USER_PROFILES,
    documentId,
    updates
  );
}

/**
 * Get or create user profile (auto-sync on login)
 * @param {Object} user - Appwrite user object
 * @returns {Promise<Object>} User profile document
 */
export async function getOrCreateUserProfile(user) {
  const existingProfile = await getUserProfile(user.$id);

  if (existingProfile) {
    return existingProfile;
  }

  // Create new profile with defaults
  return await createUserProfile({
    userId: user.$id,
    username: user.email?.split("@")[0] || `user_${user.$id.slice(0, 8)}`,
    displayName: user.name || "Nexus User",
    avatar: "",
    bio: "",
    websiteUrl: "",
    githubUrl: "",
    twitterUrl: "",
    totalAppsPublished: 0,
    totalDownloads: 0,
    averageRating: 0,
  });
}

// ==================== CANVAS CONVERSATION HELPERS ====================

/**
 * Get user's Canvas conversations
 * @param {string} userId - User ID
 * @returns {Promise<Array>} List of conversations
 */
export async function getUserConversations(userId) {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      [Query.equal("userId", userId), Query.orderDesc("$createdAt")]
    );
    return response.documents;
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return [];
  }
}

/**
 * Create new Canvas conversation
 * @param {Object} conversationData - { userId, title, model }
 * @returns {Promise<Object>} Created conversation document
 */
export async function createConversation(conversationData) {
  return await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    ID.unique(),
    {
      conversationId: ID.unique(),
      messageCount: 0,
      ...conversationData,
    }
  );
}

/**
 * Get messages for a conversation
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Array>} List of messages
 */
export async function getConversationMessages(conversationId) {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      [
        Query.equal("conversationId", conversationId),
        Query.orderAsc("$createdAt"),
      ]
    );
    return response.documents;
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
}

/**
 * Add message to conversation
 * @param {Object} messageData - { conversationId, userId, role, content, generatedCode?, codePreview? }
 * @returns {Promise<Object>} Created message document
 */
export async function addMessage(messageData) {
  return await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_MESSAGES,
    ID.unique(),
    {
      messageId: ID.unique(),
      ...messageData,
    }
  );
}

/**
 * Update conversation message count
 * @param {string} conversationDocId - Conversation document ID
 * @param {number} increment - Number to increment by (usually 1)
 * @returns {Promise<Object>} Updated conversation
 */
export async function incrementMessageCount(conversationDocId, increment = 1) {
  const conversation = await databases.getDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    conversationDocId
  );
  return await databases.updateDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    conversationDocId,
    { messageCount: conversation.messageCount + increment }
  );
}

// ==================== STORAGE HELPERS ====================

/**
 * Upload file to storage
 * @param {File} file - File object to upload
 * @param {string} prefix - Folder prefix (e.g., 'avatars/', 'app-code/')
 * @returns {Promise<Object>} Uploaded file object
 */
export async function uploadFile(file, prefix = "") {
  const fileId = `${prefix}${ID.unique()}`;
  return await storage.createFile(BUCKET_ID, fileId, file);
}

/**
 * Get file preview URL
 * @param {string} fileId - File ID
 * @returns {string} Preview URL
 */
export function getFilePreview(fileId, width = 200, height = 200) {
  return storage.getFilePreview(BUCKET_ID, fileId, width, height);
}

/**
 * Get file view URL
 * @param {string} fileId - File ID
 * @returns {string} View URL
 */
export function getFileView(fileId) {
  return storage.getFileView(BUCKET_ID, fileId);
}

/**
 * Get file download URL
 * @param {string} fileId - File ID
 * @returns {string} Download URL
 */
export function getFileDownload(fileId) {
  return storage.getFileDownload(BUCKET_ID, fileId);
}

/**
 * Delete file from storage
 * @param {string} fileId - File ID
 * @returns {Promise<void>}
 */
export async function deleteFile(fileId) {
  return await storage.deleteFile(BUCKET_ID, fileId);
}

// ==================== CODE COMPRESSION HELPERS ====================

/**
 * Compress HTML/code string for database storage
 * Uses gzip compression + base64 encoding for JSON-safe storage
 * @param {string} code - Raw HTML/code string
 * @returns {string} Compressed and base64-encoded string
 */
export function compressCode(code) {
  try {
    const compressed = pako.gzip(code);
    return btoa(String.fromCharCode(...compressed));
  } catch (error) {
    console.error("Compression failed:", error);
    return code; // Fallback to uncompressed
  }
}

/**
 * Decompress code from database storage
 * @param {string} compressedCode - Compressed base64 string
 * @returns {string} Original code string
 */
export function decompressCode(compressedCode) {
  try {
    const binary = atob(compressedCode);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return pako.ungzip(bytes, { to: "string" });
  } catch (error) {
    console.error("Decompression failed:", error);
    return compressedCode; // Fallback to assuming it's uncompressed
  }
}

/**
 * Generate a preview snippet of code (first 200 chars)
 * @param {string} code - Full code string
 * @returns {string} Preview snippet
 */
export function generateCodePreview(code) {
  return code.substring(0, 200).replace(/\s+/g, " ").trim();
}

// ==================== ENHANCED CANVAS CONVERSATION HELPERS ====================

/**
 * Create new Canvas conversation with initial metadata
 * @param {Object} data - { userId, title, model, appName? }
 * @returns {Promise<Object>} Created conversation document
 */
export async function createCanvasConversation(data) {
  const conversationId = ID.unique();
  return await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    ID.unique(),
    {
      conversationId,
      userId: data.userId,
      title: data.title || "New Canvas Session",
      model: data.model,
      appName: data.appName || "",
      messageCount: 0,
      hasGeneratedCode: false,
      lastGeneratedCode: "", // Store compressed code here
      codePreview: "",
    }
  );
}

/**
 * Update conversation with generated code
 * @param {string} conversationDocId - Conversation document ID
 * @param {Object} updates - { generatedCode?, appName?, messageCount? }
 * @returns {Promise<Object>} Updated conversation
 */
export async function updateConversationCode(conversationDocId, updates) {
  const updateData = {};

  if (updates.generatedCode) {
    updateData.lastGeneratedCode = compressCode(updates.generatedCode);
    updateData.codePreview = generateCodePreview(updates.generatedCode);
    updateData.hasGeneratedCode = true;
  }

  if (updates.appName) {
    updateData.appName = updates.appName;
  }

  if (updates.messageCount !== undefined) {
    updateData.messageCount = updates.messageCount;
  }

  if (updates.title) {
    updateData.title = updates.title;
  }

  return await databases.updateDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    conversationDocId,
    updateData
  );
}

/**
 * Get conversation with decompressed code
 * @param {string} conversationDocId - Conversation document ID
 * @returns {Promise<Object>} Conversation with decompressed code
 */
export async function getConversationWithCode(conversationDocId) {
  const conversation = await databases.getDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    conversationDocId
  );

  if (conversation.lastGeneratedCode) {
    conversation.generatedCode = decompressCode(conversation.lastGeneratedCode);
  }

  return conversation;
}

/**
 * Add Canvas message with optional code
 * @param {Object} messageData - { conversationId, conversationDocId, userId, role, content, generatedCode? }
 * @returns {Promise<Object>} Created message document
 */
export async function addCanvasMessage(messageData) {
  const messageId = ID.unique();
  const data = {
    messageId,
    conversationId: messageData.conversationId,
    userId: messageData.userId,
    role: messageData.role, // 'user' or 'assistant'
    content: messageData.content,
    hasCode: !!messageData.generatedCode,
  };

  // If there's generated code, compress it
  if (messageData.generatedCode) {
    data.generatedCode = compressCode(messageData.generatedCode);
    data.codePreview = generateCodePreview(messageData.generatedCode);
  }

  const message = await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_MESSAGES,
    ID.unique(),
    data
  );

  // Also update the conversation's last code if this message has code
  if (messageData.generatedCode && messageData.conversationDocId) {
    await updateConversationCode(messageData.conversationDocId, {
      generatedCode: messageData.generatedCode,
    });
  }

  // Increment conversation message count for analytics
  if (messageData.conversationDocId) {
    try {
      await incrementMessageCount(messageData.conversationDocId);
    } catch (error) {
      console.error("Failed to increment message count:", error);
    }
  }

  return message;
}

/**
 * Get messages for a conversation with decompressed code
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Array>} List of messages with decompressed code
 */
export async function getCanvasMessages(conversationId) {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      [
        Query.equal("conversationId", conversationId),
        Query.orderAsc("$createdAt"),
        Query.limit(100),
      ]
    );

    // Decompress code for messages that have it
    return response.documents.map((msg) => {
      if (msg.hasCode && msg.generatedCode) {
        return {
          ...msg,
          code: decompressCode(msg.generatedCode),
        };
      }
      return msg;
    });
  } catch (error) {
    console.error("Error fetching canvas messages:", error);
    return [];
  }
}

/**
 * Delete a conversation and all its messages
 * @param {string} conversationDocId - Conversation document ID
 * @param {string} conversationId - Conversation ID (for finding messages)
 * @returns {Promise<void>}
 */
export async function deleteConversation(conversationDocId, conversationId) {
  // Delete all messages first
  const messages = await databases.listDocuments(
    DATABASE_ID,
    COLLECTIONS.CANVAS_MESSAGES,
    [Query.equal("conversationId", conversationId)]
  );

  await Promise.all(
    messages.documents.map((msg) =>
      databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.CANVAS_MESSAGES,
        msg.$id
      )
    )
  );

  // Delete conversation
  return await databases.deleteDocument(
    DATABASE_ID,
    COLLECTIONS.CANVAS_CONVERSATIONS,
    conversationDocId
  );
}
