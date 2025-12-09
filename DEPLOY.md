# GitHub Pages Deployment Guide for PPTX-OCR

This guide explains how to deploy the **PPTX-OCR** application to GitHub Pages.

## Prerequisites

- A GitHub account.
- Git installed on your computer.

## Step 1: Create a GitHub Repository

1.  Go to [GitHub](https://github.com) and sign in.
2.  Click the **+** icon in the top right and select **New repository**.
3.  Name the repository **`PPTX-OCR`**.
    - **Important**: If you choose a different name, you must update `next.config.ts` (`basePath` and `assetPrefix`) to match your repository name.
4.  Make it **Public** (GitHub Pages is free for public repositories).
5.  Click **Create repository**.

## Step 2: Push Code to GitHub

Open your terminal in the `PPTX-OCR` folder and run the following commands:

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit"

# Link to your GitHub repository (replace USERNAME with your GitHub username)
git remote add origin https://github.com/USERNAME/PPTX-OCR.git

# Push to GitHub
git push -u origin main
```

## Step 3: Configure GitHub Pages

1.  Go to your repository settings on GitHub.
2.  Navigate to **Pages** (in the left sidebar).
3.  Under **Build and deployment**:
    - Source: **GitHub Actions** (recommended for Next.js) or **Deploy from a branch**.
    
    **Option A: Deploy from a branch (Classic)**
    1.  Run `npm run build` locally. This creates an `out` folder.
    2.  You need to push this `out` folder to a branch (e.g., `gh-pages`).
    
    **Option B: GitHub Actions (Recommended)**
    1.  Create a file `.github/workflows/deploy.yml` with the content below.
    2.  Push it to GitHub. GitHub will automatically build and deploy.

### GitHub Actions Workflow (`.github/workflows/deploy.yml`)

Create this file in your project to automate deployment:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./out

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

## Step 4: Access Your App

Once deployed, your app will be available at:
`https://USERNAME.github.io/PPTX-OCR/`
