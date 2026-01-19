const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Admin access required"
    });
  }

  next();
};

// const employeeMiddleware = (req, res, next) => {
//   if (!req.user) {
//     return res.status(401).json({ message: "Unauthorized" });
//   }

//   if (req.user.role !== "EMPLOYEE") {
//     return res.status(403).json({
//       success: false,
//       message: "Forbidden: Employee access required"
//     });
//   }

//   next();
// };

const adminOrEmployeeMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.user.role !== "ADMIN" && req.user.role !== "EMPLOYEE") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Admin or Employee access required"
    });
  }

  next();
};

module.exports = { adminMiddleware, adminOrEmployeeMiddleware };
