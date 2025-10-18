

import csv from "csvtojson";
import List from "../models/List.js";
import Agent from "../models/Agent.js";
import xlsx from "xlsx";
import fs from "fs";


export const uploadCSV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const agents = await Agent.find();
    if (agents.length < 5)
      return res.status(400).json({ message: "At least 5 agents required" });

    const ext = req.file.originalname.split(".").pop().toLowerCase();
    let dataArray = [];

    if (ext === "csv") {
      dataArray = await csv({ trim: true }).fromFile(req.file.path);
    } else if (ext === "xlsx" || ext === "xls") {
      const workbook = xlsx.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      dataArray = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    } else {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "Invalid file type" });
    }

    fs.unlinkSync(req.file.path); // Delete uploaded file after reading

    if (!dataArray.length)
      return res.status(400).json({ message: "File is empty or invalid" });

    // Normalize keys and data
    const formattedData = dataArray.map((item, index) => {
      const lowercasedItem = {};
      Object.keys(item).forEach((key) => {
        let value = item[key];
        if (value === undefined || value === null) value = "";
        lowercasedItem[key.trim().toLowerCase()] = value.toString().trim();
      });

      const firstName =
        lowercasedItem["firstname"] ||
        lowercasedItem["first name"] ||
        lowercasedItem["name"] ||
        lowercasedItem["full name"] ||
        "";
      const phone =
        lowercasedItem["phone"] ||
        lowercasedItem["phone number"] ||
        lowercasedItem["mobile"] ||
        "";
      const notes = lowercasedItem["notes"] || lowercasedItem["remarks"] || "";

      return {
        firstName,
        phone,
        notes,
        rowNumber: index + 1,
      };
    });

    // Separate valid and invalid rows
    const invalidRows = formattedData
      .filter((row) => !row.firstName || !row.phone)
      .map((row) => row.rowNumber);

    const validRows = formattedData.filter((row) => row.firstName && row.phone);

    if (!validRows.length)
      return res.status(400).json({
        message: "No valid rows found (missing Name or Phone)",
        invalidRows,
      });

  
    const distributed = [];
    const total = validRows.length;
    const perAgent = Math.floor(total / 5);
    let extra = total % 5;
    let index = 0;

    for (let i = 0; i < 5; i++) {
      let itemsCount = perAgent + (extra > 0 ? 1 : 0);
      if (extra > 0) extra--;

      for (let j = 0; j < itemsCount; j++) {
        if (index >= validRows.length) break;
        const item = validRows[index++];
        distributed.push({ ...item, agent: agents[i]._id });
      }
    }

    if (distributed.length > 0) await List.insertMany(distributed);

    res.status(200).json({
      message: "✅ File uploaded and distributed successfully!",
      totalRecords: distributed.length,
      invalidRows: invalidRows.length ? invalidRows : undefined,
    });
  } catch (err) {
    console.error("Error in uploadCSV:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Get agents with distributed lists
export const getAgentsWithLeads = async (req, res) => {
  try {
    const agents = await Agent.find();
    const agentsWithLeads = await Promise.all(
      agents.map(async (agent) => {
        const leads = await List.find({ agent: agent._id });
        return { ...agent._doc, distributedList: leads };
      })
    );
    res.status(200).json(agentsWithLeads);
  } catch (err) {
    console.error("Error in getAgentsWithLeads:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};
