const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Log every incoming request so you can see it in the terminal
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`, req.body);
  next();
});

let posts = [];
let comments = [];
let nextPostId = 1;
let nextCommentId = 1;

// 1. Read all posts
app.get("/posts", (req, res) => {
  res.status(200).json(posts);
});

// 2. Read a single post
app.get("/posts/:id", (req, res) => {
  const post = posts.find((p) => String(p.id) === String(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.status(200).json(post);
});

// 3. Create a post (accepts any field names the frontend sends)
app.post("/posts", (req, res) => {
  const titleOrName = req.body.title ?? req.body.name ?? "";
  const bodyOrContent = req.body.content ?? req.body.body ?? req.body.text ?? "";

  const post = {
    ...req.body,
    id: nextPostId++,
    name: req.body.name ?? titleOrName,
    title: req.body.title ?? titleOrName,
    content: bodyOrContent,
  };

  posts.push(post);
  res.status(201).json(post);
});

// 4. Edit a post
app.put("/posts/:id", (req, res) => {
  const post = posts.find((p) => String(p.id) === String(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });

  Object.assign(post, req.body);
  if (req.body.title !== undefined && req.body.name === undefined) post.name = req.body.title;
  if (req.body.name !== undefined && req.body.title === undefined) post.title = req.body.name;

  res.status(200).json(post);
});

// 5. Delete a post
app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => String(p.id) === String(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });

  const [deletedPost] = posts.splice(index, 1);
  comments = comments.filter((c) => String(c.postId) !== String(req.params.id));

  res.status(200).json({ message: "Post deleted", post: deletedPost });
});

// 6. Read comments for a post
app.get("/posts/:id/comments", (req, res) => {
  const post = posts.find((p) => String(p.id) === String(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });

  const postComments = comments.filter((c) => String(c.postId) === String(req.params.id));
  res.status(200).json(postComments);
});

// 7. Add a comment to a post
app.post("/posts/:id/comments", (req, res) => {
  const post = posts.find((p) => String(p.id) === String(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });

  const commentText = req.body.comment ?? req.body.content ?? req.body.text ?? "";
  const newComment = {
    ...req.body,
    id: nextCommentId++,
    postId: post.id,
    comment: commentText,
  };

  comments.push(newComment);
  res.status(201).json(newComment);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});