import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { invoke, isTauri } from "@tauri-apps/api/core";
import Structure from "./components/Structure";
import "./App.css";

type ScannedFile = {
  category: string;
  line_count: number;
  path: string;
};

type Dependency = {
  source: string;
  target: string;
};

type ScanResult = {
  directory_count: number;
  file_count: number;
  source_count: number;
  source_files: ScannedFile[];
  total_lines: number;
  valid_path: boolean;
  dependencies: Dependency[];
};

function classifyFile(file: File): string {
  const filename = file.name
    .substring(0, file.name.lastIndexOf("."))
    .toLowerCase();

  const extension = file.name.includes(".")
    ? `.${file.name.split(".").pop()?.toLowerCase()}`
    : "";

  const pathParts = file.webkitRelativePath
    .split("/")
    .map((part) => part.toLowerCase());

  const sourceExtension = [
    ".cpp",
    ".cc",
    ".py",
    ".js",
    ".ts",
    ".html",
    ".css",
    ".tsx",
    ".jsx",
    ".rs",
  ];
  const headerExtension = [".hpp", ".h"];
  const configExtension = [".json", ".yaml", ".yml", ".toml"];
  const docExtension = [".md", ".txt"];
  const binaryExtension = [".exe", ".dll", ".pyd", ".so"];
  const assetExtension = [".png", ".jpg", ".jpeg", ".svg", ".mp4", ".wav"];

  let category = "Unknown";
  let isCodeFile = false;

  if (file.name.toLowerCase() === ".gitignore" || filename === "cmakelists") {
    category = "Configuration";
  } else if (sourceExtension.includes(extension)) {
    category = "Source";
    isCodeFile = true;
  } else if (headerExtension.includes(extension)) {
    category = "Header";
    isCodeFile = true;
  } else if (configExtension.includes(extension)) {
    category = "Configuration";
  } else if (docExtension.includes(extension)) {
    category = "Documentation";
  } else if (binaryExtension.includes(extension)) {
    category = "Binary";
  } else if (assetExtension.includes(extension)) {
    category = "Asset";
  }

  if (isCodeFile) {
    if (
      filename === "test" ||
      filename.startsWith("test_") ||
      filename.endsWith("_test") ||
      pathParts.some((part) => part === "test" || part === "tests")
    ) {
      category = "Test";
    }
  }
  return category;
}

function normalizePath(path: string): string {
  const parts: string[] = [];

  for (const part of path.split("/")) {
    if (part === "..") {
      parts.pop();
    } else if (part !== "." && part !== "") {
      parts.push(part);
    }
  }

  return parts.join("/");
}

