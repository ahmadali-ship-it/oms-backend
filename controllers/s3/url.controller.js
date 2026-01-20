const urlService = require("./url.service");

const getPresignedUrl = async (req, res) => {
  try {
    const { fileName, fileType } = req.query;
    const result = await urlService.generatePresignedUrl(fileName, fileType);

    res.json(result);
  } catch (error) {
    console.error("PRESIGNED URL ERROR 👉", error);
    res.status(500).json({ message: error.message || "Presigned URL error" });
  }
};

const updateEmployeeProfile = async (req, res) => {
  try {
    const employeeId = req.user.id;
    await urlService.updateEmployeeProfile(employeeId, req.body);

    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    res.status(500).json({ message: error.message || "Profile update failed" });
  }
};

const testImageAccess = async (req, res) => {
  try {
    const { key } = req.query;
    const result = await urlService.testImageAccess(key);

    res.json(result);
  } catch (error) {
    if (error.message === "Image not found") {
      return res.status(404).json({ message: error.message });
    }

    console.error("IMAGE TEST ERROR:", error);
    res.status(500).json({ message: "Error testing image access" });
  }
};

// Export for use in other services
const getPresignedGetUrl = urlService.getPresignedGetUrl;

module.exports = { getPresignedUrl, updateEmployeeProfile, testImageAccess, getPresignedGetUrl };
