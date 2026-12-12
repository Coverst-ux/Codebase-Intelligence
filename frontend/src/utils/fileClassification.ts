export type FileCategory =
  | "source"
  | "header"
  | "test"
  | "configuration"
  | "documentation"
  | "unknown";

export const extensionCategories: Record<string, FileCategory> =
{
    cpp: "source",
    c: "source",
    js: "source",
    jsx: "source",
    ts: "source",
    tsx: "source",
    py: "source",
    java: "source",
    rs: "source",
    go: "source",

    h: "header",
    hpp: "header",

    json: "configuration",
    yaml: "configuration",
    yml: "configuration",
    toml: "configuration",
    ini: "configuration",
    xml: "configuration",
    cmake: "configuration",

    md: "documentation",
    txt: "documentation",
    rst: "documentation",
    adoc: "documentation",
    org: "documentation"
};

export function classifyFile(relativePath: string): FileCategory {
    const pathParts = relativePath.toLowerCase().split("/");
    const testDirectories = ["test", "tests", "__tests__"];

    const isTestDirectory = pathParts.slice(0,-1).some(part => testDirectories.includes(part));

    if (isTestDirectory){
        return "test"
    }
    
    const fileName = pathParts[pathParts.length - 1];
    const testNameMarkers = [".test.", ".spec.", "_test."];
    const isTestFile = testNameMarkers.some(marker => fileName.includes(marker)) ||  fileName.startsWith("test_")
    
    if (isTestFile){
        return "test"
    }

    return "unknown"
}