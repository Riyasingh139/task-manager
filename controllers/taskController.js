import Task from "../model/Task.js";

const broadcast = (req, payload) => {
  const io = req.app.get("io");
  if (io) io.emit("task:notification", payload); // broadcast to all
};

export const getTasks = async (req, res) => {
  const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const { title, description, status, dueDate } = req.body;
  const task = await Task.create({
    user: req.user.id,
    title,
    description,
    status,
    dueDate: dueDate || null,
  });
  broadcast(req, { action: "created", title: task.title, id: task._id });
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const task = await Task.findOne({ _id: id, user: req.user.id });
  if (!task) return res.status(404).json({ message: "Task not found" });

  const { title, description, status, dueDate } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();
  broadcast(req, { action: "updated", title: task.title, id: task._id });
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;
  const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  broadcast(req, { action: "deleted", title: task.title, id: task._id });
  res.json({ success: true });
};
