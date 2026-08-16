const userService = require('../../services/userService');

/**
 * GET /api/admin/users
 */
const getUsers = async (req, res, next) => {
  try {
    const result = await userService.getUsers(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users/:id
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/deactivate
 */
const deactivateUser = async (req, res, next) => {
  try {
    const user = await userService.deactivateUser(req.params.id, req.admin._id, req.body.reason);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({ success: true, message: 'User deactivated.', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/reactivate
 */
const reactivateUser = async (req, res, next) => {
  try {
    const user = await userService.reactivateUser(req.params.id, req.admin._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({ success: true, message: 'User reactivated.', data: user });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUserById, deactivateUser, reactivateUser };
