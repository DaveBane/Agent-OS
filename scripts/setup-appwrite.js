#!/usr/bin/env node

/**
 * Appwrite Database Setup Script
 * Creates all necessary collections, attributes, and indexes for Nexus OS
 */

const sdk = require("node-appwrite");
require("dotenv").config({ path: ".env.local" });

const client = new sdk.Client();
const databases = new sdk.Databases(client);
const storage = new sdk.Storage(client);

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const DATABASE_ID = "nexus_os_prod";

// Collection IDs
const COLLECTIONS = {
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

// Storage Bucket IDs (Free tier: 1 bucket only)
const BUCKETS = {
  NEXUS_STORAGE: "nexus_storage", // All files in one bucket, organized by prefix
};

// ==================== ATTRIBUTE HELPERS ====================

async function ensureStringAttribute(
  collectionId,
  key,
  size,
  { required = false, defaultValue, array = false, updateSize = false } = {}
) {
  try {
    await databases.createStringAttribute(
      DATABASE_ID,
      collectionId,
      key,
      size,
      required,
      defaultValue,
      array
    );
    console.log(`   ✅ Added ${collectionId}.${key} attribute`);
  } catch (error) {
    if (error.code === 409) {
      if (updateSize) {
        try {
          await databases.updateStringAttribute(
            DATABASE_ID,
            collectionId,
            key,
            required,
            typeof defaultValue === "undefined" ? null : defaultValue,
            size
          );
          console.log(`   🔄 Updated ${collectionId}.${key} attribute size`);
        } catch (updateError) {
          console.error(
            `❌ Failed to update ${collectionId}.${key} attribute:`,
            updateError.message
          );
        }
      } else {
        console.log(`   ℹ️  ${collectionId}.${key} attribute already exists`);
      }
    } else {
      console.error(
        `❌ Error creating ${collectionId}.${key} attribute:`,
        error.message
      );
    }
  }
}

async function ensureBooleanAttribute(
  collectionId,
  key,
  { required = false, defaultValue = false } = {}
) {
  try {
    await databases.createBooleanAttribute(
      DATABASE_ID,
      collectionId,
      key,
      required,
      defaultValue
    );
    console.log(`   ✅ Added ${collectionId}.${key} attribute`);
  } catch (error) {
    if (error.code === 409) {
      console.log(`   ℹ️  ${collectionId}.${key} attribute already exists`);
    } else {
      console.error(
        `❌ Error creating ${collectionId}.${key} attribute:`,
        error.message
      );
    }
  }
}

async function createDatabase() {
  try {
    console.log("📦 Creating database...");
    await databases.create(DATABASE_ID, "Nexus OS Production", true);
    console.log("✅ Database created successfully");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  Database already exists");
    } else {
      throw error;
    }
  }
}

async function createUserProfilesCollection() {
  try {
    console.log("📝 Creating user_profiles collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "User Profiles",
      [
        sdk.Permission.read(sdk.Role.any()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      false, // documentSecurity
      true // enabled
    );

    // Add attributes
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "userId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "username",
      50,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "displayName",
      100,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "avatar",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "bio",
      500,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "websiteUrl",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "githubUrl",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "twitterUrl",
      255,
      false
    );
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.USER_PROFILES,
      key: "totalAppsPublished",
      required: false,
      default: 0,
    });
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.USER_PROFILES,
      key: "totalDownloads",
      required: false,
      default: 0,
    });
    await databases.createFloatAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.USER_PROFILES,
      key: "averageRating",
      required: false,
      default: 0,
    });

    // Create indexes
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "userId_idx",
      "key",
      ["userId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.USER_PROFILES,
      "username_idx",
      "unique",
      ["username"],
      ["asc"]
    );

    console.log("✅ user_profiles collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  user_profiles collection already exists");
    } else {
      console.error("❌ Error creating user_profiles:", error.message);
    }
  }
}

