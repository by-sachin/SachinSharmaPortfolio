# Sachin Sharma — Dynamic Portfolio Website (GitHub Pages + Live Admin CMS)

This folder (`docs/`) contains your complete portfolio website pre-populated with your profile from `Sachin_Sharma_Professional_Profile_Report.docx`.

## Features Included
- **Dynamic Sections**: Hero, About & Education, Technical & Operational Skills, OYU Green Experience (4 pillars), Filterable Projects, Certificates & Technical Training, Achievements, Photo Gallery (with overlay titles + caption text), and Contact.
- **Dedicated Admin Login Page** (`Admin Login` button or `#login` URL):
  - **GitHub Live Sync Mode**: Sign in using a GitHub Fine-grained Personal Access Token (PAT) so every project, certificate, achievement, or gallery photo + text you upload commits directly into your GitHub repo (`data/portfolio.json` & `uploads/`), updating your live GitHub Pages website for everyone.
  - **Local Admin Mode**: Sign in locally in your browser to test and save edits/photos offline in IndexedDB before publishing.
- **Photo Gallery with Text**: Upload photos (drag-and-drop or file picker, auto-compressed) with an overlay title on the photo, full caption story, category tag, date, and location, plus Lightbox zoom.

---

## How to Host Live on GitHub Pages

### Option A: Push this whole repository to GitHub
1. Create a new **Public** repository on GitHub (e.g. `SachinSharmaPortfolio`).
2. Push this project to `main`.
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select **Branch: `main`** and **Folder: `/docs`**, then click **Save**.
6. Your website will be live at `https://<your-github-username>.github.io/SachinSharmaPortfolio/`.

### Option B: Upload only the website files to a new GitHub repo
1. Create a new **Public** repository on GitHub (e.g. `<your-username>.github.io` for a root domain, or `portfolio`).
2. Upload the contents of `docs/` (`index.html`, `styles.css`, `.nojekyll`, `data/`, `js/`) into the root of that repo.
3. In **Settings → Pages**, select **Branch: `main`** and **Folder: `/ (root)`**.
4. When signing in on the Admin Login page, set **Website Folder in Repo** to `/ (Website-only repo root)`.

---

## How to Sign In & Upload Live from Anywhere (GitHub PAT)
1. On GitHub, go to **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Under **Repository access**, select **Only select repositories** and pick your portfolio repo.
3. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**.
4. Copy the generated token (`github_pat_...`).
5. Open your live portfolio website, click **Admin Login**, choose **GitHub Live Sync**, enter your GitHub username, repo name, and token, and click **Connect & Open Admin Studio**.

> **Security Note:** Never paste your GitHub token into source code files. The login form keeps your token only in your browser.
