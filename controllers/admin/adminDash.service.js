const { Employees, sequelize } = require("../../models");
const { Op } = require("sequelize");
const { getPresignedGetUrl } = require("../s3/url.service");
const searchSortFilter = require("../../services/searchSortFilter");

const createEmployee = async (employeeData) => {
  const {
    employeeId,
    name,
    email,
    phone,
    department,
    designation,
    joiningDate,
    salary,
    password,
    avatar,
    dateOfBirth,
  } = employeeData;

  const employee = await Employees.create({
    employeeId,
    name,
    email,
    password,
    phoneNumber: phone,
    department: department ? department.toUpperCase() : null,
    designation: designation ? designation.toUpperCase() : null,
    joiningDate: joiningDate || null,
    dateOfBirth: dateOfBirth || null,
    salary: salary ? parseInt(salary) : 0,
    profileImageUrl: avatar || null,
  });

  const responseData = employee.toJSON();
  delete responseData.password;

  return responseData;
};

const getAllEmployees = async (query) => {
  return await searchSortFilter(query);
};

const getEmployeeById = async (id) => {
  const user = await Employees.findOne({
    where: { id },
    attributes: { exclude: ["password"] },
  });

  if (!user) {
    return null;
  }

  const userData = user.toJSON();
  if (userData.profileImageUrl) {
    userData.profileImageUrl = await getPresignedGetUrl(userData.profileImageUrl);
  }

  return userData;
};

const deleteEmployeeById = async (id) => {
  const employee = await Employees.findOne({ where: { id } });

  if (!employee) {
    return null;
  }

  await employee.destroy();
  return true;
};

const updateEmployeeById = async (id, updateData) => {
  const {
    name,
    email,
    phoneNumber,
    employeeId,
    department,
    designation,
    dateOfBirth,
    joiningDate,
    salary,
  } = updateData;

  const employee = await Employees.findOne({ where: { id } });

  if (!employee) {
    return null;
  }

  const updates = {};

  // Handle each field: if present (including null), update it
  if (name !== undefined) {
    if (name && name.trim().length < 2) {
      throw new Error("Name must be at least 2 characters");
    }
    updates.name = name;
  }

  if (email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Invalid email format");
    }

    // Check uniqueness (excluding current employee)
    const existingEmail = await Employees.findOne({
      where: {
        email,
        id: { [Op.ne]: id },
      },
    });

    if (existingEmail) {
      throw new Error("Email already exists");
    }

    updates.email = email;
  }

  if (phoneNumber !== undefined) {
    updates.phoneNumber = phoneNumber;
  }

  if (employeeId !== undefined) {
    if (employeeId && employeeId.trim().length < 1) {
      throw new Error("Employee ID must be at least 1 character");
    }

    // Check uniqueness (excluding current employee)
    const existingEmployeeId = await Employees.findOne({
      where: {
        employeeId,
        id: { [Op.ne]: id },
      },
    });

    if (existingEmployeeId) {
      throw new Error("Employee ID already exists");
    }

    updates.employeeId = employeeId;
  }

  if (department !== undefined) {
    const validDepartments = ["HR", "ENGINEERING", "SALES", "MARKETING", "FINANCE"];
    if (department !== null && department !== "" && !validDepartments.includes(department.toUpperCase())) {
      throw new Error(`Department must be one of: ${validDepartments.join(", ")}`);
    }
    updates.department = department && department !== "" ? department.toUpperCase() : null;
  }

  if (designation !== undefined) {
    const validDesignations = ["INTERN", "JUNIOR", "SENIOR", "LEAD", "MANAGER"];
    if (designation !== null && designation !== "" && !validDesignations.includes(designation.toUpperCase())) {
      throw new Error(`Designation must be one of: ${validDesignations.join(", ")}`);
    }
    updates.designation = designation && designation !== "" ? designation.toUpperCase() : null;
  }

  if (dateOfBirth !== undefined) {
    if (dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
      throw new Error("dateOfBirth must be in YYYY-MM-DD format");
    }
    updates.dateOfBirth = dateOfBirth;
  }

  if (joiningDate !== undefined) {
    if (joiningDate && !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) {
      throw new Error("joiningDate must be in YYYY-MM-DD format");
    }
    updates.joiningDate = joiningDate;
  }

  if (salary !== undefined) {
    if (salary !== null && (isNaN(salary) || salary < 0)) {
      throw new Error("Salary must be a positive number or null");
    }
    updates.salary = salary === null ? null : parseInt(salary);
  }

  // If no updates provided
  if (Object.keys(updates).length === 0) {
    throw new Error("No valid fields to update");
  }

  // Use transaction to ensure atomicity of uniqueness checks and update
  const transaction = await sequelize.transaction();

  try {
    // Re-check uniqueness within transaction to prevent race conditions
    if (email !== undefined) {
      const existingEmail = await Employees.findOne({
        where: {
          email,
          id: { [Op.ne]: id },
        },
        transaction,
      });

      if (existingEmail) {
        await transaction.rollback();
        throw new Error("Email already exists");
      }
    }

    if (employeeId !== undefined) {
      const existingEmployeeId = await Employees.findOne({
        where: {
          employeeId,
          id: { [Op.ne]: id },
        },
        transaction,
      });

      if (existingEmployeeId) {
        await transaction.rollback();
        throw new Error("Employee ID already exists");
      }
    }

    // Update employee within transaction
    await employee.update(updates, { transaction });

    // Fetch updated employee with presigned URL within transaction
    const updatedEmployee = await Employees.findOne({
      where: { id },
      attributes: { exclude: ["password"] },
      transaction,
    });

    // Commit transaction
    await transaction.commit();

    const employeeData = updatedEmployee.toJSON();
    if (employeeData.profileImageUrl) {
      employeeData.profileImageUrl = await getPresignedGetUrl(employeeData.profileImageUrl);
    }

    return employeeData;
  } catch (error) {
    // Rollback transaction on error
    await transaction.rollback();
    throw error;
  }
};

const resetEmployeePassword = async (id, newPassword) => {
  if (!newPassword) {
    throw new Error("newPassword is required");
  }

  if (newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  const employee = await Employees.findOne({ where: { id } });

  if (!employee) {
    return null;
  }

  // Update password (will be hashed by beforeUpdate hook)
  await employee.update({ password: newPassword });

  return true;
};

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  deleteEmployeeById,
  updateEmployeeById,
  resetEmployeePassword,
};
