const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { HeadObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../../config/S3");
const { Employees } = require("../../models");

const generatePresignedUrl = async (fileName, fileType) => {
  if (!fileName || !fileType) {
    throw new Error("fileName and fileType required");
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

  return { uploadUrl, key };
};

const updateEmployeeProfile = async (employeeId, updateData) => {
  const { avatar, phone } = updateData;

  if (!avatar && !phone) {
    throw new Error("Nothing to update");
  }

  const updateFields = {};

  if (avatar) {
    updateFields.profileImageUrl = avatar;
  }

  if (phone) {
    updateFields.phoneNumber = phone;
  }

  await Employees.update(updateFields, {
    where: { id: employeeId },
  });

  return true;
};

const testImageAccess = async (key) => {
  if (!key) {
    throw new Error("key is required");
  }

  const command = new HeadObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
  });

  try {
    await s3.send(command);
    return {
      accessible: true,
      message: "Image is PUBLIC or accessible",
    };
  } catch (error) {
    if (error.name === "NotFound") {
      throw new Error("Image not found");
    }

    if (error.name === "AccessDenied") {
      return {
        accessible: false,
        message: "Image is PRIVATE (AccessDenied)",
      };
    }

    throw error;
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

module.exports = {
  generatePresignedUrl,
  updateEmployeeProfile,
  testImageAccess,
  getPresignedGetUrl,
};
