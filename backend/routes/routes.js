const express = require("express");

const router = express.Router();

const { create, login } = require("../controllers/user.controller");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/task.controller");

// user
router.post("/create", create);
router.post("/login", login);

// task
router.get("/tasks", getTasks);
router.post("/tasks", createTask);
router.put("/tasks/:id", updateTask);
router.delete("/tasks/:id", deleteTask);

module.exports = router;
