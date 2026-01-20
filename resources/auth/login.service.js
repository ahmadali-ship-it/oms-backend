const { Employees } = require("../../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const login = async (email, password) => {
  const employee = await Employees.findOne({ where: { email } });

  if (!employee) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(password, employee.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  const token = jwt.sign(
    { id: employee.id, role: employee.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return {
    token,
    role: employee.role,
    employeeId: employee.id,
  };
};

module.exports = { login };
