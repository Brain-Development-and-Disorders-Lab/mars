// Libraries
import { Db, GridFSBucket, MongoClient } from "mongodb";
import * as os from "os";
import { logger } from "@lib/logger";
import _ from "lodash";

// Get the connection string from the environment variables
const CONNECTION_STRING = process.env.CONNECTION_STRING as string;
if (_.isUndefined(CONNECTION_STRING)) {
  logger.error(
    "Connection string is not defined, see README.md for instructions to specify environment variables prior to starting server",
  );
  throw new Error("Connection string is not defined");
}

// Setup the MongoDB client and databases
let database: Db;
let storage: Db;
let attachments: GridFSBucket;
// Pass os to the driver directly
const client: MongoClient = new MongoClient(CONNECTION_STRING, { runtimeAdapters: { os } });

/**
 * Connect to the primary database storing metadata
 */
export const connect = async (): Promise<Db> => {
  logger.info("Connecting to databases...");
  try {
    const result = await client.connect();
    database = result.db("metadata");
    logger.info('Connected to "metadata" database');

    storage = result.db("storage");
    attachments = new GridFSBucket(storage, { bucketName: "attachments" });
    logger.info('Connected to "attachments" storage bucket');

    return database;
  } catch (error) {
    logger.error(`Failed to connect to databases: ${error}`);
    throw error;
  }
};

/**
 * Disconnect from MongoDB instance
 */
export const disconnect = (): Promise<void> => {
  return client.close();
};

export const getClient = () => {
  return client;
};

/**
 * Get the MongoDB primary database object
 * @return {Db}
 */
export const getDatabase = (): Db => {
  return database;
};

/**
 * Get the MongoDB storage buckets for attachments
 * @return {GridFSBucket}
 */
export const getAttachments = (): GridFSBucket => {
  return attachments;
};
