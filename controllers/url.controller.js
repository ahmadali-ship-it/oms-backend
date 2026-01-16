const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { HeadObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");
const { Employees } = require("../models");

const getPresignedUrl = async (req, res) => {
  try {
    const { fileName, fileType } = req.query;

    if (!fileName || !fileType) {
      return res.status(400).json({ message: "fileName and fileType required" });
    }

    const key = `uploads/${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      ContentType: fileType,

    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300,
    });

    res.json({ uploadUrl, key });
  } catch (error) {
    console.error("PRESIGNED URL ERROR 👉", error);
    res.status(500).json({ message: "Presigned URL error" });
  }
};

const updateEmployeeProfile = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { avatar, phone } = req.body;

    // nothing to update
    if (!avatar && !phone) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const updateData = {};

    if (avatar) {
      updateData.profileImageUrl = avatar;
    }

    if (phone) {
      updateData.phoneNumber = phone;
    }

    await Employees.update(updateData, {
      where: { id: employeeId },
    });

    res.json({ message: "Profile updated successfully" });

  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    res.status(500).json({ message: "Profile update failed" });
  }
};



const testImageAccess = async (req, res) => {
  try {
    const { key } = req.query;

    if (!key) {
      return res.status(400).json({ message: "key is required" });
    }

    const command = new HeadObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    await s3.send(command);

    // agar yahan tak aa gaya → access allowed
    res.json({
      accessible: true,
      message: "Image is PUBLIC or accessible",
    });

  } catch (error) {
    if (error.name === "NotFound") {
      return res.status(404).json({ message: "Image not found" });
    }

    if (error.name === "AccessDenied") {
      return res.json({
        accessible: false,
        message: "Image is PRIVATE (AccessDenied)",
      });
    }

    console.error("IMAGE TEST ERROR:", error);
    res.status(500).json({ message: "Error testing image access" });
  }
};



const getPresignedGetUrl = async (key, expiresIn = 3600) => {
  if (!key) return null;

  try {
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    return await getSignedUrl(s3, command, { expiresIn });
  } catch (error) {
    console.error("PRESIGNED GET URL ERROR:", error);
    return null;
  }
};

module.exports = { getPresignedUrl, updateEmployeeProfile, testImageAccess, getPresignedGetUrl };
