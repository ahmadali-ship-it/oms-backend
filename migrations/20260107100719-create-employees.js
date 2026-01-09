'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employees', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      password: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      role: {
        type: Sequelize.ENUM('ADMIN', 'EMPLOYEE'),
        allowNull: false,
        defaultValue: 'EMPLOYEE',
      },

      employeeId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      department: {
        type: Sequelize.ENUM(
          'HR',
          'ENGINEERING',
          'SALES',
          'MARKETING',
          'FINANCE'
        ),
        allowNull: false,
      },

      designation: {
        type: Sequelize.ENUM(
          'INTERN',
          'JUNIOR',
          'SENIOR',
          'LEAD',
          'MANAGER'
        ),
        allowNull: false,
      },

      dateOfBirth: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      joiningDate: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      salary: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      phoneNumber: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      profileImageUrl: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM('CURRENT', 'OLD'),
        allowNull: false,
        defaultValue: 'CURRENT',
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employees');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Employees_role";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Employees_department";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Employees_designation";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Employees_status";'
    );
  }

};
