const cloudinary = require('cloudinary').v2;
const fs = require('fs');

/**
 * @desc    Upload a single image to Cloudinary (using unsigned upload to bypass permissions)
 * @route   POST /api/v1/upload
 * @access  Private
 */
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('No image file provided.');
      err.statusCode = 400;
      return next(err);
    }

    // Since API keys are restricted, we do an UNSIGNED upload using the preset
    const result = await cloudinary.uploader.unsigned_upload(
      req.file.path,
      'campus_market_unsigned'
    );

    // Clean up local temp file
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    if (!result.secure_url) {
      const err = new Error('Cloudinary upload failed (no URL returned).');
      err.statusCode = 500;
      return next(err);
    }

    res.status(200).json({
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    // Clean up local temp file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    // Pass real error
    error.statusCode = error.http_code || 500;
    next(error);
  }
};
