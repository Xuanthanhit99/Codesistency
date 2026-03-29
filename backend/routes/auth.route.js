import express from 'express';
import { login, logout, refreshToken, signUp } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('signup', signUp);

router.post('login', login);

router.post('logout', logout);

router.post('refresh-token', refreshToken);


export default router