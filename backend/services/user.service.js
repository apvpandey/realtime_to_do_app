const User = require("../module/Usermodule");
const validator = require("validator");
const bcrypt = require("bcrypt");

const create_user = async (data) => {
  try {
    const { name, email, password } = data;

    if (!name || !email || !password) {
      throw new Error("Name email password is required..");
    }

    if (name.length < 3) {
      throw new Error("Name Is At list three word..");
    }

    const hashpassword = await bcrypt.hash(password, 10);

    if (!validator.isEmail(email)) {
      throw new Error("Email MUst Be a Valid formate");
    }

    const datas = {
      name,
      email,
      password: hashpassword,
    };

    const save_data = await User(datas);
    save_data.save();
  } catch (error) {
    throw error;
  }
};

const login_user = async (data) => {
  try {
    const { email, password } = data;

    if (!email || !password) {
      throw new Error("Email and password are required..");
    }

    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format");
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error("Invalid credentials");
    }

    return {
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  create_user,
  login_user,
};
