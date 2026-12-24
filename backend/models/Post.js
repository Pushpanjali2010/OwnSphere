const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    // Post author
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Post text
    content: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    // Image information
    imageUrl: {
      type: String,
      default: null,
    },

    imagePublicId: {
      type: String,
      default: null,
    },

    // Users who liked the post
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Embedded comments
    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        text: {
          type: String,
          required: true,
          trim: true,
          maxlength: 500,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Ensure a post contains text or an image
postSchema.pre("validate", function () {
  if (!this.content && !this.imageUrl) {
    this.invalidate("content", "A post must contain text or an image");
  }
});

const Post = mongoose.model("Post", postSchema);

module.exports = Post;
