const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("body");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const postsList = document.getElementById("posts-list");

let editId = null;

// 글 목록 불러오기
async function fetchPosts() {
  const res = await fetch("/api/posts");
  const posts = await res.json();
  render(posts);
}

// 글 렌더링 (기존 내용 초기화)
function render(posts) {
  postsList.innerHTML = ""; // 기존 글 모두 삭제
  posts.forEach(post => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${post.title}</strong><br/>
      <p>${post.body}</p>
      <button onclick="editPost(${post.id})">수정</button>
      <button onclick="deletePost(${post.id})">삭제</button>
    `;
    postsList.appendChild(li);
  });
}

// 글 작성/수정
async function savePost() {
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body) return alert("제목과 내용을 입력해주세요.");

  if (editId) {
    await fetch("/api/posts/" + editId, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body })
    });
    editId = null;
    cancelBtn.style.display = "none";
  } else {
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body })
    });
  }

  titleInput.value = "";
  bodyInput.value = "";
  fetchPosts();
}

// 글 수정
function editPost(id) {
  fetch("/api/posts")
    .then(res => res.json())
    .then(posts => {
      const post = posts.find(p => p.id === id);
      editId = id;
      titleInput.value = post.title;
      bodyInput.value = post.body;
      cancelBtn.style.display = "inline-block";
    });
}

// 글 삭제
async function deletePost(id) {
  if (!confirm("정말 삭제할까요?")) return;
  await fetch("/api/posts/" + id, { method: "DELETE" });
  fetchPosts();
}

// 수정 취소
function cancelEdit() {
  editId = null;
  titleInput.value = "";
  bodyInput.value = "";
  cancelBtn.style.display = "none";
}

saveBtn.addEventListener("click", savePost);
cancelBtn.addEventListener("click", cancelEdit);

fetchPosts();
