import mongoose from "mongoose";

const listSchema = new mongoose.Schema({
  agent: { type: mongoose.Schema.Types.ObjectId, ref: "Agent" },
  firstName: { type: String, required: true },
  phone: { type: String, required: true },
  countryCode: { type: String, default: "+91" },
  notes: { type: String, default: "" },
});

export default mongoose.model("List", listSchema);