async function createAppsCollection() {
  try {
    console.log("📝 Creating apps collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "Apps",
      [
        sdk.Permission.read(sdk.Role.any()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true, // documentSecurity - enable for owner-only updates
      true
    );

    // App metadata
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "appId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "authorId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "authorUsername",
      100,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "title",
      100,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "description",
      1000,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "category",
      50,
      true
    );
    console.log("  ➕ Creating tags attribute (array)...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "tags",
      size: 1000,
      required: false,
      default: null,
      array: true,
    });
    console.log("  ➕ Creating icon attribute...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "icon",
      size: 255,
      required: false,
      default: null,
    });

    // Code & deployment
    console.log("  ➕ Creating codeStorageId attribute...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "codeStorageId",
      size: 255,
      required: false,
      default: null,
    });
    console.log("  ➕ Creating siteId attribute...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "siteId",
      size: 255,
      required: false,
      default: null,
    });
    console.log("  ➕ Creating siteUrl attribute...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "siteUrl",
      size: 500,
      required: false,
      default: null,
    });
    console.log("  ➕ Creating version attribute...");
    await databases.createStringAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "version",
      size: 50,
      required: false,
    });

    // Stats
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "totalInstalls",
      required: false,
      default: 0,
    });
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "totalViews",
      required: false,
      default: 0,
    });
    await databases.createFloatAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "averageRating",
      required: false,
      default: 0,
    });
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "ratingCount",
      required: false,
      default: 0,
    });

    // Status
    await databases.createEnumAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APPS,
      key: "status",
      elements: ["draft", "published", "suspended"],
      required: false,
      default: "draft",
    });
    await databases.createBooleanAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "isFeatured",
      false,
      false
    );
    await databases.createBooleanAttribute(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "isPublic",
      false,
      true
    );

    // Create indexes
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "appId_idx",
      "unique",
      ["appId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "authorId_idx",
      "key",
      ["authorId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "status_idx",
      "key",
      ["status"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APPS,
      "category_idx",
      "key",
      ["category"],
      ["asc"]
    );

    console.log("✅ apps collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  apps collection already exists");
    } else {
      console.error("❌ Error creating apps:", error.message);
      console.error("   Full error:", JSON.stringify(error, null, 2));
    }
  }
}

async function createAppVersionsCollection() {
  try {
    console.log("📝 Creating app_versions collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "App Versions",
      [
        sdk.Permission.read(sdk.Role.users()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "versionId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "appId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "version",
      50,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "codeStorageId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "siteId",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "changelog",
      500,
      false
    );

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APP_VERSIONS,
      "appId_idx",
      "key",
      ["appId"],
      ["asc"]
    );

    console.log("✅ app_versions collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  app_versions collection already exists");
    } else {
      console.error("❌ Error creating app_versions:", error.message);
    }
  }
}

async function createCanvasConversationsCollection() {
  try {
    console.log("📝 Creating canvas_conversations collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "Canvas Conversations",
      [
        sdk.Permission.read(sdk.Role.users()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "conversationId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "userId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "appId",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "title",
      200,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "model",
      100,
      true
    );
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.CANVAS_CONVERSATIONS,
      key: "messageCount",
      required: false,
      default: 0,
    });

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "userId_idx",
      "key",
      ["userId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.CANVAS_CONVERSATIONS,
      "conversationId_idx",
      "unique",
      ["conversationId"],
      ["asc"]
    );

    console.log("✅ canvas_conversations collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  canvas_conversations collection already exists");
    } else {
      console.error("❌ Error creating canvas_conversations:", error.message);
    }
  }
}

async function createCanvasMessagesCollection() {
  try {
    console.log("📝 Creating canvas_messages collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "Canvas Messages",
      [
        sdk.Permission.read(sdk.Role.users()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "messageId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "conversationId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "userId",
      255,
      true
    );
    await databases.createEnumAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "role",
      ["user", "assistant"],
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "content",
      10000,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "generatedCode",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "codePreview",
      500,
      false
    );

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "conversationId_idx",
      "key",
      ["conversationId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.CANVAS_MESSAGES,
      "messageId_idx",
      "unique",
      ["messageId"],
      ["asc"]
    );

    console.log("✅ canvas_messages collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  canvas_messages collection already exists");
    } else {
      console.error("❌ Error creating canvas_messages:", error.message);
    }
  }
}

