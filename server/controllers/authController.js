const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/User");

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const user = await UserModel.findOne({ email });

        if (user) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const userModel = new UserModel({
            name,
            email,
            password
        });

        userModel.password = await bcrypt.hash(userModel.password, 10);

        await userModel.save();

        res.status(201).json({
            message: "User created successfully",
            success: true
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
            success: false
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        const errorMsg = 'Authentication failed email or password is wrong;'

        if (!user) {
            return res.status(403).json({
                message :errorMsg
            });
        }
        const isPassEqual = await bcrypt.compare(password, user.password);
        if (!isPassEqual) {
            return res.status(403).json({
                message :errorMsg
            });
        }
        const jwtToken = jwt.sign
        ({email: user.email, _id: user._id},
         process.env.JWT_SECRET,
          { expiresIn: '24h'}
            )
       

        res.status(200).json({
            message: "User logged in successfully",
            success: true,
        jwtToken,
            email,
            name: user.name,
            role: user.role,

        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
            success: false
        });
    }
};
const getProfile = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email, bio } = req.body;

    const user = await UserModel.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.name = name;
    user.email = email;
    user.bio = bio;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  signup,
  login,
  getProfile,
  updateProfile,
};