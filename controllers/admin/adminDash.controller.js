const { where } = require("sequelize");
const { Employees } = require("../../models");

const getAll = async (req, res) => {
  try {
    const users = await Employees.findAll({
      attributes: { exclude: ["password"] },
    });

    const totalEmployees = await Employees.count();

    const totalActiveEmployees = await Employees.count({
      where: { status: "CURRENT" },
    });

    const totalDepartments = await Employees.count({
      distinct: true,
      col: "department",
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newJoins = await Employees.count({
      where: {
        joiningDate: {
          [require("sequelize").Op.gte]: thirtyDaysAgo,
        },
      },
    });

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalEmployees,
          totalActiveEmployees,
          totalDepartments,
          newJoinsLast30Days: newJoins,
        },
        users,
      },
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

    res.status(200).json({
      success: true,
      data: user,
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

    const employee = await Employees.findOne({ where: { id } });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const allowedUpdates = [
      "name",
      "department",
      "designation",
      "phoneNumber",
      "salary",
      "status",
      "joiningDate",
    ];

    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    await employee.update(updates);

    return res.status(200).json({
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};



module.exports = { getAll, getById, delById, updateById };