async function extendCanvasConversationsSchema() {
  console.log("🔧 Ensuring canvas_conversations schema extensions...");
  await ensureStringAttribute(
    COLLECTIONS.CANVAS_CONVERSATIONS,
    "appName",
    255,
    { required: false }
  );
  await ensureBooleanAttribute(
    COLLECTIONS.CANVAS_CONVERSATIONS,
    "hasGeneratedCode",
    { required: false, defaultValue: false }
  );
  await ensureStringAttribute(
    COLLECTIONS.CANVAS_CONVERSATIONS,
    "lastGeneratedCode",
    200000,
    { required: false, updateSize: true }
  );
  await ensureStringAttribute(
    COLLECTIONS.CANVAS_CONVERSATIONS,
    "codePreview",
    1000,
    { required: false, updateSize: true }
  );
}

async function extendCanvasMessagesSchema() {
  console.log("🔧 Ensuring canvas_messages schema extensions...");
  await ensureBooleanAttribute(COLLECTIONS.CANVAS_MESSAGES, "hasCode", {
    required: false,
    defaultValue: false,
  });
  await ensureStringAttribute(
    COLLECTIONS.CANVAS_MESSAGES,
    "generatedCode",
    200000,
    { required: false, updateSize: true }
  );
  await ensureStringAttribute(
    COLLECTIONS.CANVAS_MESSAGES,
    "codePreview",
    1000,
    { required: false, updateSize: true }
  );
}

async function createStoreRatingsCollection() {
  try {
    console.log("📝 Creating store_ratings collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "Store Ratings",
      [
        sdk.Permission.read(sdk.Role.any()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "ratingId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "appId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "userId",
      255,
      true
    );
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.STORE_RATINGS,
      key: "rating",
      required: true,
      min: 1,
      max: 5,
      default: null,
    });

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "appId_idx",
      "key",
      ["appId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.STORE_RATINGS,
      "userId_appId_idx",
      "unique",
      ["userId", "appId"],
      ["asc", "asc"]
    );

    console.log("✅ store_ratings collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  store_ratings collection already exists");
    } else {
      console.error("❌ Error creating store_ratings:", error.message);
    }
  }
}

async function createStoreCommentsCollection() {
  try {
    console.log("📝 Creating store_comments collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "Store Comments",
      [
        sdk.Permission.read(sdk.Role.any()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "commentId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "appId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "userId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "username",
      100,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "content",
      1000,
      true
    );
    await databases.createBooleanAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "isEdited",
      false,
      false
    );
    await databases.createBooleanAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "isFlagged",
      false,
      false
    );
    await databases.createEnumAttribute(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "moderationStatus",
      ["approved", "pending", "hidden"],
      false,
      "approved"
    );

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.STORE_COMMENTS,
      "appId_idx",
      "key",
      ["appId"],
      ["asc"]
    );

    console.log("✅ store_comments collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  store_comments collection already exists");
    } else {
      console.error("❌ Error creating store_comments:", error.message);
    }
  }
}

