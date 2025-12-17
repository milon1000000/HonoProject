import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  department: { type: String, required: true },
  salary: { type: Number, required: true },
  // profileImage: { type: String }, // Cloudinary image URL
  profileImage: {
    url: String,
    public_id: String,
  },
});

export default mongoose.model("Employee", employeeSchema);
