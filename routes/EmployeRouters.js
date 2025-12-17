import { Hono } from "hono";
import { createEmployee, deleteEmployeeById, getAllEmployees, getEmployeeById, updateEmployeeById } from "../controllers/EmployeeController.js";

const employeRouter = new Hono();


// Route
employeRouter.post("/employeeCreate",createEmployee);

employeRouter.get("/getAllEmployees",getAllEmployees);
employeRouter.get("/getEmployeeById/:id",getEmployeeById);
employeRouter.delete("/deteleEmployeeById/:id",deleteEmployeeById);
employeRouter.put("/updateEmployeeById/:id",updateEmployeeById);

export default employeRouter;
