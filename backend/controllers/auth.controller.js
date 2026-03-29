import mongoose from "mongoose";
import User from "../models/user.model.js";
import JWT from "jsonwebtoken";
import dotenv from "dotenv";
import redis from "../config/redis.js";
dotenv.config();

const generateToken = (userId) => {
  const accessToken = JWT.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });
  const refreshToken = JWT.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
};

const storeRefreshToken = async (userId, refreshToken) => {
  await redis.set(
    `refresh_token:${userId}`,
    refreshToken,
    "EX",
    7 * 24 * 60 * 60 * 1000,
  );
};

const setCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    httOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: "15 * 60 * 1000",
  });
  res.cookie("refreshToken", refreshToken, {
    httOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: "7 * 24 * 60 * 60 * 1000",
  });
};

export const signUp = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const user = await User.create({ email, password, username });

    const { accessToken, refreshToken } = generateToken(user._id);
    await storeRefreshToken(user._id, refreshToken);

    setCookies(res, accessToken, refreshToken);

    res.status(201).json({
      data: {
        id: user._id,
        username,
        email,
        role: user.role,
      },
      message: "success",
      //   accessToken,
      //   refreshToken,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await User.comparePassword(password))) {
      const { accessToken, refreshToken } = generateToken(user._id);
      await storeRefreshToken(user._id, refreshToken);
      setCookies(user._id, accessToken, refreshToken);
    } else {
      return res.status(401).json({
        message: "invalid password",
      });
    }

    res.status(200).json({
      data: {
        id: user._id,
        username,
        email,
        role: user.role,
      },
      message: "success",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const decode = await JWT.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
      );
      redis.del(`refresh_token:${decode.userId}`);
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.status(200).json({
      message: "logout success",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        message: "no refresh token",
      });
    }
    const decode = await JWT.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    const storeRefreshToken = await redis.get(`refresh_token:${decode.userId}`);

    if (storeRefreshToken !== refreshToken) {
      return res.status(401).json({
        message: "no refresh token",
      });
    }

    const accessToken = JWT.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    });

    res.cookie("accessToken", accessToken, {
      httOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: "15 * 60 * 1000",
    });

    res.status(200).json({
        message: "refresh token successfully"
    })
  } catch (error) {
        res.status(500).json({
      message: error.message,
    });
  }
};
