import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });


export const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const user = new User({ name, email, password, role });
    await user.save();

    res.status(201).json({ message: "User registered successfully", token: generateToken(user._id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};


export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid email or password" });

    res.json({ token: generateToken(user._id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};




import Agent from "../models/Agent.js";


export const addAgent = async (req, res) => {
  const { name, email, mobile, password } = req.body;
  try {
    const agent = new Agent({ name, email, mobile, password });
    await agent.save();
    res.status(201).json({ message: "Agent added successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};


export const getAgents = async (req, res) => {
  try {
    const agents = await Agent.find();
    res.json(agents);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
