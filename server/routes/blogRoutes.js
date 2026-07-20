const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");

const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  getStats,
} = require("../controllers/blogController");

// Public routes
router.get("/stats", getStats);

router.route("/")
  .get(getBlogs)
  .post(
    verifyToken,
    authorizeRoles(
      ["admin", "editor"],
      "Only administrators and editors can create blogs."
    ),
    upload.single("image"),
    createBlog
  );

router.route("/:id")
  .get(getBlog)
  .put(
    verifyToken,
    authorizeRoles(
      ["admin", "editor"],
      "Only administrators and editors can edit blogs."
    ),
    upload.single("image"),
    updateBlog
  )
  .delete(
    verifyToken,
    authorizeRoles(
      ["admin"],
      "Only administrators can delete blogs."
    ),
    deleteBlog
  );

module.exports = router;