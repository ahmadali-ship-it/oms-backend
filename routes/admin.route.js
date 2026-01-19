const express = require("express");
const { getAll, getById, delById, updateById, createEmployee, resetPassword } = require("../controllers/admin/adminDash.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { adminMiddleware, adminOrEmployeeMiddleware } = require("../middlewares/role.middleware");

const router = express.Router();


router.get("/dash", authMiddleware, adminOrEmployeeMiddleware, getAll);
router.get("/employee/:id", authMiddleware, adminOrEmployeeMiddleware, getById);
router.delete('/employee/:id', authMiddleware, adminMiddleware, delById);
router.put("/employee/:id/password", authMiddleware, adminMiddleware, resetPassword);
router.put("/employee/:id", authMiddleware, adminMiddleware, updateById);

router.post("/create", authMiddleware, adminMiddleware, createEmployee);



module.exports = router;