async function analyzeBrowserDependencies(
  files: File[],
): Promise<Dependency[]> {
  const dependencies: Dependency[] = [];

  const codeFiles = files.filter((file) =>
    [".cpp", ".cc", ".h", ".hpp"].some((ext) =>
      file.name.toLowerCase().endsWith(ext),
    ),
  );

  const filePaths = new Set(
    files.map((file) => file.webkitRelativePath.replace(/\\/g, "/")),
  );

  for (const file of codeFiles) {
    const content = await file.text();

    const lines = content.split("\n");

    for (const line of lines) {
      const match = line.match(/#include\s*["<]([^">]+)[">]/);

      if (!match) continue;

      const includedFile = match[1].replace(/\\/g, "/");
      const currentPath = file.webkitRelativePath.replace(/\\/g, "/");
      const currentDirectory = currentPath.substring(
        0,
        currentPath.lastIndexOf("/"),
      );

      const relativePath = normalizePath(`${currentDirectory}/${includedFile}`);

      const rootPath = normalizePath(
        `${currentPath.split("/")[0]}/${includedFile}`,
      );

      const resolvedPath = filePaths.has(relativePath)
        ? relativePath
        : filePaths.has(rootPath)
          ? rootPath
          : null;

      if (resolvedPath) {
        dependencies.push({
          source: currentPath,
          target: resolvedPath,
        });
      }
    }
  }
  return dependencies;
}

function App() {
  const ignoredDirectories = [
    ".git",
    "node_modules",
    "build",
    "dist",
    "target",
  ];

  const [repositoryName, setRepositoryName] = useState<string | null>(null);
  const [repository, setRepository] = useState<FileList | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [repositoryPath, setRepositoryPath] = useState<string | null>(null);

  const directoryInputRef = useRef<HTMLInputElement>(null);

  const [activePage, setActivePage] = useState("Overview");

  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const [selectedDependencyFile, setSelectedDependencyFile] = useState<
    string | null
  >(null);

  const inspectorRef = useRef<HTMLDivElement>(null);
  const selectedFileDependencies = (scanResult?.dependencies ?? []).filter(
    (dependency) =>
      dependency.source === selectedDependencyFile ||
      dependency.target === selectedDependencyFile,
  );

  const outgoingDependencies = selectedFileDependencies
    .filter((dependency) => dependency.source === selectedDependencyFile)
    .map((dependency) => dependency.target);

  const incomingDependencies = selectedFileDependencies
    .filter((dependency) => dependency.target === selectedDependencyFile)
    .map((dependency) => dependency.source);

  useEffect(() => {
    if (selectedDependencyFile) {
      inspectorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedDependencyFile]);

  const dependencyGroups = (scanResult?.dependencies ?? []).reduce(
    (groups, dependency) => {
      if (!groups[dependency.source]) {
        groups[dependency.source] = [];
      }

      groups[dependency.source].push(dependency.target);
      return groups;
    },
    {} as Record<string, string[]>,
  );

  async function handleOpenRepository() {
    if (isTauri()) {
      const selectedPath = await open({
        directory: true,
        multiple: false,
        title: "Open Repository",
      });

      if (!selectedPath) return;

      const folderPath = Array.isArray(selectedPath)
        ? selectedPath[0]
        : selectedPath;

      if (!folderPath) return;
      setRepositoryPath(folderPath);

      const folderName = folderPath.split(/[\\/]/).pop() ?? "Repository";
      setRepositoryName(folderName);

      try {
        const result = await invoke<string>("scan_repository", {
          path: folderPath,
        });
        console.log("Raw scanner result:", result);
        console.log("Parsed scanner result:", JSON.parse(result));

        const parsedResult: ScanResult = JSON.parse(result);
        console.log("Dependencies:", parsedResult.dependencies);
        console.log("Dependency count:", parsedResult.dependencies?.length);

        console.log("Parsed results", parsedResult);
        setScanResult(parsedResult);
      } catch (error) {
        console.error("Repository scanning failed:", error);
      }
    } else {
      const input = directoryInputRef.current;

      if (!input) return;

      input.setAttribute("webkitdirectory", "");
      input.click();
    }
  }

  async function handleRepositorySelection(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = event.currentTarget.files;

    if (!files || files.length === 0) return;

    setRepositoryName(files[0].webkitRelativePath.split("/")[0]);
    setRepository(files);

    const validFiles = Array.from(files).filter((file) => {
      const parts = file.webkitRelativePath.split("/");
      return !parts.some((part) => ignoredDirectories.includes(part));
    });

    console.log(
      "Bindings files:",
      validFiles
        .filter((file) => file.webkitRelativePath.includes("bindings"))
        .map((file) => file.webkitRelativePath),
    );

    const dependencies = await analyzeBrowserDependencies(validFiles);

    const scannedFiles = await Promise.all(
      validFiles.map(async (file) => {
        const category = classifyFile(file);
        const isCodeFile = [
          "Source",
          "Header",
          "Test",
          "Documentation",
        ].includes(category);

        let lineCount = 0;

        if (isCodeFile) {
          const content = await file.text();
          const lines = content.split(/\r\n|\r|\n/);

          if (content.endsWith("\n") || content.endsWith("\r")) {
            lines.pop();
          }

          lineCount = lines.length;
        }

        return {
          category,
          line_count: lineCount,
          path: file.webkitRelativePath,
        };
      }),
    );
    console.table(
      scannedFiles
        .filter((file) => file.line_count > 0)
        .map((file) => ({
          file: file.path,
          lines: file.line_count,
        })),
    );
    const totalLines = scannedFiles.reduce(
      (total, file) => total + file.line_count,
      0,
    );
    console.log("Browser dependencies:", dependencies);

    const directories = new Set<string>();

    validFiles.forEach((file) => {
      const parts = file.webkitRelativePath.split("/");

      parts.pop();

      for (let i = 1; i <= parts.length; i++) {
        directories.add(parts.slice(0, i).join("/"));
      }
    });

    setScanResult({
      file_count: validFiles.length,
      directory_count: Math.max(0, directories.size - 1),
      source_count: scannedFiles.filter((file) => file.category === "Source")
        .length,
      source_files: scannedFiles,
      total_lines: totalLines,
      valid_path: true,
      dependencies,
    });
  }

  const filteredFiles = repository
    ? Array.from(repository).filter((file) => {
        const filePathParts = file.webkitRelativePath.split("/");

        return !filePathParts.some((part) => ignoredDirectories.includes(part));
      })
    : [];

  const fileExtensions = repository
    ? Array.from(repository)
        .filter((repositoryFile) => {
          const filePathParts = repositoryFile.webkitRelativePath.split("/");
          return !filePathParts.some((part) =>
            ignoredDirectories.includes(part),
          );
        })
        .reduce(
          (extensions, file) => {
            const extension = file.name.split(".").pop();

            if (extension && extension !== file.name) {
              extensions[extension] = (extensions[extension] ?? 0) + 1;
            }
            return extensions;
          },
          {} as Record<string, number>,
        )
    : {};

  const desktopFileExtensions = new Set(
    scanResult?.source_files
      .map((file) => file.path.split(".").pop()?.toLowerCase())
      .filter(Boolean),
  );

  const categorizedFiles = scanResult
    ? scanResult.source_files
    : filteredFiles.map((file) => ({
        category: classifyFile(file),
        path: file.webkitRelativePath,
      }));

  const categoryCounts =
    categorizedFiles.reduce(
      (counts, file) => {
        counts[file.category] = (counts[file.category] ?? 0) + 1;
        return counts;
      },
      {} as Record<string, number>,
    ) ?? {};

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="app-brand">
          <svg
            className="brand-icon"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="7" />
            <path d="M16 2.5V9 M16 23V29.5 M2.5 16H9 M23 16H29.5" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" />
          </svg>

          <h2>Codebase Intelligence</h2>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">WORKSPACE</p>

          <button
            className={`nav-item ${activePage === "Overview" ? "active" : ""}`}
            onClick={() => setActivePage("Overview")}
          >
            Overview
          </button>

          <button
            className={`nav-item ${activePage === "Structure" ? "active" : ""}`}
            onClick={() => setActivePage("Structure")}
          >
            Structure
          </button>

          <button
            className={`nav-item ${activePage === "Dependencies" ? "active" : ""}`}
            onClick={() => setActivePage("Dependencies")}
          >
            {" "}
            Dependencies{" "}
          </button>
          <button className="nav-item"> Insights </button>
        </nav>

        <div className="sidebar-bottom">
          <button className="settings-button">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
              <path d="M19 13.5a7.2 7.2 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L13.5 2h-3l-.5 3a7.5 7.5 0 0 0-2.6 1.5l-2.4-1-2 3.5 2 1.5a7.2 7.2 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.5 3h3l.5-3a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.5-2-1.5Z" />
            </svg>
            <span>Settings</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <input
          ref={directoryInputRef}
          type="file"
          multiple
          hidden
          onChange={handleRepositorySelection}
        />
        <header className="page-header">
          <p>{activePage}</p>
        </header>
        {activePage === "Overview" ? (
          <div className="page-content">
            <section className="project-overview">
              <p className="eyebrow">REPOSITORY OVERVIEW</p>
              <h1>{repositoryName ?? "My Repository"}</h1>
              <p className="project-description">
                {repositoryName
                  ? "Your repository is ready to explore."
                  : "Your codebase at a glance."}
              </p>
            </section>

            <section className="repository-section">
              <h2>{repositoryName ?? "No repository open"}</h2>

              {scanResult || repository ? (
                <div className="overview-stats">
                  <div className="stat-card">
                    <span className="stat-value">
                      {scanResult
                        ? scanResult.file_count
                        : filteredFiles.length}
                    </span>
                    <span className="stat-label">Files</span>
                  </div>

                  {scanResult && (
                    <>
                      <div className="stat-card">
                        <span className="stat-value">
                          {scanResult.directory_count}
                        </span>
                        <span className="stat-label">Directories</span>
                      </div>

                      <div className="stat-card">
                        <span className="stat-value">
                          {scanResult.source_count}
                        </span>
                        <span className="stat-label">Source Files</span>
                      </div>
                    </>
                  )}

                  <div className="stat-card">
                    <span className="stat-value">
                      {scanResult
                        ? desktopFileExtensions.size
                        : Object.keys(fileExtensions).length}
                    </span>
                    <span className="stat-label">File Types</span>
                  </div>
                </div>
              ) : (
                <p>Choose a local repository to start analyzing.</p>
              )}

              {scanResult && (
                <p className="total-lines">
                  {scanResult.total_lines.toLocaleString()} lines of code
                </p>
              )}

              <button
                className="open-repository-button"
                onClick={handleOpenRepository}
              >
                {repository ? "Change repository" : "Open repository"}
              </button>
            </section>
            <section className="file-types-section">
              <h2>File Categories</h2>

              <div className="category-list">
                {Object.entries(categoryCounts).map(([category, count]) => (
                  <div className="category-container" key={category}>
                    <div
                      className="category-badge"
                      onClick={() =>
                        setExpandedCategory(
                          expandedCategory === category ? null : category,
                        )
                      }
                    >
                      <span className="category-name">{category}</span>
                      <span className="category-separator">|</span>
                      <span className="category-count">{count}</span>
                      <span
                        className={`category-arrow ${
                          expandedCategory === category ? "expanded" : ""
                        }`}
                      />{" "}
                    </div>

                    {expandedCategory === category && (
                      <div className="category-files">
                        {categorizedFiles
                          .filter((file) => file.category === category)
                          .map((file, index) => (
                            <div
                              className="category-file"
                              key={`${file.path}-${index}`}
                            >
                              {file.path
                                .replace(repositoryPath ?? "", "")
                                .replace(/^[\\/]+/, "")}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            <section className="exploration-section">
              <h2>Explore</h2>

              <div className="exploration-grid">
                <div className="exploration-card">
                  <div className="exploration-card-heading">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <path d="M3 10h18" />
                    </svg>
                    <h3>Files</h3>
                  </div>
                  <p>Explore your repository's structure.</p>
                </div>

                <div className="exploration-card">
                  <div className="exploration-card-heading">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8 12h8M13 9l3-3M13 15l3 3" />
                      <circle cx="5" cy="12" r="3" />
                      <circle cx="19" cy="5" r="3" />
                      <circle cx="19" cy="19" r="3" />
                    </svg>
                    <h3>Dependencies</h3>
                  </div>
                  <p>Understand how components connect.</p>
                </div>

                <div className="exploration-card">
                  <div className="exploration-card-heading">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 19V5M4 19h16" />
                      <path d="m7 15 4-4 3 2 5-7" />
                    </svg>
                    <h3>Insights</h3>
                  </div>
                  <p>Discover complexity and potential issues.</p>
                </div>
              </div>
            </section>
          </div>
        ) : activePage === "Structure" ? (
          <Structure
            files={filteredFiles}
            scannedFiles={scanResult?.source_files}
            repositoryPath={repositoryPath}
          />
        ) : activePage === "Dependencies" ? (
          <div className="page-content">
            <section className="project-overview">
              <p className="eyebrow">CODEBASE ANALYSIS</p>
              <h1>Dependencies</h1>
              <p className="project-description">
                {" "}
                Explore how files in your repository depend on each other.
              </p>
            </section>

            <section className="dependency-section">
              <div className="dependency-header">
                <div>
                  <p className="eyebrow">ANALYSIS</p>
                  <h2>Dependency Overview</h2>
                </div>

                <div className="dependency-total">
                  <span>{scanResult?.dependencies.length ?? 0}</span>
                  <span>Dependencies</span>
                </div>
              </div>

              {scanResult ? (
                <div className="dependency-list">
                  {Object.entries(dependencyGroups).length > 0 ? (
                    Object.entries(dependencyGroups).map(
                      ([source, targets]) => {
                        const sourceParts = source.split("/");
                        const sourceName = sourceParts.pop();

                        return (
                          <div className="dependency-group" key={source}>
                            <button
                              className="dependency-group-header"
                              onClick={() => setSelectedDependencyFile(source)}
                            >
                              <span className="dependency-file-icon">S</span>

                              <span className="dependency-file-info">
                                <span className="dependency-file-name">
                                  {sourceName}
                                </span>
                                <span className="dependency-file-path">
                                  {sourceParts.join("/")}
                                </span>
                              </span>

                              <span className="dependency-group-count">
                                {targets.length}{" "}
                                {targets.length === 1
                                  ? "dependency"
                                  : "dependencies"}
                              </span>
                            </button>

                            <div className="dependency-targets">
                              {targets.map((target, index) => {
                                const targetParts = target.split("/");
                                const targetName = targetParts.pop();

                                return (
                                  <button
                                    className="dependency-target"
                                    key={`${target}-${index}`}
                                    onClick={() =>
                                      setSelectedDependencyFile(target)
                                    }
                                  >
                                    <span className="dependency-connector">
                                      ↳
                                    </span>

                                    <span className="dependency-arrow">→</span>

                                    <div className="dependency-file-info">
                                      <span className="dependency-file-name">
                                        {targetName}
                                      </span>
                                      <span className="dependency-file-path">
                                        {targetParts.join("/")}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      },
                    )
                  ) : (
                    <p className="dependency-empty">
                      No dependencies detected.
                    </p>
                  )}
                </div>
              ) : (
                <p className="dependency-empty">
                  Open a repository to view its dependencies.
                </p>
              )}

              {selectedDependencyFile && (
                <div className="dependency-inspector" ref={inspectorRef}>
                  <div className="dependency-inspector-header">
                    <div>
                      <p className="eyebrow">FILE INSPECTOR</p>
                      <h3>{selectedDependencyFile.split("/").pop()}</h3>
                      <p> {selectedDependencyFile} </p>
                    </div>

                    <button onClick={() => setSelectedDependencyFile(null)}>
                      Close
                    </button>
                  </div>
                  <div className="dependency-inspector-stats">
                    <div>
                      <span> {outgoingDependencies.length} </span>
                      <span> Outgoing </span>
                    </div>

                    <div>
                      <span> {incomingDependencies.length} </span>
                      <span> Incoming </span>
                    </div>
                  </div>

                  <div className="dependency-inspector-connections">
                    <div>
                      <h4>Depends on</h4>

                      {outgoingDependencies.length > 0 ? (
                        outgoingDependencies.map((file, index) => (
                          <button
                            key={`${file}-${index}`}
                            onClick={() => setSelectedDependencyFile(file)}
                          >
                            {file}
                          </button>
                        ))
                      ) : (
                        <p>No outgoing dependencies.</p>
                      )}
                    </div>

                    <div>
                      <h4>Used by</h4>

                      {incomingDependencies.length > 0 ? (
                        incomingDependencies.map((file, index) => (
                          <button
                            key={`${file}-${index}`}
                            onClick={() => setSelectedDependencyFile(file)}
                          >
                            {file}
                          </button>
                        ))
                      ) : (
                        <p>No incoming dependencies.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default App;
