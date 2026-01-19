const { where } = require("sequelize");
const { Employees } = require("../../models");
const { getPresignedGetUrl } = require("../url.controller");
const searchSortFilter = require("../../services/SearcSortFilter");


const createEmployee = async (req, res) => {
  try {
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
    } = req.body;

    if (!employeeId || !name || !email || !password) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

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

    res.status(201).json({
      message: "Employee created successfully",
      data: responseData,
    });

  } catch (error) {
    console.error("DETAILED ERROR:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "Email or Employee ID already exists" });
    }

    res.status(400).json({
      message: "Validation error",
      error: error.message,
    });
  }
};


// const getAll = async (req, res) => {
//   try {
//     const users = await Employees.findAll({
//       attributes: { exclude: ["password"] },
//     });

//     const usersWithPresignedUrls = await Promise.all(
//       users.map(async (user) => {
//         const userData = user.toJSON();
//         if (userData.profileImageUrl) {
//           userData.profileImageUrl = await getPresignedGetUrl(userData.profileImageUrl);
//         }
//         return userData;
//       })
//     );

//     const totalEmployees = await Employees.count();

//     const totalActiveEmployees = await Employees.count({
//       where: { status: "CURRENT" },
//     });

//     const totalDepartments = await Employees.count({
//       distinct: true,
//       col: "department",
//     });

//     const thirtyDaysAgo = new Date();
//     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

//     const newJoins = await Employees.count({
//       where: {
//         joiningDate: {
//           [require("sequelize").Op.gte]: thirtyDaysAgo,
//         },
//       },
//     });

//     res.status(200).json({
//       success: true,
//       data: {
//         stats: {
//           totalEmployees,
//           totalActiveEmployees,
//           totalDepartments,
//           newJoinsLast30Days: newJoins,
//         },
//         users: usersWithPresignedUrls,
//       },
//     });
//   } catch (error) {
//     console.error("ADMIN DASH ERROR 👉", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };
const getAll = async (req, res) => {
  try {
    const result = await searchSortFilter(req.query);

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

    const user = await Employees.findOne({
      where: { id },
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const userData = user.toJSON();
    if (userData.profileImageUrl) {
      userData.profileImageUrl = await getPresignedGetUrl(userData.profileImageUrl);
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

    const employee = await Employees.findOne({
      where: { id }
    });
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found',
      });
    }

    await employee.destroy();

    return res.status(200).json({
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.log(error); // 👈 YE LINE
    return res.status(500).json({
      message: 'Internal server error',
    });
  }

};
const updateById = async (req, res) => {
  try {
    const { id } = req.params;
    const Op = require("sequelize").Op;

    const employee = await Employees.findOne({ where: { id } });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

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
    } = req.body;

    const updates = {};

    // Handle each field: if present (including null), update it
    if (name !== undefined) {
      if (name && name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Name must be at least 2 characters",
        });
      }
      updates.name = name;
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format",
        });
      }

      // Check uniqueness (excluding current employee)
      const existingEmail = await Employees.findOne({
        where: {
          email,
          id: { [Op.ne]: id },
        },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      updates.email = email;
    }

    if (phoneNumber !== undefined) {
      updates.phoneNumber = phoneNumber;
    }

    if (employeeId !== undefined) {
      if (employeeId && employeeId.trim().length < 1) {
        return res.status(400).json({
          success: false,
          message: "Employee ID must be at least 1 character",
        });
      }

      // Check uniqueness (excluding current employee)
      const existingEmployeeId = await Employees.findOne({
        where: {
          employeeId,
          id: { [Op.ne]: id },
        },
      });

      if (existingEmployeeId) {
        return res.status(409).json({
          success: false,
          message: "Employee ID already exists",
        });
      }

      updates.employeeId = employeeId;
    }

    if (department !== undefined) {
      const validDepartments = ["HR", "ENGINEERING", "SALES", "MARKETING", "FINANCE"];
      if (department !== null && department !== "" && !validDepartments.includes(department.toUpperCase())) {
        return res.status(400).json({
          success: false,
          message: `Department must be one of: ${validDepartments.join(", ")}`,
        });
      }
      updates.department = department && department !== "" ? department.toUpperCase() : null;
    }

    if (designation !== undefined) {
      const validDesignations = ["INTERN", "JUNIOR", "SENIOR", "LEAD", "MANAGER"];
      if (designation !== null && designation !== "" && !validDesignations.includes(designation.toUpperCase())) {
        return res.status(400).json({
          success: false,
          message: `Designation must be one of: ${validDesignations.join(", ")}`,
        });
      }
      updates.designation = designation && designation !== "" ? designation.toUpperCase() : null;
    }

    if (dateOfBirth !== undefined) {
      if (dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
        return res.status(400).json({
          success: false,
          message: "dateOfBirth must be in YYYY-MM-DD format",
        });
      }
      updates.dateOfBirth = dateOfBirth;
    }

    if (joiningDate !== undefined) {
      if (joiningDate && !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) {
        return res.status(400).json({
          success: false,
          message: "joiningDate must be in YYYY-MM-DD format",
        });
      }
      updates.joiningDate = joiningDate;
    }

    if (salary !== undefined) {
      if (salary !== null && (isNaN(salary) || salary < 0)) {
        return res.status(400).json({
          success: false,
          message: "Salary must be a positive number or null",
        });
      }
      updates.salary = salary === null ? null : parseInt(salary);
    }

    // If no updates provided
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    await employee.update(updates);

    // Fetch updated employee with presigned URL
    const updatedEmployee = await Employees.findOne({
      where: { id },
      attributes: { exclude: ["password"] },
    });

    const employeeData = updatedEmployee.toJSON();
    if (employeeData.profileImageUrl) {
      employeeData.profileImageUrl = await getPresignedGetUrl(employeeData.profileImageUrl);
    }

    return res.status(200).json({
      success: true,
      data: employeeData,
    });
  } catch (error) {
    console.error("UPDATE EMPLOYEE ERROR:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Email or Employee ID already exists",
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

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "newPassword is required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const employee = await Employees.findOne({ where: { id } });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Update password (will be hashed by beforeUpdate hook)
    await employee.update({ password: newPassword });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { getAll, getById, delById, updateById, createEmployee, resetPassword };