async function createAppInstallationsCollection() {
  try {
    console.log("📝 Creating app_installations collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "App Installations",
      [
        sdk.Permission.read(sdk.Role.users()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
        sdk.Permission.delete(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "installId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "appId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "userId",
      255,
      true
    );
    await databases.createIntegerAttribute({
      databaseId: DATABASE_ID,
      collectionId: COLLECTIONS.APP_INSTALLATIONS,
      key: "usageCount",
      required: false,
      default: 0,
    });

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "userId_idx",
      "key",
      ["userId"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.APP_INSTALLATIONS,
      "userId_appId_idx",
      "unique",
      ["userId", "appId"],
      ["asc", "asc"]
    );

    console.log("✅ app_installations collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  app_installations collection already exists");
    } else {
      console.error("❌ Error creating app_installations:", error.message);
    }
  }
}

async function createReportedContentCollection() {
  try {
    console.log("📝 Creating reported_content collection...");

    await databases.createCollection(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "Reported Content",
      [
        sdk.Permission.read(sdk.Role.users()),
        sdk.Permission.create(sdk.Role.users()),
        sdk.Permission.update(sdk.Role.users()),
      ],
      true,
      true
    );

    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reportId",
      255,
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reportedBy",
      255,
      true
    );
    await databases.createEnumAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "contentType",
      ["app", "comment"],
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "contentId",
      255,
      true
    );
    await databases.createEnumAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reason",
      ["inappropriate", "spam", "malicious", "copyright", "other"],
      true
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "description",
      500,
      false
    );
    await databases.createEnumAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "status",
      ["pending", "reviewing", "resolved", "dismissed"],
      false,
      "pending"
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reviewedBy",
      255,
      false
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reviewNotes",
      500,
      false
    );

    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "reportedBy_idx",
      "key",
      ["reportedBy"],
      ["asc"]
    );
    await databases.createIndex(
      DATABASE_ID,
      COLLECTIONS.REPORTED_CONTENT,
      "status_idx",
      "key",
      ["status"],
      ["asc"]
    );

    console.log("✅ reported_content collection created");
  } catch (error) {
    if (error.code === 409) {
      console.log("ℹ️  reported_content collection already exists");
    } else {
      console.error("❌ Error creating reported_content:", error.message);
    }
  }
}

async function createStorageBuckets() {
  try {
    console.log("🗄️  Creating storage bucket...");

    // Single Nexus Storage Bucket (Free tier limitation: 1 bucket)
    // Use file naming convention: avatars/, app-code/, assets/
    try {
      await storage.createBucket(
        BUCKETS.NEXUS_STORAGE,
        "Nexus Storage",
        [
          sdk.Permission.read(sdk.Role.any()),
          sdk.Permission.create(sdk.Role.users()),
          sdk.Permission.update(sdk.Role.users()),
          sdk.Permission.delete(sdk.Role.users()),
        ],
        false, // fileSecurity
        true, // enabled
        5242880, // maxFileSize (5MB) - covers all use cases
        ["jpg", "jpeg", "png", "gif", "webp", "svg", "html", "txt"], // all allowed extensions
        "gzip", // compression
        true, // encryption
        true // antivirus
      );
      console.log("✅ nexus_storage bucket created");
      console.log("   ℹ️  File organization:");
      console.log("      - avatars/[userId].[ext]");
      console.log("      - app-code/[appId].html");
      console.log("      - assets/[appId]/[filename]");
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️  nexus_storage bucket already exists");
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error("❌ Error creating storage bucket:", error.message);
    throw error;
  }
}

async function main() {
  console.log("🚀 Starting Appwrite setup for Nexus OS...\n");

  try {
    await createDatabase();
    console.log("\n⏳ Waiting for database to be ready...");
    await new Promise((resolve) => setTimeout(resolve, 2000));

    await createUserProfilesCollection();
    await createAppsCollection();
    await createAppVersionsCollection();
    await createCanvasConversationsCollection();
    await createCanvasMessagesCollection();
    await extendCanvasConversationsSchema();
    await extendCanvasMessagesSchema();
    await createStoreRatingsCollection();
    await createStoreCommentsCollection();
    await createAppInstallationsCollection();
    await createReportedContentCollection();

    console.log("\n⏳ Waiting for collections to be ready...");
    await new Promise((resolve) => setTimeout(resolve, 3000));

    await createStorageBuckets();

    console.log("\n🎉 Appwrite setup completed successfully!");
    console.log("\n📋 Summary:");
    console.log(`   Database: ${DATABASE_ID}`);
    console.log(`   Collections: ${Object.keys(COLLECTIONS).length}`);
    console.log(`   Buckets: ${Object.keys(BUCKETS).length}`);

    console.log("\n💾 Save these IDs for your config:");
    console.log(
      JSON.stringify(
        {
          databaseId: DATABASE_ID,
          collections: COLLECTIONS,
          buckets: BUCKETS,
        },
        null,
        2
      )
    );
  } catch (error) {
    console.error("\n❌ Setup failed:", error);
    process.exit(1);
  }
}

main();
