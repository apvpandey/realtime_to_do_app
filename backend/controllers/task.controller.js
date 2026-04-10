const taskService = require("../services/task.service");

const getTasks = async (req, res) => {
  try {
    const tasks = await taskService.getTasks(req.query);
    res.json({ success: true, data: tasks });
  } catch (error) {
    console.error("GET tasks error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch tasks" });
  }
};

const createTask = async (req, res) => {
  try {
    const task = await taskService.createTask(req.body);

    const io = req.app.get("io");
    if (io) io.emit("task:created", task);

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const result = await taskService.updateTask(req.params.id, req.body);

    if (result.conflict) {
      return res.status(409).json({
        success: false,
        message: "Conflict: Newer version exists",
        data: result.data,
      });
    }

    const io = req.app.get("io");
    if (io) io.emit("task:updated", result.data);

    res.json({ success: true, data: result.data });
  } catch (error) {
    if (error.message === "Task not found") {
      return res.status(404).json({ success: false, message: error.message });
    }

    res.status(500).json({ success: false, message: "Failed to update task" });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await taskService.deleteTask(req.params.id);

    const io = req.app.get("io");
    if (io) io.emit("task:deleted", { id: task._id });

    res.json({ success: true, data: { id: task._id } });
  } catch (error) {
    if (error.message === "Task not found") {
      return res.status(404).json({ success: false, message: error.message });
    }

    res.status(500).json({ success: false, message: "Failed to delete task" });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
