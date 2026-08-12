const express = require("express");
const router = express.Router();

const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");

// Create Post
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;

    const newPost = new Post({
      content,
      user: req.user.userId,
    });

    await newPost.save();

    const populatedPost = await newPost.populate("user", "username email");

    res.status(201).json({
      message: "Post created",
      post: populatedPost,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().populate("user", "username email");
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.user.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    await post.deleteOne();

    res.json({
      message: "Post deleted",
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});
router.put("/:id/like", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const alreadyLiked = post.likes.includes(req.user.userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.user.userId
      );
    } else {
      post.likes.push(req.user.userId);
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("user", "username email");

    res.json(updatedPost);

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});
module.exports = router;