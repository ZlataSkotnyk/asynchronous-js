//Create Your Data Fetching Functions
//Create fetchUserProfile(userId)
function fetchuserProfile(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = {
                id: userId,
                name: "Zlata Skotnyk",
                email: "skotnyk@gmail.com",
                username: "ZlataSK"
            };
            resolve(user);
        }, 1000);
    });
}

//Create fetchUserPosts(userId)
function fetchUserPosts(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const posts = [
                { postId: 1, userId: userId, title: "Post 1", content: "Programming" },
                { postId: 2, userId: userId, title: "Post 2", content: "Design" },
                { postId: 3, userId: userId, title: "Post 3", content: "Math" }
            ];
            resolve(posts);
        }, 1500);
    });
}

//Create fetchPostComments(postId)
function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const comments = [
                { commentId: 1, postId: postId, username: "User1", comment: "Great post!" },
                { commentId: 2, postId: postId, username: "User2", comment: "Very informative." },
                { commentId: 3, postId: postId, username: "User3", comment: "Thanks for sharing!" },
            ];
            resolve(comments);
        }, 2000);
    });
}

//Sequential vs Parallel Fetching
//Sequential Fetching
async function fetchDataSequentially(userId) {
    console.log("Starting sequential fetch...");
    const startTime = Date.now();

    try {
        const userProfile = await fetchuserProfile(userId);
        console.log("User profile retrieved");

        const userPosts = await fetchUserPosts(userId);
        console.log("Posts retrieved");

        for (const post of userPosts) {
            try {
                const comments = await fetchPostComments(post.postId);
                console.log(`Comments retrieved for post ${post.postId}`);
                post.comments = comments;
            } catch (commentError) {
                console.warn(`Failed to fetch comments for post ${post.postId}:`, commentError.message);
                post.comments = [{ 
                    commentId: 0, 
                    postId: post.postId, 
                    username: "System", 
                    comment: "Comments temporarily unavailable" 
                }];
            }
        }
        const endTime = Date.now();
        console.log(`Sequential fetch took ${endTime - startTime}ms`);

        return { userProfile, userPosts };
    } catch (error) {
        console.error("Error in sequential fetch:", error.message);
        throw error; 
    }
}

//Parallel Fetching
async function fetchDataInParallel(userId) {
    console.log("Starting parallel fetch...");
    const startTime = Date.now();

    try {
        const [user, posts] = await Promise.all([
            fetchuserProfile(userId),
            fetchUserPosts(userId)
        ]);
        console.log("User and posts retrieved simultaneously");

        const commentsPromises = posts.map(async post => {
            try {
                const comments = await fetchPostComments(post.postId);
                console.log(`Comments retrieved for post ${post.postId}`);
                return comments;
            } catch (commentError) {
                console.warn(`Failed to fetch comments for post ${post.postId}:`, commentError.message);
                return [{ 
                    commentId: 0, 
                    postId: post.postId, 
                    username: "System", 
                    comment: "Comments temporarily unavailable" 
                }];
            }
        });

        // Wait for all comment fetches to complete (success or failure)
        const commentsArray = await Promise.all(commentsPromises);
        
        // Attach comments to their respective posts
        commentsArray.forEach((comments, index) => {
            posts[index].comments = comments;
        });

        const endTime = Date.now();
        console.log(`Parallel fetch took ${endTime - startTime}ms`);

        return { userProfile: user, userPosts: posts };

    } catch (error) {
        console.error("Error in parallel fetch:", error.message);
        throw error; // Re-throw to be handled by the calling function
    }
}

//Adding Error Handling
//Make Functions Unreliable
function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.3) {
                reject(new Error("Failed to fetch comments"));
                return;
            }
            const comments = [
                { commentId: 1, postId: postId, username: "User1", comment: "Great post!" },
                { commentId: 2, postId: postId, username: "User2", comment: "Very informative." },
                { commentId: 3, postId: postId, username: "User3", comment: "Thanks for sharing!" },
            ];
            resolve(comments);
        }, 2000)
    });
}

