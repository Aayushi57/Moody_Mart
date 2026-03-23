import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Mood from "../models/Mood.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import StoreSetting from "../models/StoreSetting.js";
import Testimonial from "../models/Testimonial.js";
import User from "../models/User.js";
import { slugify } from "../utils/slugify.js";

dotenv.config();

const frontendDataModule = await import("./products.js");
const { categories, moodMap, products, testimonials } = frontendDataModule;

const moodMeta = {
  Happy: {
    label: "You're glowing!",
    description: "Bright, colorful picks to match your energy",
    emoji: "\u{1F60A}",
    color: "#F59E0B",
  },
  Sad: {
    label: "A little down?",
    description: "Comfort items to lift your spirits",
    emoji: "\u{1F622}",
    color: "#6366F1",
  },
  Relax: {
    label: "Chill mode on",
    description: "Calming essentials for a peaceful evening",
    emoji: "\u{1F60C}",
    color: "#10B981",
  },
  Party: {
    label: "Let's get lit!",
    description: "Bold, festive choices for the night ahead",
    emoji: "\u{1F389}",
    color: "#EC4899",
  },
  Study: {
    label: "Focus activated",
    description: "Tools to maximize your productivity",
    emoji: "\u{1F4DA}",
    color: "#06B6D4",
  },
};

const sampleReviews = [
  {
    name: "Arjun M.",
    rating: 5,
    text: "Absolutely love it! Quality is top-notch and delivery was super fast.",
  },
  {
    name: "Sneha K.",
    rating: 4,
    text: "Great product. Exactly as described. Would definitely recommend.",
  },
  {
    name: "Dev Patel",
    rating: 5,
    text: "Best purchase this year! The mood recommendation was spot-on.",
  },
];

async function resetCollections() {
  await Promise.all([
    Category.deleteMany({}),
    Mood.deleteMany({}),
    Product.deleteMany({}),
    Testimonial.deleteMany({}),
    Review.deleteMany({}),
    Coupon.deleteMany({}),
    Order.deleteMany({}),
    User.deleteMany({}),
    StoreSetting.deleteMany({}),
  ]);
}

async function seed() {
  await connectDatabase();
  await resetCollections();

  const categoryDocs = await Category.insertMany(
    categories.map((category, index) => ({
      name: category.name,
      slug: slugify(category.name),
      icon: category.icon,
      color: category.color,
      sortOrder: index,
    })),
  );
  const categoryByName = new Map(
    categoryDocs.map((category) => [category.name, category]),
  );
  const categoryNameById = new Map(
    categoryDocs.map((category) => [category._id.toString(), category.name]),
  );

  await Mood.insertMany(
    Object.entries(moodMap).map(([name, categoryNames]) => ({
      name,
      slug: slugify(name),
      label: moodMeta[name]?.label || name,
      description: moodMeta[name]?.description || "",
      emoji: moodMeta[name]?.emoji || "",
      color: moodMeta[name]?.color || "#4F46E5",
      categoryIds: categoryNames
        .map((categoryName) => categoryByName.get(categoryName)?._id)
        .filter(Boolean),
    })),
  );

  const productDocs = await Product.insertMany(
    products.map((product, index) => ({
      title: product.title,
      slug: slugify(product.title),
      sku: `MM-${1000 + index}`,
      category: categoryByName.get(product.category)?._id,
      price: product.price,
      originalPrice: product.originalPrice || null,
      description: product.description,
      shortDescription: product.description,
      imageUrl: product.image,
      tags: product.tags || [],
      badge: product.badge || null,
      badgeColor: product.badgeColor || null,
      stockQuantity: 20 + ((index % 6) + 1) * 7,
      ratingAvg: product.rating || 0,
      reviewsCount: product.reviews || 0,
      isActive: true,
      isFeatured: index < 8,
      isTrending: Boolean(product.badge),
    })),
  );

  await Testimonial.insertMany(
    testimonials.map((testimonial, index) => ({
      name: testimonial.name,
      role: testimonial.role,
      avatarUrl: testimonial.avatar,
      text: testimonial.text,
      rating: testimonial.rating,
      sortOrder: index,
      isActive: true,
    })),
  );

  await Coupon.create({
    code: "MOODY10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 1000,
    isActive: true,
  });

  const adminPasswordHash = await User.hashPassword(
    process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
  );
  const userPasswordHash = await User.hashPassword("User@12345");

  const [adminUser, customerUser] = await User.create([
    {
      name: "Admin",
      email: process.env.SEED_ADMIN_EMAIL || "admin@moodymart.com",
      passwordHash: adminPasswordHash,
      role: "admin",
    },
    {
      name: "Ananya Sharma",
      email: "ananya@example.com",
      phone: "9876543210",
      passwordHash: userPasswordHash,
      role: "customer",
      addresses: [
        {
          fullName: "Ananya Sharma",
          email: "ananya@example.com",
          phone: "9876543210",
          line1: "42, Sunshine Apartments, Linking Road",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400050",
          country: "India",
          isDefault: true,
        },
      ],
    },
  ]);

  for (let index = 0; index < Math.min(productDocs.length, 8); index += 1) {
    await Review.create({
      product: productDocs[index]._id,
      user: customerUser._id,
      userName: sampleReviews[index % sampleReviews.length].name,
      rating: sampleReviews[index % sampleReviews.length].rating,
      comment: sampleReviews[index % sampleReviews.length].text,
      avatarUrl: `https://i.pravatar.cc/40?img=${index + 3}`,
      status: "approved",
    });
  }

  const sampleOrders = [
    {
      orderNumber: "MM2401",
      status: "delivered",
      paymentMethod: "card",
      items: [productDocs[0], productDocs[2]],
    },
    {
      orderNumber: "MM2389",
      status: "shipped",
      paymentMethod: "upi",
      items: [productDocs[6]],
    },
    {
      orderNumber: "MM2356",
      status: "processing",
      paymentMethod: "cod",
      items: [productDocs[4], productDocs[10], productDocs[14]],
    },
  ];

  for (const sample of sampleOrders) {
    const orderItems = sample.items.map((product) => ({
      product: product._id,
      productTitle: product.title,
      productImageUrl: product.imageUrl,
      categoryName: categoryNameById.get(product.category.toString()) || "",
      unitPrice: product.price,
      quantity: 1,
      lineTotal: product.price,
    }));

    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = subtotal > 499 ? 0 : 49;

    await Order.create({
      orderNumber: sample.orderNumber,
      user: customerUser._id,
      items: orderItems,
      addressSnapshot: {
        fullName: "Ananya Sharma",
        email: "ananya@example.com",
        phone: "9876543210",
        line1: "42, Sunshine Apartments, Linking Road",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
        country: "India",
      },
      status: sample.status,
      paymentStatus: sample.paymentMethod === "cod" ? "pending" : "paid",
      paymentMethod: sample.paymentMethod,
      subtotal,
      discountAmount: 0,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
      placedAt: new Date(),
      statusHistory: [{ status: sample.status, note: "Seeded order." }],
    });
  }

  await StoreSetting.create({
    storeName: "Moody Mart",
    tagline: "AI-Powered Mood Shopping",
    supportEmail: "support@moodymart.com",
    supportPhone: "+91 98765 43210",
    currency: "INR",
    language: "English",
  });

  console.log("Database seeded successfully.");
  console.log(
    `Admin login: ${adminUser.email} / ${process.env.SEED_ADMIN_PASSWORD || "Admin@12345"}`,
  );
  console.log(`Customer login: ${customerUser.email} / User@12345`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
