'use strict';
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

module.exports = {
  async up(queryInterface) {
    const hashedPassword = await bcrypt.hash("password123", 10);

    const employees = [];

    // Admin
    employees.push({
      id: uuidv4(),
      name: "Admin User",
      email: "admin@test.com",
      password: hashedPassword,
      role: "ADMIN",
      employeeId: "EMP-000",
      department: "HR",
      designation: "MANAGER",
      joiningDate: new Date(),
      salary: 200000,
      status: "CURRENT",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Employees
    for (let i = 1; i <= 20; i++) {
      employees.push({
        id: uuidv4(),
        name: `Employee ${i}`,
        email: `employee${i}@test.com`,
        password: hashedPassword,
        role: "EMPLOYEE",
        employeeId: `EMP-${100 + i}`,
        department: "ENGINEERING",
        designation: "JUNIOR",
        joiningDate: new Date(),
        salary: 50000 + i * 1000,
        status: "CURRENT",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await queryInterface.bulkInsert("Employees", employees);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("Employees", null, {});
  },
};
