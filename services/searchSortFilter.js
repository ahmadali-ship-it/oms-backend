const { Employees } = require("../models");
const { Op } = require("sequelize");
const { getPresignedGetUrl } = require("../resources/s3/url.service");

const searchSortFilter = async (query) => {
  const { search, sort, sortOrder, department, designation, page = 1, limit = 10 } = query;

  // Build where clause for search
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } }
    ];
  }

  // Add filters
  if (department) {
    whereClause.department = department.toUpperCase();
  }

  if (designation) {
    whereClause.designation = designation.toUpperCase();
  }

  // Build order clause for sorting
  const orderClause = [];

  if (sort) {
    const sortField = sort.toLowerCase();
    // Use sortOrder from query, default to ASC if not provided
    const order = sortOrder && sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

    if (sortField === "name") {
      orderClause.push(["name", order]);
    } else if (sortField === "department") {
      orderClause.push(["department", order]);
    } else if (sortField === "joiningdate") {
      orderClause.push(["joiningDate", order]);
    }
  } else {
    // Default sort by createdAt descending
    orderClause.push(["createdAt", "DESC"]);
  }

  // Pagination
  const pageNumber = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 10;
  const offset = (pageNumber - 1) * pageSize;

  // Get total count for pagination
  const totalCount = await Employees.count({ where: whereClause });

  // Fetch employees with pagination
  const employees = await Employees.findAll({
    where: whereClause,
    order: orderClause,
    limit: pageSize,
    offset: offset,
    attributes: { exclude: ["password"] },
  });

  // Add presigned URLs to profile images
  const employeesWithPresignedUrls = await Promise.all(
    employees.map(async (employee) => {
      const employeeData = employee.toJSON();
      if (employeeData.profileImageUrl) {
        employeeData.profileImageUrl = await getPresignedGetUrl(employeeData.profileImageUrl);
      }
      return employeeData;
    })
  );

  // Calculate stats (for dashboard)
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
        [Op.gte]: thirtyDaysAgo,
      },
    },
  });

  // Calculate pagination metadata
  const totalPages = Math.ceil(totalCount / pageSize);
  const hasNextPage = pageNumber < totalPages;
  const hasPrevPage = pageNumber > 1;

  return {
    stats: {
      totalEmployees,
      totalActiveEmployees,
      totalDepartments,
      newJoinsLast30Days: newJoins,
    },
    users: employeesWithPresignedUrls,
    pagination: {
      currentPage: pageNumber,
      pageSize: pageSize,
      totalCount: totalCount,
      totalPages: totalPages,
      hasNextPage: hasNextPage,
      hasPrevPage: hasPrevPage,
    },
  };
};

module.exports = searchSortFilter;
