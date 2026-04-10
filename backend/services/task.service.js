const Task = require("../module/Taskmodule");

const getTasks = async (queryParams) => {
  const { search, status } = queryParams;
  const query = {};

  if (status && ["todo", "in-progress", "done"].includes(status)) {
    query.status = status;
  }

  if (search && search.trim()) {
    query.$or = [
      { title: { $regex: search.trim(), $options: "i" } },
      { description: { $regex: search.trim(), $options: "i" } },
    ];
  }

  return await Task.find(query).sort({ status: 1, order: 1, createdAt: 1 });
};

const createTask = async (data) => {
  const { title, description, status } = data;

  if (!title || !title.trim()) {
    throw new Error("Title is required");
  }

  const maxOrderTask = await Task.findOne({ status: status || "todo" })
    .sort({ order: -1 })
    .select("order");

  const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

  const task = new Task({
    title: title.trim(),
    description: description ? description.trim() : "",
    status: status || "todo",
    order,
  });

  return await task.save();
};

const updateTask = async (id, data) => {
  const { title, description, status, order, clientUpdatedAt } = data;

  const existing = await Task.findById(id);
  if (!existing) throw new Error("Task not found");

  if (clientUpdatedAt) {
    const clientTime = new Date(clientUpdatedAt).getTime();
    const serverTime = new Date(existing.updatedAt).getTime();

    if (clientTime < serverTime) {
      return { conflict: true, data: existing };
    }
  }

  const updates = {};
  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description.trim();
  if (status !== undefined) updates.status = status;
  if (order !== undefined) updates.order = order;

  const updatedTask = await Task.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  return { conflict: false, data: updatedTask };
};

const deleteTask = async (id) => {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw new Error("Task not found");
  return task;
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
