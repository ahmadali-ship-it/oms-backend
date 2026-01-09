const bcrypt = require("bcrypt");

module.exports = (sequelize, DataTypes) => {
  const Employees = sequelize.define(
    "Employees",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: { type: DataTypes.STRING, allowNull: false },

      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      password: { type: DataTypes.STRING, allowNull: false },

      role: {
        type: DataTypes.ENUM("ADMIN", "EMPLOYEE"),
        defaultValue: "EMPLOYEE",
      },

      employeeId: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },

      department: {
        type: DataTypes.ENUM(
          "HR",
          "ENGINEERING",
          "SALES",
          "MARKETING",
          "FINANCE"
        ),
      },

      designation: {
        type: DataTypes.ENUM(
          "INTERN",
          "JUNIOR",
          "SENIOR",
          "LEAD",
          "MANAGER"
        ),
      },

      dateOfBirth: DataTypes.DATEONLY,
      joiningDate: DataTypes.DATEONLY,
      salary: DataTypes.INTEGER,
      phoneNumber: DataTypes.STRING,
      profileImageUrl: DataTypes.STRING,

      status: {
        type: DataTypes.ENUM("CURRENT", "OLD"),
        defaultValue: "CURRENT",
      },
    },
    {
      tableName: "Employees", // migration se match hona chahiye
      timestamps: true,
      hooks: {
        beforeCreate: async (employee) => {
          employee.password = await bcrypt.hash(employee.password, 10);
        },
        beforeUpdate: async (employee) => {
          if (employee.changed("password")) {
            employee.password = await bcrypt.hash(employee.password, 10);
          }
        },
      },
    }
  );

  return Employees;
};
