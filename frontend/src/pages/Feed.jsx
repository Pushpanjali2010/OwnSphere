import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Home,
  Compass,
  Bookmark,
  Bell,
  MessageCircle,
  Heart,
  Search,
  Plus,
  Image,
  Smile,
  Send,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
  Sparkles,
  Trash2,
  Moon,
  Sun,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import "../App.css";

const navigation = [
  { label: "Home", icon: Home },
  { label: "Explore", icon: Compass },
  { label: "Messages", icon: MessageCircle },
  { label: "Notifications", icon: Bell },
  { label: "Saved", icon: Bookmark },
];

function Avatar({ initials, color = "purple", size = "normal" }) {
  return (
    <div className={`avatar avatar-${color} avatar-${size}`}>{initials}</div>
  );
}

function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(
    () => localStorage.getItem("ownsphere-theme") || "light",
  );

  useEffect(() => {
    localStorage.setItem("ownsphere-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  };

  const displayName = user?.name || "User";

  const displayUsername = user?.username
    ? `@${user.username.replace(/^@/, "")}`
    : "@user";

  const avatarInitials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [newPost, setNewPost] = useState("");
  const [activeNav, setActiveNav] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedFeeling, setSelectedFeeling] = useState("");
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);

  const fileInputRef = useRef(null);
  const POSTS_PER_PAGE = 10;

  const handleImageSelect = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await api.get(`/posts?page=1&limit=${POSTS_PER_PAGE}`);
        const formattedPosts = response.data.posts.map((post) => {
          const authorName = post.author?.name || "Unknown User";

          const initials = authorName
            .split(" ")
            .filter(Boolean)
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

          return {
            id: post._id,
            authorId: post.author?._id,
            name: authorName,
            username: post.author?.username
              ? `@${post.author.username.replace(/^@/, "")}`
              : "@user",
            avatar: initials,
            time: new Date(post.createdAt).toLocaleString(),
            content: post.content || "",
            imageUrl: post.imageUrl || "",
            likes: post.likes?.length || 0,
            likes: post.likes?.length || 0,
            comments: post.comments?.length || 0,
            commentList: (post.comments || []).map((comment) => ({
              id: comment._id,
              user: comment.user?.name || "Unknown User",
              username: comment.user?.username
                ? `@${comment.user.username.replace(/^@/, "")}`
                : "@user",
              text: comment.text,
              createdAt: comment.createdAt,
            })),
            liked:
              post.likes?.some(
                (likedUser) =>
                  String(likedUser?._id || likedUser) ===
                  String(user?._id || user?.id),
              ) || false,
            color: "purple",
          };
        });

        setPosts(formattedPosts);
        setCurrentPage(response.data.currentPage);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
        setPostsError("Unable to load posts. Please try again.");
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchPosts();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  const handleLike = async (id) => {
    try {
      const response = await api.post(`/posts/${id}/like`);

      const { likesCount, isLiked } = response.data;

      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === id
            ? {
                ...post,
                liked: isLiked,
                likes: likesCount,
              }
            : post,
        ),
      );
    } catch (error) {
      console.error("Failed to update like:", error);
      alert(error.response?.data?.message || "Failed to update like.");
    }
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();

    if (!text) return;

    try {
      const response = await api.post(`/posts/${postId}/comments`, {
        text,
      });

      const newComment = response.data.comment;

      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: post.comments + 1,
                commentList: [
                  ...(post.commentList || []),
                  {
                    id: newComment._id,
                    user: displayName,
                    username: displayUsername,
                    text: newComment.text,
                    createdAt: newComment.createdAt,
                  },
                ],
              }
            : post,
        ),
      );

      setCommentInputs((current) => ({
        ...current,
        [postId]: "",
      }));
    } catch (error) {
      console.error("Failed to add comment:", error);
      alert(error.response?.data?.message || "Failed to add comment.");
    }
  };

  const handlePost = async () => {
    if (!newPost.trim() && !selectedImage) return;

    try {
      const formData = new FormData();

      formData.append("content", newPost.trim());

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const response = await api.post("/posts", formData);

      const createdPost = response.data.post;

      const post = {
        id: createdPost._id,
        name: displayName,
        authorId: user?._id || user?.id,
        username: displayUsername,
        avatar: avatarInitials,
        time: "Just now",
        content: createdPost.content || "",
        imageUrl: createdPost.imageUrl || "",
        likes: 0,
        comments: 0,
        commentList: [],
        liked: false,
        color: "purple",
      };

      setPosts((currentPosts) => [post, ...currentPosts]);

      // Reset the form
      setNewPost("");
      setSelectedImage(null);
      setImagePreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Failed to create post:", error);

      alert(
        error.response?.data?.message ||
          "Failed to create post. Please try again.",
      );
    }
  };

  const handleDeletePost = async (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/posts/${postId}`);

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== postId),
      );
    } catch (error) {
      console.error("Failed to delete post:", error);

      alert(error.response?.data?.message || "Failed to delete post.");
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore || currentPage >= totalPages) return;

    try {
      setLoadingMore(true);

      const nextPage = currentPage + 1;

      const response = await api.get(
        `/posts?page=${nextPage}&limit=${POSTS_PER_PAGE}`,
      );

      const formattedPosts = response.data.posts.map((post) => {
        const authorName = post.author?.name || "Unknown User";

        const initials = authorName
          .split(" ")
          .filter(Boolean)
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        return {
          id: post._id,
          authorId: post.author?._id,
          name: authorName,
          username: post.author?.username
            ? `@${post.author.username.replace(/^@/, "")}`
            : "@user",
          avatar: initials,
          time: new Date(post.createdAt).toLocaleString(),
          content: post.content || "",
          imageUrl: post.imageUrl || "",
          likes: post.likes?.length || 0,
          comments: post.comments?.length || 0,
          commentList: (post.comments || []).map((comment) => ({
            id: comment._id,
            user: comment.user?.name || "Unknown User",
            username: comment.user?.username
              ? `@${comment.user.username.replace(/^@/, "")}`
              : "@user",
            text: comment.text,
            createdAt: comment.createdAt,
          })),
          liked:
            post.likes?.some(
              (likedUserId) =>
                String(likedUserId) === String(user?._id || user?.id),
            ) || false,
          color: "purple",
        };
      });

      setPosts((currentPosts) => [...currentPosts, ...formattedPosts]);
      setCurrentPage(response.data.currentPage);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error("Failed to load more posts:", error);
      alert("Unable to load more posts. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="app" data-theme={theme}>
      {/* ================= NAVBAR ================= */}

      <header className="navbar">
        <div className="nav-brand">
          <div className="brand-icon">
            <Globe size={23} />
          </div>
          <span>
            Own<span>Sphere</span>
          </span>
        </div>

        <div className="nav-search">
          <Search size={18} />
          <input id="text" type="text" placeholder="Search anything..." />
          <span className="search-shortcut">⌘ K</span>
        </div>

        <div className="nav-actions">
          <button className="icon-button notification-btn">
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          <button className="icon-button">
            <MessageCircle size={20} />
          </button>

          <div className="nav-divider"></div>

          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          <div className="nav-profile">
            <Avatar initials={avatarInitials} />
            <div className="nav-profile-info">
              <strong>{displayName}</strong>
              <span>My profile</span>
            </div>
          </div>

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* ================= MAIN LAYOUT ================= */}

      <div className="main-layout">
        {/* LEFT SIDEBAR */}

        <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-section">
            <p className="sidebar-heading">MENU</p>

            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  className={`sidebar-link ${
                    activeNav === item.label ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveNav(item.label);
                    setMenuOpen(false);
                  }}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>

                  {item.label === "Notifications" && (
                    <span className="nav-badge">3</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="sidebar-divider"></div>

          <div className="sidebar-section">
            <p className="sidebar-heading">PERSONAL</p>

            <button className="sidebar-link">
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </div>

          <div className="sidebar-bottom">
            <div className="sidebar-promo">
              <div className="promo-icon">
                <Sparkles size={20} />
              </div>

              <h4>Your space, your rules.</h4>
              <p>Connect, share and grow together.</p>

              <button>
                Explore more <span>→</span>
              </button>
            </div>

            <button className="sidebar-link logout-link" onClick={handleLogout}>
              <LogOut size={19} />
              <span>Log out</span>
            </button>
          </div>
        </aside>

        {/* MAIN FEED */}

        <main className="feed-container">
          <div className="feed-header">
            <div>
              <p className="greeting">MONDAY, DECEMBER 21</p>
              <h1>
                Your Feed <span>✦</span>
              </h1>
              <p className="feed-subtitle">
                Here's what's happening in your sphere.
              </p>
            </div>

            <button className="filter-button">
              <Sparkles size={16} />
              For you
            </button>
          </div>

          {/* CREATE POST */}

          <section className="create-post-card">
            <input
              id="post-image-input"
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageSelect}
              hidden
            />
            <div className="create-post-top">
              <Avatar initials={avatarInitials} />

              <textarea
                placeholder={`What's on your mind, ${displayName}?`}
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                rows={2}
              />
            </div>
            {imagePreview && (
              <div className="image-preview-container">
                <img src={imagePreview} alt="Selected preview" />

                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={() => {
                    URL.revokeObjectURL(imagePreview);
                    setImagePreview("");
                    setSelectedImage(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="create-post-bottom">
              <div className="post-tools">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Image size={18} />
                  <span>Photo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowFeelingPicker((prev) => !prev)}
                >
                  <Smile size={18} />
                  <span>{selectedFeeling || "Feeling"}</span>
                </button>
                {showFeelingPicker && (
                  <div className="feeling-picker">
                    <EmojiPicker
                      onEmojiClick={(emojiData) => {
                        setNewPost((current) => current + emojiData.emoji);
                        setShowFeelingPicker(false);
                      }}
                      width="100%"
                      height={300}
                      searchDisabled={false}
                      skinTonesDisabled
                      theme={theme === "dark" ? "dark" : "light"}
                    />
                  </div>
                )}
              </div>

              <button
                className="post-submit-btn"
                onClick={handlePost}
                disabled={!newPost.trim() && !selectedImage}
              >
                <Send size={16} />
                Post
              </button>
            </div>
          </section>

          {/* POSTS */}

          <div className="posts-heading">
            <h2>Latest updates</h2>
            <button>See all</button>
          </div>

          <div className="posts-list">
            {loadingPosts ? (
              <p>Loading posts...</p>
            ) : postsError ? (
              <p>{postsError}</p>
            ) : posts.length === 0 ? (
              <p>No posts yet. Be the first to share something!</p>
            ) : (
              posts.map((post) => (
                <article className="post-card" key={post.id}>
                  <div className="post-header">
                    <div className="post-author">
                      <Avatar initials={post.avatar} color={post.color} />

                      <div>
                        <h3>{post.name}</h3>
                        <p>
                          {post.username} · {post.time}
                        </p>
                      </div>
                    </div>

                    {String(post.authorId) ===
                      String(user?._id || user?.id) && (
                      <button
                        type="button"
                        className="icon-button more-button"
                        onClick={() => handleDeletePost(post.id)}
                        aria-label="Delete your post"
                        title="Delete post"
                      >
                        <Trash2 size={19} />
                      </button>
                    )}
                  </div>

                  {post.content && (
                    <p className="post-content">{post.content}</p>
                  )}

                  {post.imageUrl && (
                    <div className="post-image-container">
                      <img src={post.imageUrl} alt="Post attachment" />
                    </div>
                  )}

                  <div className="post-engagement">
                    <span>
                      <Heart size={15} />
                      {post.likes} likes
                    </span>

                    <span>{post.comments} comments</span>
                  </div>

                  <div className="post-divider"></div>

                  <div className="post-actions">
                    <button
                      className={post.liked ? "liked" : ""}
                      onClick={() => handleLike(post.id)}
                    >
                      <Heart
                        size={19}
                        fill={post.liked ? "currentColor" : "none"}
                      />
                      Like
                    </button>

                    <button
                      onClick={() =>
                        setExpandedComments((current) => ({
                          ...current,
                          [post.id]: !current[post.id],
                        }))
                      }
                    >
                      <MessageCircle size={19} />
                      Comment
                    </button>

                    <button>
                      <Send size={18} />
                      Share
                    </button>
                  </div>

                  {expandedComments[post.id] && (
                    <div className="comments-section">
                      <div className="comments-list">
                        {post.commentList?.length > 0 ? (
                          post.commentList.map((comment) => (
                            <div className="comment-item" key={comment.id}>
                              <div className="comment-avatar">
                                {comment.user
                                  .split(" ")
                                  .map((part) => part[0])
                                  .join("")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>

                              <div className="comment-content">
                                <div className="comment-bubble">
                                  <strong>{comment.user}</strong>
                                  <p>{comment.text}</p>
                                </div>

                                <span className="comment-username">
                                  {comment.username}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="no-comments">
                            No comments yet. Start the conversation!
                          </p>
                        )}
                      </div>

                      <div className="add-comment">
                        <Avatar initials={avatarInitials} size="small" />

                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={commentInputs[post.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((current) => ({
                              ...current,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleAddComment(post.id);
                            }
                          }}
                        />

                        <button
                          onClick={() => handleAddComment(post.id)}
                          disabled={!commentInputs[post.id]?.trim()}
                        >
                          <Send size={17} />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
          {!loadingPosts &&
            !postsError &&
            posts.length > 0 &&
            currentPage < totalPages && (
              <div className="load-more-container">
                <button
                  className="load-more-btn"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
        </main>

        {/* RIGHT SIDEBAR */}

        <aside className="right-sidebar">
          <section className="right-card">
            <div className="right-card-heading">
              <h3>Trending topics</h3>
              <button>•••</button>
            </div>

            <div className="trending-item">
              <span className="trending-number">01</span>
              <div>
                <h4>#TechCommunity</h4>
                <p>2.4k posts today</p>
              </div>
            </div>

            <div className="trending-item">
              <span className="trending-number">02</span>
              <div>
                <h4>#CreativeMinds</h4>
                <p>1.8k posts today</p>
              </div>
            </div>

            <div className="trending-item">
              <span className="trending-number">03</span>
              <div>
                <h4>#DailyInspiration</h4>
                <p>956 posts today</p>
              </div>
            </div>

            <button className="see-trending">Explore trends →</button>
          </section>

          <section className="right-card">
            <div className="right-card-heading">
              <h3>People you may know</h3>
            </div>

            <div className="suggestion-item">
              <Avatar initials="RK" color="blue" size="small" />
              <div className="suggestion-info">
                <h4>Rahul Kumar</h4>
                <p>UI/UX Designer</p>
              </div>
              <button className="follow-btn">
                <Plus size={16} />
              </button>
            </div>

            <div className="suggestion-item">
              <Avatar initials="AS" color="pink" size="small" />
              <div className="suggestion-info">
                <h4>Ananya Sharma</h4>
                <p>Developer</p>
              </div>
              <button className="follow-btn">
                <Plus size={16} />
              </button>
            </div>

            <div className="suggestion-item">
              <Avatar initials="VM" color="purple" size="small" />
              <div className="suggestion-info">
                <h4>Vikram Mehta</h4>
                <p>Content Creator</p>
              </div>
              <button className="follow-btn">
                <Plus size={16} />
              </button>
            </div>

            <button className="see-trending">View all suggestions →</button>
          </section>

          <footer className="sidebar-footer">
            <p>About · Privacy · Terms · Help</p>
            <span>© 2026 OwnSphere. Made for everyone.</span>
          </footer>
        </aside>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}

      <nav className="mobile-bottom-nav">
        <button
          className={activeNav === "Home" ? "active" : ""}
          onClick={() => setActiveNav("Home")}
        >
          <Home size={21} />
          <span>Home</span>
        </button>

        <button
          className={activeNav === "Explore" ? "active" : ""}
          onClick={() => setActiveNav("Explore")}
        >
          <Compass size={21} />
          <span>Explore</span>
        </button>

        <button className="mobile-add-btn">
          <Plus size={24} />
        </button>

        <button
          className={activeNav === "Messages" ? "active" : ""}
          onClick={() => setActiveNav("Messages")}
        >
          <MessageCircle size={21} />
          <span>Messages</span>
        </button>

        <button
          className={activeNav === "Notifications" ? "active" : ""}
          onClick={() => setActiveNav("Notifications")}
        >
          <Bell size={21} />
          <span>Alerts</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
