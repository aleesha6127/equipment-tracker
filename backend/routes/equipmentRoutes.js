const express = require("express");

const {
  getEquipment,
  addEquipment,
  updateEquipment,
  deleteEquipment,
} = require("../controllers/equipmentController");

const {
  authMiddleware,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Require login for all equipment operations
router.use(authMiddleware);

// Equipment CRUD routes
router.get("/", getEquipment);

router.post("/", addEquipment);

router.put("/:id", updateEquipment);

router.delete("/:id", deleteEquipment);

module.exports = router;