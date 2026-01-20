const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const dbPath = path.join(__dirname, "..", "db.json");

// Read DB
const readDB = () => {
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
};

// Write DB
const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
};

// ✅ Create User
router.post("/add", (req, res) => {
  const { userId, name, email } = req.body;

  if (!userId || !name || !email) {
    return res.status(400).json({ message: "userId, name, and email are required" });
  }

  const db = readDB();

  const existingUser = db.users.find((u) => u.userId === userId);
  if (existingUser) {
    return res.status(409).json({ message: "User already exists with this userId" });
  }

  const newUser = { userId, name, email };
  db.users.push(newUser);

  writeDB(db);

  return res.status(201).json({ message: "User created successfully", user: newUser });
});

// ✅ Get All Users
router.get("/", (req, res) => {
  const db = readDB();
  return res.status(200).json(db.users);
});

// ✅ Get Single User
router.get("/:userId", (req, res) => {
  const { userId } = req.params;
  const db = readDB();

  const user = db.users.find((u) => u.userId === userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json(user);
});

// ✅ Update User
router.put("/update/:userId", (req, res) => {
  const { userId } = req.params;
  const { name, email } = req.body;

  const db = readDB();
  const userIndex = db.users.findIndex((u) => u.userId === userId);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  if (!name && !email) {
    return res.status(400).json({ message: "Provide at least name or email to update" });
  }

  db.users[userIndex] = {
    ...db.users[userIndex],
    ...(name && { name }),
    ...(email && { email })
  };

  writeDB(db);

  return res.status(200).json({
    message: "User updated successfully",
    user: db.users[userIndex]
  });
});

// ✅ Delete User
router.delete("/delete/:userId", (req, res) => {
  const { userId } = req.params;

  const db = readDB();
  const userIndex = db.users.findIndex((u) => u.userId === userId);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  const deletedUser = db.users.splice(userIndex, 1)[0];

  writeDB(db);

  return res.status(200).json({
    message: "User deleted successfully",
    user: deletedUser
  });
});

module.exports = router;
