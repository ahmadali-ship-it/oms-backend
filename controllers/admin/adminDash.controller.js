const adminDashService = require("./adminDash.service");

const createEmployee = async (req, res) => {
  try {
    const employeeData = await adminDashService.createEmployee(req.body);

    res.status(201).json({
      message: "Employee created successfully",
      data: employeeData,
    });
  } catch (error) {
    console.error("CREATE EMPLOYEE ERROR:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "Email or Employee ID already exists" });
    }

    res.status(400).json({
      message: "Validation error",
      error: error.message,
    });
  }
};

const getAll = async (req, res) => {
  try {
    const result = await adminDashService.getAllEmployees(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("ADMIN DASH ERROR 👉", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const userData = await adminDashService.getEmployeeById(id);

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      data: userData,
    });
  } catch (error) {
    console.error("GET EMPLOYEE BY ID ERROR 👉", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const delById = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await adminDashService.deleteEmployeeById(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error("DELETE EMPLOYEE ERROR:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const updateById = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeData = await adminDashService.updateEmployeeById(id, req.body);

    if (!employeeData) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: employeeData,
    });
  } catch (error) {
    console.error("UPDATE EMPLOYEE ERROR:", error);

    if (error.message === "Email already exists" || error.message === "Employee ID already exists") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Email or Employee ID already exists",
      });
    }

    if (error.message.includes("must be") || error.message.includes("Invalid") || error.message.includes("No valid fields")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    const updated = await adminDashService.resetEmployeePassword(id, newPassword);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);

    if (error.message.includes("required") || error.message.includes("must be")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { getAll, getById, delById, updateById, createEmployee, resetPassword };
