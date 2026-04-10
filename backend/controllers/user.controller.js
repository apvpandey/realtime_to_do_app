const userService = require("../services/user.service");

const create = async (req, res) => {
  try {
    const user = await userService.create_user(req.body);
    res.status(200).json({ message: "User Create", data: user });
  } catch (error) {
    res.status(400).json({ message: "error", error: error });
    console.log(error);
  }
};

const login = async (req, res) => {
  try {
    const user = await userService.login_user(req.body);
    res.status(200).json({
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

module.exports = {
  create,
  login,
};
