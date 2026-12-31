import { useState } from "react";
import { Folder, FolderOpen, File as FileIcon } from "lucide-react";
interface StructureProps {
  files: File[];
  scannedFiles?: {
    category: string;
    line_count: number;
    path: string;
  }[];
  repositoryPath?: string | null;
}

interface TreeNode {
  name: string;
  type: "folder" | "file";
  children: TreeNode[];
}

function TreeItem({ node }: { node: TreeNode }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="tree-node">
      <div
        className="tree-item"
        onClick={() => node.type === "folder" && setIsExpanded(!isExpanded)}
      >
        {node.type === "folder" ? (
          isExpanded ? (
            <FolderOpen className="folder-icon" size={17} />
          ) : (
            <Folder className="folder-icon" size={17} />
          )
        ) : (
          <FileIcon className="file-icon" size={16} />
        )}
        <span>{node.name}</span>
      </div>

      {isExpanded && node.children.length > 0 && (
        <div className="tree-children">
          {node.children.map((child) => (
            <TreeItem key={child.name} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}

function Structure({ files, scannedFiles, repositoryPath }: StructureProps) {
  const tree: TreeNode[] = [];
  const paths = scannedFiles
    ? scannedFiles.map((file) => {
        const normalizedPath = file.path.replace(/\\/g, "/");
        const normalizedRoot = repositoryPath
          ?.replace(/\\/g, "/")
          .replace(/\/+$/, "");

        if (
          normalizedRoot &&
          normalizedPath
            .toLowerCase()
            .startsWith(`${normalizedRoot.toLowerCase()}/`)
        ) {
          const repositoryName =
            normalizedRoot.split("/").pop() ?? normalizedRoot;

          return `${repositoryName}/${normalizedPath.slice(normalizedRoot.length + 1)}`;
        }

        return normalizedPath;
      })
    : files.map((file) =>
        file.webkitRelativePath.split("/").slice(1).join("/"),
      );

  paths.forEach((path) => {
    const pathParts = path.split("/").filter(Boolean);
    let currentLevel = tree;

    pathParts.forEach((part, index) => {
      const isFile = index === pathParts.length - 1;

      let existingNode = currentLevel.find((node) => node.name === part);

      if (!existingNode) {
        existingNode = {
          name: part,
          type: isFile ? "file" : "folder",
          children: [],
        };

        currentLevel.push(existingNode);
      }

      currentLevel = existingNode.children;
    });
  });

  return (
    <div className="page-content">
      <section className="project-overview">
        <p className="eyebrow">REPOSITORY STRUCTURE</p>
        <h1>Structure</h1>
        <p className="project-description">
          Explore your repository's files and directories.
        </p>
        <p className="project-description">
          {scannedFiles?.length ?? files.length} files found
        </p>

        <h2>Files</h2>
        <div>
          {tree.map((node) => (
            <TreeItem key={node.name} node={node} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Structure;
