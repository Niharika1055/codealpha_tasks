
let followerCount = 0;
let isFollowing = false;

// Follow / Unfollow
function toggleFollow() {
    const count = document.getElementById("followerCount");
    const button = document.getElementById("followBtn");

    if (isFollowing) {
        followerCount--;
        isFollowing = false;
        button.textContent = "Follow";
    } else {
        followerCount++;
        isFollowing = true;
        button.textContent = "Following";
    }

    count.textContent = "Followers: " + followerCount;
}

// Get CSRF token
function getCookie(name) {
    let cookieValue = null;

    if (document.cookie) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
                break;
            }
        }
    }

    return cookieValue;
}

// Load posts
async function loadPosts() {
    const postList = document.getElementById("postList");

    try {
        const response = await fetch("/load-posts/");
        const posts = await response.json();

        postList.innerHTML = "";

        posts.forEach(item => {
            const post = document.createElement("div");
            post.className = "post";

            post.innerHTML = `
                <h3>👤 ${item.username}</h3>
                <p class="post-text"></p>
                <p>❤️ Likes: <span>${item.likes}</span></p>
                <button class="like-btn">Like</button>
                <div class="comments">
                    <p>💬 Comments: ${item.comments}</p>
                </div>
                <input type="text" class="comment-input"
                    placeholder="Write a comment...">
                <button class="comment-btn">Add Comment</button>
            `;

            post.querySelector(".post-text").textContent = item.content;

            // Like button
            post.querySelector(".like-btn").addEventListener("click", async () => {
                const username = prompt("Enter your username:");

                if (!username || !username.trim()) return;

                const response = await fetch(`/like-post/${item.id}/`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCookie("csrftoken")
                    },
                    body: JSON.stringify({
                        username: username.trim()
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    post.querySelector("span").textContent = result.likes;
                } else {
                    alert(result.error);
                }
            });

            // Comment button
            post.querySelector(".comment-btn").addEventListener("click", async () => {
                const username = prompt("Enter your username:");
                const content = post.querySelector(".comment-input").value.trim();

                if (!username || !username.trim() || !content) {
                    alert("Enter your username and comment!");
                    return;
                }

                const response = await fetch(`/add-comment/${item.id}/`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCookie("csrftoken")
                    },
                    body: JSON.stringify({
                        username: username.trim(),
                        content: content
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    alert("Comment added successfully!");
                    loadPosts();
                } else {
                    alert(result.error);
                }
            });

            postList.appendChild(post);
        });

    } catch (error) {
        postList.textContent = "Could not connect to Django.";
        console.error(error);
    }
}

// Add new post
async function addPost() {
    const content = document.getElementById("postInput").value.trim();

    if (!content) {
        alert("Please write something!");
        return;
    }

    const username = prompt("Enter your username:");

    if (!username || !username.trim()) return;

    try {
        const response = await fetch("/add-post/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: JSON.stringify({
                username: username.trim(),
                content: content
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Post creation failed");
        }

        alert("Post created successfully!");
        document.getElementById("postInput").value = "";
        loadPosts();

    } catch (error) {
        alert(error.message);
    }
}

// Start the application
loadPosts();
// Load User Profile
async function loadUserProfile(username) {
    try {
        const response = await fetch(`/profile/${username}/`);

        if (!response.ok) {
            throw new Error("Profile not found");
        }

        const profile = await response.json();

        document.getElementById("profileUsername").textContent =
            profile.username;

        document.getElementById("profileBio").textContent =
            profile.bio || "Welcome to my ConnectHub profile!";

        document.getElementById("profilePicture").src =
            profile.profile_picture ||
            "https://i.pravatar.cc/150?img=12";

        alert("Profile loaded successfully!");

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}
async function updateProfile(username) {
    const bio = document.getElementById("editBio").value.trim();
    const profilePicture = document.getElementById("editPicture").value.trim();

    try {
        const response = await fetch(`/update-profile/${username}/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: JSON.stringify({
                bio: bio,
                profile_picture: profilePicture
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Profile update failed");
        }

        document.getElementById("profileBio").textContent =
            result.bio || "Welcome to my ConnectHub profile!";

        document.getElementById("profilePicture").src =
            result.profile_picture || "https://via.placeholder.com/100";

        alert("Profile updated successfully!");

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}