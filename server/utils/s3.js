const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

const {
  NodeHttpHandler,
} = require("@smithy/node-http-handler");

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;

const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
const AWS_S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

const isR2 = R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY;
const isS3 = AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY && AWS_S3_BUCKET_NAME;

let s3Client;

if (isR2) {
  s3Client = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
  });
} else if (isS3) {
  s3Client = new S3Client({
    region: "us-east-1",
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
  });
}

const getPublicUrl = (key) => {
  if (isR2) {
    return `https://pub-${R2_ACCOUNT_ID}.${R2_BUCKET_NAME}.r2.cloudflarestorage.com/${key}`;
  }
  if (isS3) {
    return `https://${AWS_S3_BUCKET_NAME}.s3.amazonaws.com/${key}`;
  }
  return null;
};

async function uploadFile(file, folder = "guidelines") {
  if (!s3Client) {
    throw new Error("No S3/R2 credentials configured");
  }

  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const key = `${folder}/${timestamp}-${random}-${file.originalname}`;

  const command = new PutObjectCommand({
    Bucket: isR2 ? R2_BUCKET_NAME : AWS_S3_BUCKET_NAME,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  await s3Client.send(command);

  return {
    key,
    url: getPublicUrl(key),
    bucket: isR2 ? R2_BUCKET_NAME : AWS_S3_BUCKET_NAME,
  };
}

async function getFileUrl(key) {
  if (!s3Client) {
    throw new Error("No S3/R2 credentials configured");
  }

  return getPublicUrl(key);
}

async function deleteFile(key) {
  if (!s3Client) {
    throw new Error("No S3/R2 credentials configured");
  }

  const command = new DeleteObjectCommand({
    Bucket: isR2 ? R2_BUCKET_NAME : AWS_S3_BUCKET_NAME,
    Key: key,
  });

  await s3Client.send(command);
}

function isConfigured() {
  return !!(isR2 || isS3);
}

module.exports = {
  uploadFile,
  getFileUrl,
  deleteFile,
  isConfigured,
  getPublicUrl,
};