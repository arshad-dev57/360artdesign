const userModel = require("../models/user");

const getUser = (req, res) => {
  const user = userModel.getUser();

  res.json({
    success: true,
    data: user
  });
};

module.exports = {
  getUser
};