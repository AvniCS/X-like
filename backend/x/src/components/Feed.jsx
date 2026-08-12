import { useEffect, useState } from "react";
import "./Feed.css";

function Feed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [user, setUser] = useState(null);

  // fetch posts
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/";
      return;
    }
    fetch("http://localhost:5000/api/posts")
      .then((res) => res.json())
      .then((data) => setPosts(data));


    fetch("http://localhost:5000/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setUser(data));

  }, []);

  // create post
  const handlePost = async () => {
    if (content.length > 280) {
      alert("Post too long!");
      return;
    }
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    });

    const data = await res.json();

    // 🔥 add new post to UI instantly
    setPosts([data.post, ...posts]);
    setContent("");
  };
  const handleDelete = async (postId) => {
    const token = localStorage.getItem("token");

    await fetch(`http://localhost:5000/api/posts/${postId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setPosts(posts.filter((post) => post._id !== postId));
  };

  const handleLike = async (postId) => {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:5000/api/posts/${postId}/like`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const updatedPost = await res.json();

  setPosts(
    posts.map((post) =>
      post._id === postId ? updatedPost : post
    )
  );
};

  return (
    <div>
      {user && <h2>Welcome, {user.username} </h2>}
      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/";
        }}
      >
        Logout
      </button>
      <h1>Feed </h1>
      <div className="composer">
        <input
          type="text"
          placeholder="What's happening?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="composer-footer">
          <p>{content.length}/280</p>

          {/* create post */}

          <button onClick={handlePost}>Post</button>
        </div>
      </div>

      {/* posts */}
      {posts.map((post) => (
        <div key={post._id} className="post-card">
          <div className="post-header">
            <div className="avatar">
              {post.user?.username?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{post.user?.username}</h3>
              <small>@{post.user?.username?.toLowerCase()}</small>
            </div>
          </div>

          <p>{post.content}</p>
          <button onClick={() => handleLike(post._id)}>
            ❤️ {post.likes?.length || 0}
          </button>
          {user && user._id === post.user?._id && (
            <button onClick={() => handleDelete(post._id)}>
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default Feed;