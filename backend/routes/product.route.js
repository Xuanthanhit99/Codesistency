import express from 'express';
import { createProduct, deleteProduct, getAllProducts, getFeaturedProducts, getProductsByCategory, getRecommendationsProducts, toogleFeaturedproduct } from '../controllers/product.controller.js';
import { adminRoute, protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get("/",protectRoute, adminRoute, getAllProducts)
router.get("/featured", getFeaturedProducts)
router.post("/",protectRoute, adminRoute,createProduct)
router.post("/delete/:id",protectRoute, adminRoute,deleteProduct)
router.get("/recommendations",getRecommendationsProducts)
router.post("/category/:category",getProductsByCategory)
router.patch("/:id",protectRoute, adminRoute,toogleFeaturedproduct)

export default router