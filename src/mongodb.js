const mongoose = require("mongoose");
const MongoClient = require("mongodb").MongoClient;
const PORT = 5000;
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Підключення до MongoDB
const uri =
  "mongodb+srv://sonce:OOPww1mUmMqQQxfZ@cluster0.3baqpec.mongodb.net/?appName=Cluster0";
let db;

MongoClient.connect(uri)
  .then((client) => {
    db = client.db("coffee_with_love");
    console.log("Connected to Database");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("DB error:", error);
  });

const LogInSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
});

const collection = new mongoose.model("Collection1", LogInSchema);

module.exports = collection;
