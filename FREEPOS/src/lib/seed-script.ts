import mongoose from "mongoose";
import { seedDatabase } from "@/lib/seed";

async function run() {
  try {
    const result = await seedDatabase();
    console.log(result);
  } catch (error) {
    console.error("Seed failed", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
