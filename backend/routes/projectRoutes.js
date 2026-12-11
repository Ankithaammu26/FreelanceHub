
const express = require("express");
const router = express.Router();

const Project = require("../models/Project");
const Client = require("../models/Client");

// GET all projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().populate("client", "name email");
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE a project
router.post("/", async (req, res) => {
  try {
    const { name, description, client, budget, deadline, status } = req.body;

    const existingClient = await Client.findById(client);

    if (!existingClient) {
      return res.status(404).json({ message: "Client not found" });
    }

    const project = await Project.create({
      name,
      description,
      client,
      budget,
      deadline,
      status
    });

    const savedProject = await Project.findById(project._id)
      .populate("client", "name email");

    res.status(201).json(savedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE a project
router.put("/:id", async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("client", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE a project
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
