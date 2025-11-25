#!/usr/bin/env node

/**
 * Canvas Schema Follow-up Script
 * Adds/updates the attributes required for Canvas conversations & messages
 * without re-running the full setup. Idempotent by design.
 */

const sdk = require("node-appwrite");
require("dotenv").config({ path: ".env.local" });

const client = new sdk.Client();
const databases = new sdk.Databases(client);

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const DATABASE_ID = "nexus_os_prod";
const COLLECTIONS = {
  CANVAS_CONVERSATIONS: "canvas_conversations",
  CANVAS_MESSAGES: "canvas_messages",
};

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
    console.log(`✅ Added ${collectionId}.${key}`);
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
          console.log(`🔄 Updated ${collectionId}.${key}`);
        } catch (updateError) {
          console.error(
            `❌ Failed to update ${collectionId}.${key}:`,
            updateError.message
          );
        }
      } else {
        console.log(`ℹ️  ${collectionId}.${key} already exists`);
      }
    } else {
      console.error(`❌ Error creating ${collectionId}.${key}:`, error.message);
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
    console.log(`✅ Added ${collectionId}.${key}`);
  } catch (error) {
    if (error.code === 409) {
      console.log(`ℹ️  ${collectionId}.${key} already exists`);
    } else {
      console.error(`❌ Error creating ${collectionId}.${key}:`, error.message);
    }
  }
}

async function updateCanvasConversations() {
  console.log("\n🛠️  Updating canvas_conversations schema...");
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

async function updateCanvasMessages() {
  console.log("\n🛠️  Updating canvas_messages schema...");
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

async function main() {
  console.log("🚀 Canvas schema follow-up starting...");
  if (!process.env.APPWRITE_API_KEY) {
    console.error("❌ Missing APPWRITE_API_KEY in .env.local");
    process.exit(1);
  }

  try {
    await updateCanvasConversations();
    await updateCanvasMessages();
    console.log("\n✅ Canvas schema update complete!\n");
  } catch (error) {
    console.error("\n❌ Canvas schema update failed:", error.message);
    process.exit(1);
  }
}

main();
