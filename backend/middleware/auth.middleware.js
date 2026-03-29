import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
  try {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
      res.status(401).json({
        message: "unauthorized- no access token",
      });
    }
    try {
      const decode = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);

      const user = await User.findById(decode.userId).select("-password");

      if (!user) {
        res.status(401).json({
          message: "user not found",
        });
      }
      req.user = user;
      next();
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        res.status(401).json({
          message: error.message,
        });
      } else {
        throw error;
      }
    }
  } catch (error) {
    res.status(401).json({
      message: error.message,
    });
  }
};

export const adminRoute = async (req, res, next) => {
  try {
    if(req.user && req.user.role === "admin" ) {
        next()
    } else {
        res.status(403).json({
        message: "access denied- admin only",
      });
    }
  } catch (error) {
     res.status(403).json({
        message: error.message,
      });
  }
};
