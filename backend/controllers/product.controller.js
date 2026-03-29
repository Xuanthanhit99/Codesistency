import cloudinary from "../config/cloudinary.js";
import redis from "../config/redis.js";
import Product from "../models/product.model.js";

export const getAllProducts = async (req, res) => {
  try {
    const product = await Product.find({});
    res.status(200).json({
      message: "get all product success",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getFeaturedProducts = async (req, res) => {
  try {
    let featuredProducts = await redis.get("featured_products");

    if (featuredProducts) {
      res.status(200).json({
        data: JSON.parse(featuredProducts),
        message: "get data featuredProducts",
      });
    }

    featuredProducts = await Product.find({ isFeatured: true }).lean();

    if (!featuredProducts) {
      res.status(401).json({
        message: "get data featuredProducts not found",
      });
    }

    await redis.set("featured_products", JSON.stringify(featuredProducts));
    res.status(200).json({
      data: JSON.parse(featuredProducts),
      message: "get data featuredProducts",
    });
  } catch (error) {
    res.status(401).json({
      message: error.message,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, description, image, price, catetogy } = req.body;

    let cloudinaryResponse = null;

    if (image) {
      cloudinaryResponse = await cloudinary.uploader.upload(image, {
        folder: "products",
      });
    }

    const product = await Product.create({
      name,
      description,
      image: cloudinaryResponse?.secure_url
        ? cloudinaryResponse?.secure_url
        : "",
      price,
      catetogy,
    });
    res.status(200).json({
      message: "success create",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(401).json({
        message: "product not found",
      });
    }

    if (product.image) {
      const publicId = product.image.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(`products/${publicId}`);
    }

    await product.findByIdAndDelete(req.params.id);
    res.status(201).json({
      message: "delete success",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getRecommendationsProducts = async (req, res) => {
  try {
    const product = await Product.arguments([
      {
        $sample: { size: 3 },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          price: 1,
          image: 1,
        },
      },
    ]);
    res.status(201).json({
      message: "getRecommendationsProducts success",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProductsByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const product = await Product.find({ category });
    res.status(200).json({
      message: "success",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const toogleFeaturedproduct = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.find({ id });
    if (product) {
      product.isFeatured = !product.isFeatured;
      const updatedProduct = await product.save();

      await updatedProductFeaturedCache();
      res.status(200).json({
        message: "success",
        data: updatedProduct,
      });
      res.status(200).json({
        message: "not found",
      });
    } else {
      res.status(500).json({
        message: error.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

async function updatedProductFeaturedCache() {
    try {
        const productFeatured = await Product.find({isFeatured: true}).lean();
        await redis.set("product_featured",JSON.parse(productFeatured) )
    } catch (error) {
        
    }
}
