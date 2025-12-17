import EmployeeModel from "../models/EmployeModel.js";
import cloudinary from "../config/cloudinary.js";



export const createEmployee = async (c) => {
  try {
    const formData = await c.req.formData();
    const name = formData.get("name");
    const email = formData.get("email");
    const phone = formData.get("phone");
    const department = formData.get("department");
    const salary = formData.get("salary");
    const file = formData.get("profileImage");

    if (!name || !email || !phone || !department || !salary) {
      return c.json({ message: "All fields required", success: false }, 400);
    }

    const existUser = await EmployeeModel.exists({ email });
    if (existUser)
      return c.json({ message: "Employee already exists", success: false }, 400);

    let profileImage = { url: "", public_id: "" };

    // Upload file to Cloudinary
    if (file && file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "employees" },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
        uploadStream.end(buffer);
      });

      profileImage = {
        url: result.secure_url,
        public_id: result.public_id,
      };
    }

    const newEmployee = new EmployeeModel({
      name,
      email,
      phone,
      department,
      salary,
      profileImage:profileImage || "",
    });

    const savedEmployee = await newEmployee.save();

    return c.json({
      message: "Employee created successfully",
      success: true,
      data: savedEmployee,
    }, 201);

  } catch (err) {
    return c.json({ message: "Internal server error", success: false, error: err.message }, 500);
  }
};

export const getAllEmployees = async (c) => {
  try {
    const { search, page = 1, limit = 5 } = c.req.query(); 
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    let filter = {};

    if (search) {
      const regex = new RegExp(search, "i"); 
      filter = {
        $or: [
          { name: { $regex: regex } },
          { email: { $regex: regex } },
          { phone: { $regex: regex } },
          { department: { $regex: regex } },
        ]
      };
    }

    // total count for pagination
    const total = await EmployeeModel.countDocuments(filter);

    // get paginated data
    const data = await EmployeeModel.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return c.json({
      message: "All Employees",
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data
    }, 200);

  } catch (err) {
    return c.json({
      message: "Internal server error",
      success: false,
      error: err.message
    }, 500);
  }
};


export const getEmployeeById=async(c)=>{
  try{
    const {id}=c.req.param();
     const getEmployee=await EmployeeModel.findById(id);
     if(!getEmployee){
      return c.json({message:"Employee not found",success:false},400)
     }
     return c.json({message:"Employee found",success:true,data:getEmployee},200)

  }catch(err){
    return c.json({message:"Internal server error",success:false,error:err.message},500)
  }
}



export const deleteEmployeeById = async (c) => {
  try {
    const id = c.req.param("id");
    const employee = await EmployeeModel.findById(id);

    if (!employee) {
      return c.json({ message: "Employee not found", success: false }, 404);
    }

    // 🔥 Cloudinary থেকে image delete
    if (employee.profileImage && employee.profileImage.public_id) {
      await cloudinary.uploader.destroy(employee.profileImage.public_id);
    }

    await EmployeeModel.findByIdAndDelete(id);

    return c.json({
      message: "Employee deleted successfully",
      success: true,
    }, 200);

  } catch (err) {
    return c.json({
      message: "Internal server error",
      success: false,
      error: err.message,
    }, 500);
  }
};



export const updateEmployeeById = async (c) => {
  try {
    const formData = await c.req.formData();
    const id = c.req.param("id");

    const employee = await EmployeeModel.findById(id);
    if (!employee) {
      return c.json({ message: "Employee not found", success: false }, 404);
    }

    // যদি user কোনো field না দেয়, আগের value use হবে
    const name = formData.get("name") || employee.name;
    const email = formData.get("email") || employee.email;
    const phone = formData.get("phone") || employee.phone;
    const department = formData.get("department") || employee.department;
    const salary = formData.get("salary") || employee.salary;
    const file = formData.get("profileImage");

    // check email conflict except self
    const existEmail = await EmployeeModel.findOne({ email, _id: { $ne: id } });
    if (existEmail) {
      return c.json({ message: "This email already exists", success: false }, 400);
    }

    let updatedProfileImage = employee.profileImage; // default old image

    // যদি নতুন file আসে → Cloudinary upload + old delete
    if (file && file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "employees" },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
        uploadStream.end(buffer);
      });

      // পুরনো image delete
      if (employee.profileImage && employee.profileImage.public_id) {
        await cloudinary.uploader.destroy(employee.profileImage.public_id);
      }

      updatedProfileImage = {
        url: result.secure_url,
        public_id: result.public_id
      };
    }

    // DB update
    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      id,
      { name, email, phone, department, salary, profileImage: updatedProfileImage },
      { new: true }
    );

    return c.json({
      message: "Update employee successful",
      success: true,
      data: updatedEmployee
    }, 200);

  } catch (err) {
    return c.json({
      message: "Internal server error",
      success: false,
      error: err.message
    }, 500);
  }
};
