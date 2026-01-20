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

// ✅ Create Todo
router.post("/add", (req, res) => {
  const { todoId, title, completed } = req.body;

  if (!todoId || !title) {
    return res.status(400).json({ message: "todoId and title are required" });
  }

  const db = readDB();

  const existingTodo = db.todos.find((t) => t.todoId === todoId);
  if (existingTodo) {
    return res.status(409).json({ message: "Todo already exists with this todoId" });
  }

  const newTodo = {
    todoId,
    title,
    completed: completed === true
  };

  db.todos.push(newTodo);
  writeDB(db);

  return res.status(201).json({ message: "Todo created successfully", todo: newTodo });
});

// ✅ Get All Todos
router.get("/", (req, res) => {
  const db = readDB();
  return res.status(200).json(db.todos);
});

// ✅ Get Single Todo
router.get("/:todoId", (req, res) => {
  const { todoId } = req.params;
  const db = readDB();

  const todo = db.todos.find((t) => t.todoId === todoId);

  if (!todo) {
    return res.status(404).json({ message: "Todo not found" });
  }

  return res.status(200).json(todo);
});

// ✅ Update Todo
router.put("/update/:todoId", (req, res) => {
  const { todoId } = req.params;
  const { title, completed } = req.body;

  const db = readDB();
  const todoIndex = db.todos.findIndex((t) => t.todoId === todoId);

  if (todoIndex === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }

  if (title === undefined && completed === undefined) {
    return res.status(400).json({ message: "Provide title or completed to update" });
  }

  db.todos[todoIndex] = {
    ...db.todos[todoIndex],
    ...(title !== undefined && { title }),
    ...(completed !== undefined && { completed: completed === true })
  };

  writeDB(db);

  return res.status(200).json({
    message: "Todo updated successfully",
    todo: db.todos[todoIndex]
  });
});

// ✅ Delete Todo
router.delete("/delete/:todoId", (req, res) => {
  const { todoId } = req.params;

  const db = readDB();
  const todoIndex = db.todos.findIndex((t) => t.todoId === todoId);

  if (todoIndex === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }

  const deletedTodo = db.todos.splice(todoIndex, 1)[0];

  writeDB(db);

  return res.status(200).json({
    message: "Todo deleted successfully",
    todo: deletedTodo
  });
});

module.exports = router;
