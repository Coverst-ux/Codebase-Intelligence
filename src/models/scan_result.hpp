#pragma once
#include <string>
#include <vector>

enum class FileCategory{
    Source,
    Header,
    Test,
    Configuration,
    Documentation,
    Binary,
    Asset,
    Unknown
};
struct SourceFile {
    std::string path;
    int line_count;
    FileCategory category = FileCategory::Unknown;
};

struct ScanResult {
    int file_count;
    int directory_count;
    int source_count;
    int total_lines;
    bool valid_path;
    std::vector<SourceFile> source_files;
};

ScanResult scan_directory(const std::string& target);
