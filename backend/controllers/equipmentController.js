const mongoose = require("mongoose");
const Equipment = require("../models/Equipment");

// List all equipment
async function getEquipment(req, res) {
  try {
    const equipment = await Equipment.find().sort({
      createdAt: -1
    });

    res.status(200).json(equipment);

  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Unable to get equipment"
    });
  }
}

// Add equipment
async function addEquipment(req, res) {
  try {
    const { name, type, status } = req.body;

    if (!name || !type || !status) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const equipment = new Equipment({
      name: name,
      type: type,
      status: status
    });

    await equipment.save();

    req.app.get("io").emit("equipmentChanged");

    res.status(201).json(equipment);

  } catch (err) {
    console.log(err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message
      });
    }

    res.status(500).json({
      message: "Unable to add equipment"
    });
  }
}

// Update equipment
async function updateEquipment(req, res) {
  try {
    const id = req.params.id;
    const { name, type, status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid equipment ID"
      });
    }

    if (!name || !type || !status) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const equipment = await Equipment.findByIdAndUpdate(
      id,
      {
        name: name,
        type: type,
        status: status
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!equipment) {
      return res.status(404).json({
        message: "Equipment not found"
      });
    }

    req.app.get("io").emit("equipmentChanged");

    res.status(200).json(equipment);

  } catch (err) {
    console.log(err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message
      });
    }

    res.status(500).json({
      message: "Unable to update equipment"
    });
  }
}

// Delete equipment
async function deleteEquipment(req, res) {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid equipment ID"
      });
    }

    const equipment = await Equipment.findByIdAndDelete(id);

    if (!equipment) {
      return res.status(404).json({
        message: "Equipment not found"
      });
    }

    req.app.get("io").emit("equipmentChanged");

    res.status(200).json({
      message: "Equipment deleted successfully"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Unable to delete equipment"
    });
  }
}

module.exports = {
  getEquipment,
  addEquipment,
  updateEquipment,
  deleteEquipment
};