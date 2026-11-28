import "dotenv/config";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
import mongoose from "mongoose";
import { products } from "../../src/data/products.js";
import connectDB from "../src/config/db.js";
import Product from "../src/models/Product.js";

const CONFIRM_IMPORT = process.argv.includes("--confirm");

async function importProducts() {
  try {
    // Validate the source data before connecting to the database.
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("No products found in src/data/products.js");
    }

    const validProducts = products.filter(
      (product) =>
        Number.isFinite(product.id) &&
        typeof product.name === "string" &&
        product.name.trim().length > 0
    );

    const invalidCount = products.length - validProducts.length;

    // Detect duplicate IDs inside the frontend data itself.
    const seenIds = new Set();
    const uniqueProducts = [];

    for (const product of validProducts) {
      if (seenIds.has(product.id)) {
        console.warn(`Duplicate source ID skipped: ${product.id}`);
        continue;
      }

      seenIds.add(product.id);
      uniqueProducts.push(product);
    }

    console.log("\n--- Infinity Line Product Import ---");
    console.log(`Products in source file: ${products.length}`);
    console.log(`Valid unique products: ${uniqueProducts.length}`);
    console.log(`Invalid products: ${invalidCount}`);

    if (!CONFIRM_IMPORT) {
      console.log("\nPREVIEW ONLY — nothing was imported.");
      console.log("Sample products:");

      console.table(
        uniqueProducts.slice(0, 5).map(({ id, name, price }) => ({
          id,
          name,
          price,
        }))
      );

      console.log(
        "\nIf the preview looks correct, run: npm run import:products -- --confirm"
      );
      return;
    }

    await connectDB();

    let inserted = 0;
    let skipped = 0;
    let failed = 0;

    for (const product of uniqueProducts) {
      try {
        // Insert only if this ID does not already exist.
        // Existing database records are never overwritten.
        const result = await Product.updateOne(
          { id: product.id },
          { $setOnInsert: product },
          { upsert: true }
        );

        if (result.upsertedCount === 1) {
          inserted++;
        } else {
          skipped++;
        }
      } catch (error) {
        failed++;
        console.error(
          `Failed to import product ID ${product.id}:`,
          error.message
        );
      }
    }

    console.log("\n--- Import Results ---");
    console.log(`New products inserted: ${inserted}`);
    console.log(`Existing products skipped: ${skipped}`);
    console.log(`Failed products: ${failed}`);
    console.log(`Invalid source products: ${invalidCount}`);

    if (failed > 0 || invalidCount > 0) {
      console.warn("Import finished with issues. Review the messages above.");
    }
  } catch (error) {
    console.error("Import error:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
}

importProducts();
