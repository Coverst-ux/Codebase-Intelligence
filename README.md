# Codebase Intelligence

Have you ever looked at someone else's codebase or even your own and asked yourself "How the hell does this even work?" This is what Codebase Intelligence was made for.

Codebase Intelligence is a desktop application (currently a website) that helps you understand unfamiliar and complex codebases by analyzing the structure of a repo.

## [Demo Link](https://codebase-intelligence-x4wx.onrender.com/)

![Screenshot](image.png)

## Features

- Repository Scanning -> Scans local directories and analyzes their contents
- File Classification -> Groups files by type such as source files, headers, tests, configuration files, documentation, binaries, and assets
- File Statistics -> Displays statistics such as file counts and line count
- Project Structure -> Displays an expandable directory tree to look at the structure of a repository
- Multi language support -> Supports Python, Javascript, and C++
- Desktop Application (WIP) -> Run Codebase Intelligence as a standalone desktop app using Tauri

## Tech Stack

#### Currently used

- C++ (yet to be linked to the frontend)
- Typescript (React)
- Vite

#### Potential future technologies (subject to change)

- Tree-sitter library
- Tauri 2 framework
- Rust
- Cloud hosted AI model for semantic analysis

## How It Was Made

The project consists of two main parts:

- **Frontend:** Built with React and TypeScript, using Vite. It allows users to select a repository, inspect its files, classify them, and view repository statistics.
- **C++ Scanner:** A separate implementation using the C++ filesystem library. It traverses directories, classifies files, counts lines, and collects repository information

### Challenges

Some of the challenges I faced were:

- Handling nested directories and filtering ignored folders
- Classifying files based on their extensions and names
- Counting lines and collecting repository statistics
- Designing an interface that presents repository information clearly

## AI DISCLOSURE

AI was used to help me in specific parts of the frontend as I'm not too great in terms of UI development, and some debugging specifically the frontend inflating the number of files. It also helped me with learning some C++ concepts such as .path()

## Installation & Development

### Prerequisites

- [Node.js](https://nodejs.org/) (includes npm)
- Git

### Setup

1. Clone the repository:

```bash
git clone https://github.com/Coverst-ux/Codebase-Intelligence.git
```

2. Navigate to the frontend directory:

```bash
cd Codebase-Intelligence/frontend
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL printed in your terminal (usually `http://localhost:5173`).

### Building

To create a production build:

```bash
npm run build
```

The generated files will be placed in the `dist` directory.

### Other Commands

- `npm run lint` Check the code for linting issues.
- `npm run preview` Preview the production build locally.
