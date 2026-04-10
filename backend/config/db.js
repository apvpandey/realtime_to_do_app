const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const url = "mongodb://localhost:27017/realTime-ToDoApp";
    await mongoose.connect(url);
    console.log("Database connect succesfully...");
  } catch (error) {
    console.log(error);
  }
};

module.exports = connectDB;
