const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const fs = require('fs');
const path = require('path');

// @desc    Get all blogs with search, filter, pagination
// @route   GET /api/blogs
const getBlogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = '',
      status = '',
      sort = '-createdAt',
    } = req.query;

    const query = {};

    // Search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by category
    if (category) query.category = category;

    // Filter by status
    if (status) query.status = status;

    const total = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .populate('category', 'name color')
      .sort(sort)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({
      success: true,
      data: blogs,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
const getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('category', 'name color slug');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    // Increment views
    blog.views += 1;
    await blog.save();

    res.json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create blog
// @route   POST /api/blogs
const createBlog = async (req, res) => {
  try {
    const { title, description, content, category, tags, author, status, publishDate } = req.body;

    // Validate category exists
    const cat = await Category.findById(category);
    if (!cat) return res.status(400).json({ success: false, message: 'Invalid category' });

    const blogData = {
      title,
      description,
      content,
      category,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean)) : [],
      author: author || 'Admin',
      status:
        req.user.role === "admin"
          ? (status || "published")
          : "draft",
      publishDate: publishDate || Date.now(),
    };

    // Handle image upload
    if (req.file) {
      blogData.image = `/uploads/${req.file.filename}`;
    }

    const blog = await Blog.create(blogData);
    const populated = await blog.populate('category', 'name color');

    res.status(201).json({ success: true, data: populated, message: 'Blog created successfully' });
  } catch (error) {
    // Remove uploaded file if blog creation fails
    if (req.file) {
      fs.unlink(path.join(__dirname, '../uploads', req.file.filename), () => { });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    const { title, description, content, category, tags, author, status, publishDate } = req.body;

    // Validate category if provided
    if (category) {
      const cat = await Category.findById(category);
      if (!cat) return res.status(400).json({ success: false, message: 'Invalid category' });
    }

    const updateData = {
      ...(title && { title }),
      ...(description && { description }),
      ...(content && { content }),
      ...(category && { category }),
      ...(tags !== undefined && {
        tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean)
      }),
      ...(author && { author }),
      ...(status && { status }),
      ...(publishDate && { publishDate }),
    };

    // Handle new image upload
    if (req.file) {
      // Delete old image
      if (blog.image && blog.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', blog.image);
        if (fs.existsSync(oldPath)) fs.unlink(oldPath, () => { });
      }
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const updated = await Blog.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('category', 'name color');

    res.json({ success: true, data: updated, message: 'Blog updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    // Delete associated image
    if (blog.image && blog.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '..', blog.image);
      if (fs.existsSync(imgPath)) fs.unlink(imgPath, () => { });
    }

    // Delete associated comments
    await Comment.deleteMany({ blog: req.params.id });

    await blog.deleteOne();

    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/blogs/stats
const getStats = async (req, res) => {
  try {
    const [
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalCategories,
      totalViews,
      totalComments,
      recentBlogs,
      recentComments,
    ] = await Promise.all([
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Blog.countDocuments({ status: 'draft' }),
      Category.countDocuments(),
      Blog.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
      Comment.countDocuments(),
      Blog.find().populate('category', 'name color').sort('-createdAt').limit(5),
      Comment.find().populate('blog', 'title').sort('-createdAt').limit(5),
    ]);

    res.json({
      success: true,
      data: {
        totalBlogs,
        publishedBlogs,
        draftBlogs,
        totalCategories,
        totalViews: totalViews[0]?.total || 0,
        totalComments,
        recentBlogs,
        recentComments,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getBlogs, getBlog, createBlog, updateBlog, deleteBlog, getStats };
