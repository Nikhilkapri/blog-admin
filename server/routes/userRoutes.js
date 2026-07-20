const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

router.route("/")
  .get(
    verifyToken,
    authorizeRoles(
      ["admin", "editor"],
      "Only administrators can manage users."
    ),
    getUsers
  )
  .post(
    verifyToken,
    authorizeRoles(
      ["admin"],
      "Only administrators can manage users."
    ),
    createUser
  );

router.route("/:id")
  .put(
    verifyToken,
    authorizeRoles(
      ["admin"],
      "Only administrators can update users."
    ),
    updateUser
  )
  .delete(
    verifyToken,
    authorizeRoles(
      ["admin"],
      "Only administrators can delete users."
    ),
    deleteUser
  );

module.exports = router;