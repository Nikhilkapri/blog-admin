const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Public
router.route("/")
  .get(getCategories)
  .post(
    verifyToken,
    authorizeRoles(
      ["admin", "editor"],
      "Only administrators and editors can create categories."
    ),
    createCategory
  );

router.route("/:id")
  .get(getCategory)
  .put(
    verifyToken,
    authorizeRoles(
      ["admin", "editor"],
      "Only administrators and editors can update categories."
    ),
    updateCategory
  )
  .delete(
    verifyToken,
    authorizeRoles(
      ["admin"],
      "Only administrators can delete categories."
    ),
    deleteCategory
  );

module.exports = router;