//Handle Errors Gracefully
async function fetchDataWithErrorHandling(userId) {
    const results = {
        sequential: null,
        parallel: null,
        errors: []
    };

    try {
        results.sequential = await fetchDataSequentially(userId);
        console.log("Sequential data fetched successfully:", results.sequential);
    } catch (error) {
        const errorDetails = {
            type: 'sequential',
            message: error.message,
            timestamp: new Date().toISOString()
        };
        results.errors.push(errorDetails);
        console.error("Error in sequential fetch:", {
            error: errorDetails,
            stack: error.stack
        });
    }

    try {
        results.parallel = await fetchDataInParallel(userId);
        console.log("Parallel data fetched successfully:", results.parallel);
    } catch (error) {
        const errorDetails = {
            type: 'parallel',
            message: error.message,
            timestamp: new Date().toISOString()
        };
        results.errors.push(errorDetails);
        console.error("Error in parallel fetch:", {
            error: errorDetails,
            stack: error.stack
        });
    }

    if (results.errors.length > 0) {
        const userMessage = "Some data could not be retrieved. Please try again later.";
        console.warn(userMessage);
        results.userMessage = userMessage;
    }

    return {
        success: results.errors.length === 0,
        data: {
            sequential: results.sequential,
            parallel: results.parallel
        },
        errors: results.errors,
        userMessage: results.userMessage
    };
}

//Main Function - getUserContent
//Create the Master Function

async function getUserContent(userId) {
    console.log("=== Fetching all user content ===");

    try {
        const user = await fetchUserProfile(userId);
        console.log("Step 1: User profile retrieved -", user.name);

        const posts = await fetchUserPosts(userId);
        console.log("Step 2: Posts retrieved -", posts.length);

        for (const post of posts) {
            const comments = await fetchPostComments(post.postId);
            console.log(`Step 3: Comments retrieved ${post.postId} -`, comments.length);
            post.comments = comments;
        }

        const allContent = { user, posts };
        console.log("All user content fetched successfully.");
        return allContent;
    } catch (error) {
        console.error('Failed to fetch user content:', error.message);
        throw error;
    }
}

//Display Results in HTML
//Connect Buttons to Functions
document.getElementById('sequentialBtn').addEventListener('click', async () => {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = 'Loading data sequentially...';
    
    try {
        const userId = 1; // Example user ID
        const data = await fetchDataSequentially(userId);
        displayResults(data, resultDiv);
    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
});

document.getElementById('parallelBtn').addEventListener('click', async () => {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = 'Loading data in parallel...';
    
    try {
        const userId = 1; // Example user ID
        const data = await fetchDataInParallel(userId);
        displayResults(data, resultDiv);
    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
});


//Format the Output
function displayResults(data, container) {

    container.innerHTML = '';


    const wrapper = document.createElement('div');
    wrapper.className = 'results-wrapper';

    const userSection = document.createElement('section');
    userSection.className = 'user-profile';
    userSection.innerHTML = `
        <h2>User Profile</h2>
        <div class="profile-info">
            <p><strong>Name:</strong> ${data.userProfile.name}</p>
            <p><strong>Email:</strong> ${data.userProfile.email}</p>
            <p><strong>Username:</strong> ${data.userProfile.username}</p>
        </div>
    `;
    wrapper.appendChild(userSection);

    const postsSection = document.createElement('section');
    postsSection.className = 'posts-section';
    postsSection.innerHTML = '<h2>Posts</h2>';

    data.userPosts.forEach(post => {
        const postElement = document.createElement('article');
        postElement.className = 'post';
        postElement.innerHTML = `
            <h3>${post.title}</h3>
            <p class="post-content">${post.content}</p>
            <div class="comments-section">
                <h4>Comments</h4>
                <ul class="comments-list">
                    ${post.comments.map(comment => `
                        <li class="comment ${comment.username === 'System' ? 'comment-error' : ''}">
                            <span class="username">${comment.username}</span>
                            <p class="comment-text">${comment.comment}</p>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;

        if (post.comments.some(comment => comment.username === 'System')) {
            postElement.classList.add('comments-unavailable');
        }
        
        postsSection.appendChild(postElement);
    });

    wrapper.appendChild(postsSection);

    container.appendChild(wrapper);
}
