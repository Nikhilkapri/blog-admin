const verifyToken = require("../middleware/authMiddleware");
const {
  signupValidation,
  loginValidation,
} = require("../middleware/authValidation");

const router = require("express").Router();

const {
  signup,
  login,
  getProfile,
  updateProfile,
} = require("../controllers/authController");

router.post("/signup", signupValidation,signup);
router.post("/login", loginValidation,login);

router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);

module.exports = router;