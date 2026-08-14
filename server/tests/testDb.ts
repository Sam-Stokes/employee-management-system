import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

export const startTestDb = async () => {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  return mongod;
};

export const stopTestDb = async (mongod: MongoMemoryServer) => {
  await mongoose.disconnect();
  await mongod.stop();
};
