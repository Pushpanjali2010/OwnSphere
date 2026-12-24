const Post = require("../models/Post");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

// Create a new post
const createPost = async (req, res) => {
  let uploadedImagePublicId = null;

  try {
    const { content } = req.body;

    // Content must be a string
    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Post content must be a string",
      });
    }

    // Maximum content length: 2000 characters
    if (content && content.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Post content cannot exceed 2000 characters",
      });
    }

    // 1. Validate post content or image
    if ((!content || !content.trim()) && !req.file) {
      return res.status(400).json({
        success: false,
        message: "A post must contain text or an image",
      });
    }

    let imageUrl = null;
    let imagePublicId = null;

    // 2. Upload image if provided
    if (req.file) {
      const image = await uploadToCloudinary(req.file.buffer);

      imageUrl = image.imageUrl;
      imagePublicId = image.imagePublicId;

      uploadedImagePublicId = imagePublicId;
    }

    // 3. Create post in MongoDB
    const post = await Post.create({
      author: req.user,
      content: content?.trim() || "",
      imageUrl,
      imagePublicId,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    // Clean up Cloudinary image if database creation fails
    if (uploadedImagePublicId) {
      try {
        const cloudinary = require("../config/cloudinary");

        await cloudinary.uploader.destroy(uploadedImagePublicId);
      } catch (cleanupError) {
        console.error("Image cleanup failed:", cleanupError);
      }
    }

    console.error("Create post error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create post",
    });
  }
};

//Get All Posts
const getAllPosts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      Post.find()
        .populate("author", "name username")
        .populate("likes", "name username")
        .populate("comments.user", "name username")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Post.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      posts,
    });
  } catch (error) {
    console.error("Get all posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch posts",
    });
  }
};

//getPostById
const mongoose = require("mongoose");
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check whether the provided ID is valid
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // Find the post using its ID
    const post = await Post.findById(id).populate("author", "name username");

    // Check whether the post exists
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    console.error("Get post by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch post",
    });
  }
};

//Like-Unlike
const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const alreadyLiked = post.likes.some(
      (likedUserId) => likedUserId.toString() === userId.toString(),
    );

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likes.length,
      isLiked: !alreadyLiked,
    });
  } catch (error) {
    console.error("Toggle like error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to like/unlike post",
    });
  }
};

// Delete a post (only its author can delete it)
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findOneAndDelete({
      _id: id,
      author: req.user,
    });

    if (!post) {
      const existingPost = await Post.exists({ _id: id });

      return res.status(existingPost ? 403 : 404).json({
        success: false,
        message: existingPost
          ? "You can only delete your own posts"
          : "Post not found",
      });
    }

    // Delete associated image from Cloudinary
    if (post.imagePublicId) {
      try {
        const cloudinary = require("../config/cloudinary");
        await cloudinary.uploader.destroy(post.imagePublicId);
      } catch (cleanupError) {
        console.error("Cloudinary image cleanup failed:", cleanupError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete post error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete post",
    });
  }
};

//Add Comment
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 500 characters",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    post.comments.push({
      user: req.user,
      text: text.trim(),
    });

    await post.save();

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: post.comments[post.comments.length - 1],
    });
  } catch (error) {
    console.error("Add comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
};
module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  toggleLike,
  addComment,
  deletePost,
};
