require("dotenv").config();
const mongoose = require("mongoose");
const initData = require('./data.js');
const Listing = require('../models/listing.js')


const DB_URL = process.env.ATLASDB_URL;

async function main() {
  await mongoose.connect(DB_URL);
    console.log("Connected to MongoDB");

  await initDB();

  mongoose.connection.close();
}

main().catch((err) => console.log(err));

async function initDB() {
  await Listing.deleteMany({});

  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "6a1be28e46c6fb9191f810fe",
  }));

  await Listing.insertMany(initData.data);

  console.log("Data was saved");
}